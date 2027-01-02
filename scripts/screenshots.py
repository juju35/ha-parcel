"""Render the Parcel card with mock deliveries and save the README screenshots.

Usage: python scripts/screenshots.py  (needs `pip install playwright pillow` and `playwright install chromium`;
CHROMIUM_PATH=/path/to/chrome to use another browser)
A screenshot is rewritten only when its decoded pixels change, so a re-render never commits identical images.
The clock is frozen on 18 October 2026 in Paris, so expected dates stay the same.
The workflow commits the captures on the branch of the pull request, except when it comes from a fork: refresh them after
its merge, with a pull request from this repository that touches this file.
"""

import json
import os
import shutil
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CARD_JS = (ROOT / "custom_components/parcel/frontend/parcel-card.js").read_text()
NOW = "2026-10-18T09:00:00+02:00"
WIDTH = 460

THEMES = {
    "light": {
        "--primary-background-color": "#e8eaed",
        "--secondary-background-color": "#ececec",
        "--card-background-color": "#ffffff",
        "--primary-text-color": "#212121",
        "--secondary-text-color": "#727272",
        "--divider-color": "rgba(0,0,0,.12)",
    },
    "dark": {
        "--primary-background-color": "#111111",
        "--secondary-background-color": "#282828",
        "--card-background-color": "#1c1c1c",
        "--primary-text-color": "#e1e1e1",
        "--secondary-text-color": "#9b9b9b",
        "--divider-color": "rgba(225,225,225,.12)",
    },
}
COMMON = {
    "--primary-color": "#03a9f4",
    "--info-color": "#039be5",
    "--success-color": "#43a047",
    "--warning-color": "#ffa600",
    "--error-color": "#db4437",
    "--disabled-text-color": "#9e9e9e",
    "--text-primary-color": "#ffffff",
}

# Material Design Icons used by the card (@mdi/js).
ICONS = {
    "alert-circle-outline": "M11,15H13V17H11V15M11,7H13V13H11V7M12,2C6.47,2 2,6.5 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20Z",
    "arrow-collapse": "M19.5,3.09L15,7.59V4H13V11H20V9H16.41L20.91,4.5L19.5,3.09M4,13V15H7.59L3.09,19.5L4.5,20.91L9,16.41V20H11V13H4Z",
    "arrow-expand": "M10,21V19H6.41L10.91,14.5L9.5,13.09L5,17.59V14H3V21H10M14.5,10.91L19,6.41V10H21V3H14V5H17.59L13.09,9.5L14.5,10.91Z",
    "alert-outline": "M12,2L1,21H23M12,6L19.53,19H4.47M11,10V14H13V10M11,16V18H13V16",
    "clock-outline": "M12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22C6.47,22 2,17.5 2,12A10,10 0 0,1 12,2M12.5,7V12.25L17,14.92L16.25,16.15L11,13V7H12.5Z",
    "chevron-down": "M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z",
    "chevron-up": "M7.41,15.41L12,10.83L16.59,15.41L18,14L12,8L6,14L7.41,15.41Z",
    "help-circle-outline": "M11,18H13V16H11V18M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,20C7.59,20 4,16.41 4,12C4,7.59 7.59,4 12,4C16.41,4 20,7.59 20,12C20,16.41 16.41,20 12,20M12,6A4,4 0 0,0 8,10H10A2,2 0 0,1 12,8A2,2 0 0,1 14,10C14,12 11,11.75 11,15H13C13,12.75 16,12.5 16,10A4,4 0 0,0 12,6Z",
    "package-variant": "M2,10.96C1.5,10.68 1.35,10.07 1.63,9.59L3.13,7C3.24,6.8 3.41,6.66 3.6,6.58L11.43,2.18C11.59,2.06 11.79,2 12,2C12.21,2 12.41,2.06 12.57,2.18L20.47,6.62C20.66,6.72 20.82,6.88 20.91,7.08L22.36,9.6C22.64,10.08 22.47,10.69 22,10.96L21,11.54V16.5C21,16.88 20.79,17.21 20.47,17.38L12.57,21.82C12.41,21.94 12.21,22 12,22C11.79,22 11.59,21.94 11.43,21.82L3.53,17.38C3.21,17.21 3,16.88 3,16.5V10.96C2.7,11.13 2.32,11.14 2,10.96M12,4.15V4.15L12,10.85V10.85L17.96,7.5L12,4.15M5,15.91L11,19.29V12.58L5,9.21V15.91M19,15.91V12.69L14,15.59C13.67,15.77 13.3,15.76 13,15.6V19.29L19,15.91M13.85,13.36L20.13,9.73L19.55,8.72L13.27,12.35L13.85,13.36Z",
    "package-variant-closed": "M21,16.5C21,16.88 20.79,17.21 20.47,17.38L12.57,21.82C12.41,21.94 12.21,22 12,22C11.79,22 11.59,21.94 11.43,21.82L3.53,17.38C3.21,17.21 3,16.88 3,16.5V7.5C3,7.12 3.21,6.79 3.53,6.62L11.43,2.18C11.59,2.06 11.79,2 12,2C12.21,2 12.41,2.06 12.57,2.18L20.47,6.62C20.79,6.79 21,7.12 21,7.5V16.5M12,4.15L10.11,5.22L16,8.61L17.96,7.5L12,4.15M6.04,7.5L12,10.85L13.96,9.75L8.08,6.35L6.04,7.5M5,15.91L11,19.29V12.58L5,9.21V15.91M19,15.91V9.21L13,12.58V19.29L19,15.91Z",
    "package-variant-closed-check": "M12 2C11.8 2 11.6 2.1 11.4 2.2L3.5 6.6C3.2 6.8 3 7.1 3 7.5V16.5C3 16.9 3.2 17.2 3.5 17.4L11.4 21.8C11.6 21.9 11.8 22 12 22S12.4 21.9 12.6 21.8L13.5 21.3C13.2 20.7 13.1 20 13 19.3V12.6L19 9.2V13C19.7 13 20.4 13.1 21 13.3V7.5C21 7.1 20.8 6.8 20.5 6.6L12.6 2.2C12.4 2.1 12.2 2 12 2M12 4.2L18 7.5L16 8.6L10.1 5.2L12 4.2M8.1 6.3L14 9.8L12 10.9L6 7.5L8.1 6.3M5 9.2L11 12.6V19.3L5 15.9V9.2M21.3 15.8L17.7 19.4L16.1 17.8L15 19L17.8 22L22.6 17.2L21.3 15.8Z",
    "plus": "M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z",
    "refresh": "M17.65,6.35C16.2,4.9 14.21,4 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20C15.73,20 18.84,17.45 19.73,14H17.65C16.83,16.33 14.61,18 12,18A6,6 0 0,1 6,12A6,6 0 0,1 12,6C13.66,6 15.14,6.69 16.22,7.78L13,11H20V4L17.65,6.35Z",
    "snowflake": "M20.79,13.95L18.46,14.57L16.46,13.44V10.56L18.46,9.43L20.79,10.05L21.31,8.12L19.54,7.65L20,5.88L18.07,5.36L17.45,7.69L15.45,8.82L13,7.38V5.12L14.71,3.41L13.29,2L12,3.29L10.71,2L9.29,3.41L11,5.12V7.38L8.5,8.82L6.5,7.69L5.92,5.36L4,5.88L4.47,7.65L2.7,8.12L3.22,10.05L5.55,9.43L7.55,10.56V13.45L5.55,14.58L3.22,13.96L2.7,15.89L4.47,16.36L4,18.12L5.93,18.64L6.55,16.31L8.55,15.18L11,16.62V18.88L9.29,20.59L10.71,22L12,20.71L13.29,22L14.7,20.59L13,18.88V16.62L15.5,15.17L17.5,16.3L18.12,18.63L20,18.12L19.53,16.35L21.3,15.88L20.79,13.95M9.5,10.56L12,9.11L14.5,10.56V13.44L12,14.89L9.5,13.44V10.56Z",
    "store-marker-outline": "M20 6H4V4H20V6M14.3 12C13.5 12.96 13 14.18 13 15.5C13 16.64 13.43 17.86 14 19V20H4V14H3V12L4 7H20L20.7 10.5C20.04 10.18 19.32 10 18.56 10L18.36 9H5.64L5.04 12H14.3M12 14H6V18H12V14M22 15.5C22 18.1 18.5 22 18.5 22S15 18.1 15 15.5C15 13.6 16.6 12 18.5 12S22 13.6 22 15.5M19.7 15.6C19.7 15 19.1 14.4 18.5 14.4S17.3 14.9 17.3 15.6C17.3 16.2 17.8 16.8 18.5 16.8S19.8 16.2 19.7 15.6Z",
    "truck-delivery-outline": "M18 18.5C18.83 18.5 19.5 17.83 19.5 17C19.5 16.17 18.83 15.5 18 15.5C17.17 15.5 16.5 16.17 16.5 17C16.5 17.83 17.17 18.5 18 18.5M19.5 9.5H17V12H21.46L19.5 9.5M6 18.5C6.83 18.5 7.5 17.83 7.5 17C7.5 16.17 6.83 15.5 6 15.5C5.17 15.5 4.5 16.17 4.5 17C4.5 17.83 5.17 18.5 6 18.5M20 8L23 12V17H21C21 18.66 19.66 20 18 20C16.34 20 15 18.66 15 17H9C9 18.66 7.66 20 6 20C4.34 20 3 18.66 3 17H1V6C1 4.89 1.89 4 3 4H17V8H20M3 6V15H3.76C4.31 14.39 5.11 14 6 14C6.89 14 7.69 14.39 8.24 15H15V6H3M10 7L13.5 10.5L10 14V11.5H5V9.5H10V7Z",
    "truck-fast": "M3,13.5L2.25,12H7.5L6.9,10.5H2L1.25,9H9.05L8.45,7.5H1.11L0.25,6H4A2,2 0 0,1 6,4H18V8H21L24,12V17H22A3,3 0 0,1 19,20A3,3 0 0,1 16,17H12A3,3 0 0,1 9,20A3,3 0 0,1 6,17H4V13.5H3M19,18.5A1.5,1.5 0 0,0 20.5,17A1.5,1.5 0 0,0 19,15.5A1.5,1.5 0 0,0 17.5,17A1.5,1.5 0 0,0 19,18.5M20.5,9.5H18V12H22.46L20.5,9.5M9,18.5A1.5,1.5 0 0,0 10.5,17A1.5,1.5 0 0,0 9,15.5A1.5,1.5 0 0,0 7.5,17A1.5,1.5 0 0,0 9,18.5Z",
    "truck-fast-outline": "M.75 7.5H10.5L11.25 9H1.5L.75 7.5M1.75 10.5H11.5L12.25 12H2.5L1.75 10.5M18 18.5C18.83 18.5 19.5 17.83 19.5 17C19.5 16.17 18.83 15.5 18 15.5C17.17 15.5 16.5 16.17 16.5 17C16.5 17.83 17.17 18.5 18 18.5M19.5 9.5H17V12H21.46L19.5 9.5M8 18.5C8.83 18.5 9.5 17.83 9.5 17C9.5 16.17 8.83 15.5 8 15.5C7.17 15.5 6.5 16.17 6.5 17C6.5 17.83 7.17 18.5 8 18.5M20 8L23 12V17H21C21 18.66 19.66 20 18 20C16.34 20 15 18.66 15 17H11C11 18.66 9.65 20 8 20C6.34 20 5 18.66 5 17H3V13.5 13.5H5V15H5.76C6.31 14.39 7.11 14 8 14C8.89 14 9.69 14.39 10.24 15H15V6H3V6C3 4.89 3.89 4 5 4H17V8H20Z",
}

# Minimal stand-ins for Home Assistant's <ha-card>, <ha-icon> and <ha-icon-button>.
HA_ELEMENTS = """
const ICONS = %s;
customElements.define("ha-card", class extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" }).innerHTML =
      "<style>:host{display:block;background:var(--card-background-color);border-radius:12px;" +
      "border:1px solid var(--divider-color);color:var(--primary-text-color);overflow:hidden}</style><slot></slot>";
  }
});
customElements.define("ha-icon", class extends HTMLElement {
  connectedCallback() {
    const path = ICONS[(this.getAttribute("icon") || "").replace("mdi:", "")] || "";
    this.style.display = "inline-flex";
    this.innerHTML = '<svg viewBox="0 0 24 24" style="width:var(--mdc-icon-size,24px);height:var(--mdc-icon-size,24px);fill:currentColor"><path d="' + path + '"/></svg>';
  }
});
customElements.define("ha-icon-button", class extends HTMLElement {
  connectedCallback() {
    this.style.cssText = "display:inline-flex;align-items:center;justify-content:center;width:var(--mdc-icon-button-size,48px);height:var(--mdc-icon-button-size,48px);--mdc-icon-size:inherit";
  }
});
""" % json.dumps(ICONS)  # noqa: UP031 - percent-format keeps the embedded JS braces un-escaped


def event(date, text, location=""):
    return {"date": date, "event": text, "location": location}


DELIVERIES = [
    {
        "carrier_code": "colissimo",
        "carrier_name": "Colissimo",
        "tracking_number": "6A12345678901",
        "description": "Headphones",
        "status_code": 4,
        "status": "out_for_delivery",
        "date_expected": "2026-10-18",
        "events": [
            event("18/10/2026 08:12", "Your parcel is being delivered", "Rennes"),
            event("17/10/2026 22:01", "Your parcel has arrived at its delivery site", "Rennes PFC"),
            event("16/10/2026 14:30", "Your parcel has been picked up", "Paris"),
        ],
    },
    {
        "carrier_code": "amazon",
        "carrier_name": "Amazon France",
        "tracking_number": "402-4602590-7375529",
        "description": "Phone screen protector",
        "status_code": 8,
        "status": "info_received",
        "date_expected": "2026-10-20",
        "events": [event("17/10/2026 10:00", "Ordered")],
    },
    {
        "carrier_code": "chronopost",
        "carrier_name": "Chronopost",
        "tracking_number": "XW482937561FR",
        "description": "Smart bulbs",
        "status_code": 3,
        "status": "awaiting_pickup",
        "events": [event("18/10/2026 10:05", "Parcel available at a Pickup Station", "Cesson-Sévigné")],
    },
    {
        "carrier_code": "ups",
        "carrier_name": "UPS",
        "tracking_number": "1Z999AA10123456784",
        "description": "Books",
        "status_code": 0,
        "status": "delivered",
        "events": [event("15/10/2026 11:03", "Delivered", "Rennes")],
    },
]


def states_of(deliveries):
    active = sum(1 for d in deliveries if d["status_code"] != 0)
    return {
        "sensor.parcel_deliveries": {
            "entity_id": "sensor.parcel_deliveries",
            "state": str(active),
            "attributes": {"config_entry_id": "mock", "deliveries": deliveries, "friendly_name": "Parcel"},
        },
    }


STATES = states_of(DELIVERIES)
HEADPHONES, SCREEN, BULBS, BOOKS = DELIVERIES
PHONE_CASE = {
    "carrier_code": "ups",
    "carrier_name": "UPS",
    "tracking_number": "1Z999AA10123456785",
    "description": "Phone case",
    "status_code": 6,
    "status": "failed_attempt",
    "events": [event("18/10/2026 08:40", "Delivery attempted, nobody home", "Rennes")],
}
IN_TRANSIT = {**HEADPHONES, "status_code": 2, "status": "in_transit", "date_expected": "2026-10-19"}

# One dataset per scene of the illustration: the featured parcel decides what the street shows.
SCENES = {
    "drop": DELIVERIES,
    "transit": [IN_TRANSIT, SCREEN],
    "pickup": [BULBS, SCREEN],
    "failed": [PHONE_CASE, IN_TRANSIT],
    "delivered": [BOOKS],
    "idle": [],
}

SHOTS = [
    {"file": "card", "theme": "light", "config": {"show_delivered": True}, "expand": "colissimo:6A12345678901"},
    {"file": "card-dark", "theme": "dark", "config": {"show_delivered": True}, "expand": "colissimo:6A12345678901"},
    # Night illustration (illustration_theme: night, or automatic with the dark theme).
    {"file": "card-night", "theme": "light", "config": {"show_delivered": True, "illustration_theme": "night"}},
    {"file": "card-night-dark", "theme": "dark", "config": {"show_delivered": True, "illustration_theme": "night"}},
    # Classic header (illustration: false).
    {"file": "card-classic", "theme": "light", "config": {"show_delivered": True, "illustration": False}},
    {"file": "card-classic-dark", "theme": "dark", "config": {"show_delivered": True, "illustration": False}},
    # Without the sky and the road (illustration_background: false).
    {"file": "card-bare", "theme": "light", "config": {"show_delivered": True, "illustration_background": False}},
    {"file": "card-bare-dark", "theme": "dark", "config": {"show_delivered": True, "illustration_background": False}},
    {
        "file": "mini-card-bare",
        "theme": "light",
        "config": {"illustration_background": False},
        "element": "parcel-mini-card",
        "width": 300,
    },
    {
        "file": "mini-card-bare-dark",
        "theme": "dark",
        "config": {"illustration_background": False},
        "element": "parcel-mini-card",
        "width": 300,
    },
    # The mini card, compact: the featured parcel on the illustrated banner.
    {"file": "mini-card", "theme": "light", "config": {}, "element": "parcel-mini-card", "width": 300},
    {"file": "mini-card-dark", "theme": "dark", "config": {}, "element": "parcel-mini-card", "width": 300},
    # The mini card expanded by its detail button: the full card, at the full card's width.
    {"file": "mini-card-zoom", "theme": "light", "config": {}, "element": "parcel-mini-card", "zoom": True},
    {"file": "mini-card-zoom-dark", "theme": "dark", "config": {}, "element": "parcel-mini-card", "zoom": True},
    {
        "file": "mini-card-night",
        "theme": "light",
        "config": {"illustration_theme": "night"},
        "element": "parcel-mini-card",
        "width": 300,
    },
    {
        "file": "mini-card-night-dark",
        "theme": "dark",
        "config": {"illustration_theme": "night"},
        "element": "parcel-mini-card",
        "width": 300,
    },
    {
        "file": "mini-card-idle",
        "theme": "light",
        "config": {},
        "scene": "idle",
        "element": "parcel-mini-card",
        "width": 300,
    },
    {
        "file": "mini-card-idle-dark",
        "theme": "dark",
        "config": {},
        "scene": "idle",
        "element": "parcel-mini-card",
        "width": 300,
    },
]

# One GIF per animation, each with its -dark twin.
ANIMATIONS = [
    {
        "file": "scene-airplane",
        "config": {"airplane": True, "title": "Parcels"},
        "scene": "transit",
        "width": 360,
        "seconds": 10,
    },
    *(
        {"file": f"scene-{scene}", "config": {}, "scene": scene, "element": "parcel-mini-card", "width": 300}
        for scene in ("drop", "transit", "pickup", "failed", "delivered")
    ),
    {
        "file": "scene-night",
        "config": {"illustration_theme": "night"},
        "scene": "drop",
        "element": "parcel-mini-card",
        "width": 300,
    },
    {
        "file": "scene-bare",
        "config": {"illustration_background": False},
        "scene": "drop",
        "element": "parcel-mini-card",
        "width": 300,
    },
    # The tiles: the van along the way of the parcel out for delivery, the failed attempt, the parcel waiting.
    {
        "file": "tiles",
        "config": {"show_delivered": False, "illustration": False},
        "deliveries": [HEADPHONES, PHONE_CASE, BULBS],
        "seconds": 4,
    },
    # The delivered tab: the check mark drawn in the round icon.
    {
        "file": "tiles-delivered",
        "config": {"show_delivered": True, "illustration": False},
        "tab": "delivered",
        "seconds": 4,
    },
]


def _frames(path):
    """Decoded RGBA pixels of every frame, with each frame's duration: what the image looks like, not its bytes."""
    from PIL import Image, ImageSequence

    with Image.open(path) as image:
        return [
            (frame.info.get("duration"), frame.convert("RGBA").size, frame.convert("RGBA").tobytes())
            for frame in ImageSequence.Iterator(image)
        ]


def replace_if_changed(new, out):
    """Move the fresh render `new` onto `out` only when its pixels differ (or `out` is missing); return whether
    `out` changed. Encoders do not give the same bytes twice for the same image, which made the screenshots
    workflow commit images that looked exactly the same."""
    new, out = Path(new), Path(out)
    if out.exists() and _frames(new) == _frames(out):
        new.unlink()
        return False
    shutil.move(str(new), str(out))
    return True


# Pauses every animation at `t` ms and returns how many it paused. document.getAnimations() leaves out shadow trees,
# where the card's spinner lives: it kept turning in real time and each run gave other GIF frames.
PAUSE_ANIMATIONS = """(t) => {
  const all = (root) => [
    ...root.getAnimations(),
    ...[...root.querySelectorAll("*")].filter((el) => el.shadowRoot).flatMap((el) => all(el.shadowRoot)),
  ];
  const animations = all(document);
  for (const a of animations) { a.pause(); a.currentTime = t; }
  return animations.length;
}"""


def page_html(theme, width=WIDTH):
    variables = "".join(f"{k}:{v};" for k, v in {**THEMES[theme], **COMMON}.items())
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>
  :root {{ {variables} }}
  body {{ margin: 0; padding: 16px; background: var(--primary-background-color); color: var(--primary-text-color);
         font-family: Roboto, "Segoe UI", Helvetica, Arial, sans-serif; width: {width}px; }}
</style></head><body><div id="root"></div></body></html>"""


def mount(context, shot):
    # A new page per capture: the card's top-level declarations would clash in a reused page.
    page = context.new_page()
    page.on("pageerror", lambda err, name=shot["file"]: print(f"{name}: page error: {err}"))
    page.clock.set_fixed_time(NOW)
    page.set_content(page_html(shot["theme"], shot.get("width", WIDTH)))
    page.add_script_tag(content=HA_ELEMENTS)
    page.add_script_tag(content=CARD_JS)
    page.evaluate(
        """({config, states, lang, element, dark}) => {
          const el = document.createElement(element);
          el.setConfig({type: `custom:${element}`, ...config});
          el.hass = {states, language: lang, locale: {language: lang}, themes: {darkMode: dark},
                     callService: () => Promise.resolve(), callWS: () => Promise.resolve({})};
          document.getElementById("root").appendChild(el);
        }""",
        {
            "config": shot["config"],
            "states": states_of(shot.get("deliveries") or SCENES[shot.get("scene", "drop")]),
            "lang": shot.get("lang", "en"),
            "element": shot.get("element", "parcel-card"),
            "dark": shot["theme"] == "dark",
        },
    )
    if shot.get("zoom"):
        page.locator(".detail").click()
        page.mouse.move(0, 0)
    if shot.get("tab"):
        page.locator(f'.tab[data-tab="{shot["tab"]}"]').click()
        page.mouse.move(0, 0)
    if shot.get("expand"):
        page.locator(f'.delivery[data-id="{shot["expand"]}"] .row').click()
        # Move the pointer off the card so the stills do not show the row hover state.
        page.mouse.move(0, 0)
    return page


def animate(context, shot, *, fps=15, seconds=8, refreshing=False):
    """Record the card's animations as a looping screenshots/<file>.gif (needs ffmpeg). Every animation is paused and
    stepped frame by frame, so the GIF is identical whatever the machine's speed."""
    page = mount(context, shot)
    if refreshing:
        page.evaluate(
            """() => { const el = document.getElementById("root").firstElementChild; el._refreshing = true; el._render(); }"""
        )
    page.wait_for_timeout(200)
    width = shot.get("width", WIDTH)
    box = page.locator("#root").bounding_box()
    clip = {"x": 0, "y": 0, "width": width + 32, "height": int(box["height"] + 0.999) + 32}
    flight = shot["config"].get("airplane")
    if flight:
        # Web Animations cannot seek the canvas. Draw the same frames on a detached copy
        # of its surface, leaving the real title, status and action buttons in the capture.
        banner = page.locator(".header.hero")
        clip = banner.bounding_box()
        banner.locator("canvas.flight").evaluate(
            """canvas => {
              const snapshot = canvas.cloneNode(false);
              canvas.replaceWith(snapshot);
              const paint = parcelFlightDrawing(snapshot);
              const width = Math.round(snapshot.parentElement.getBoundingClientRect().width);
              const dark = snapshot.parentElement.classList.contains('night');
              window.seekFlight = ms => paint(width, ms / 1000, dark);
            }"""
        )
    frames = round(fps * seconds)
    with tempfile.TemporaryDirectory() as frame_dir:
        for i in range(frames):
            ms = (i * 1000) / fps
            page.evaluate(f"(t) => ({PAUSE_ANIMATIONS})(t)", ms)
            if flight:
                page.evaluate("ms => window.seekFlight(ms)", ms)
            page.screenshot(path=f"{frame_dir}/f{i:03d}.png", clip=clip)
        page.close()
        out = f"{frame_dir}/{shot['file']}.gif"
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-loglevel",
                "error",
                "-framerate",
                str(fps),
                "-i",
                f"{frame_dir}/f%03d.png",
                "-vf",
                f"scale={clip['width']}:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse=dither=bayer:bayer_scale=4",
                "-loop",
                "0",
                out,
            ],
            check=True,
        )
        changed = replace_if_changed(out, ROOT / "screenshots" / f"{shot['file']}.gif")
    print(f"screenshots/{shot['file']}.gif" + ("" if changed else " (unchanged)"))


def main():
    out_dir = ROOT / "screenshots"
    out_dir.mkdir(exist_ok=True)
    # Imported here: the file helpers above (and their tests) do not need Playwright.
    from playwright.sync_api import sync_playwright

    with sync_playwright() as p:
        chromium = os.environ.get("CHROMIUM_PATH")
        # --disable-partial-raster: a repaint redraws whole tiles. With partial raster, only the changed area of a
        # tile is redrawn over its previous content, so an anti-aliased edge depended on the frames drawn before (CI
        # timing) and the same capture came out with different pixels from one run to the next.
        browser = p.chromium.launch(executable_path=chromium or None, args=["--disable-partial-raster"])
        context = browser.new_context(
            device_scale_factor=2, viewport={"width": 1000, "height": 2400}, timezone_id="Europe/Paris"
        )
        for shot in SHOTS:
            page = mount(context, shot)
            page.wait_for_timeout(300)
            # The card with the 16 px page padding around it, on the theme background.
            box = page.locator("#root").bounding_box()
            with tempfile.TemporaryDirectory() as tmp:
                fresh = Path(tmp) / f"{shot['file']}.png"
                page.screenshot(
                    path=str(fresh),
                    clip={
                        "x": 0,
                        "y": 0,
                        "width": shot.get("width", WIDTH) + 32,
                        "height": int(box["height"] + 0.999) + 32,
                    },
                    animations="disabled",
                )
                changed = replace_if_changed(fresh, out_dir / f"{shot['file']}.png")
            print(f"screenshots/{shot['file']}.png" + ("" if changed else " (unchanged)"))
            page.close()
        # Every animation in both themes: the light GIF gets a -dark twin with the exact same setup.
        for theme, suffix in (("light", ""), ("dark", "-dark")):
            animate(
                context,
                {"file": f"refreshing{suffix}", "theme": theme, "config": {"show_delivered": True}},
                fps=20,
                seconds=2,
                refreshing=True,
            )
            for shot in ANIMATIONS:
                animate(
                    context,
                    {**shot, "file": f"{shot['file']}{suffix}", "theme": theme},
                    seconds=shot.get("seconds", 8),
                )
        browser.close()


if __name__ == "__main__":
    main()
