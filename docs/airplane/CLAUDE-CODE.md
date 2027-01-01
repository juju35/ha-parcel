# Parcel Card · Airplane scene

Handoff for Juju35 and Claude Code. Base revision [8acfe59](https://github.com/juju35/ha-parcel/commit/8acfe5949e27206ceeecb15e88dd790b93f0eeaf), version 1.14.0. The entry in the changelog is under Unreleased. The maintainer chooses the release version.

## Try it

On an existing full Parcel Card, turn on **Airplane** in the visual editor. The French label is **Avion**. The equivalent change to an existing YAML card is one line.

```yaml
airplane: true
```

Leave illustration, illustration background and animations enabled. The ordinary card keeps the status-specific street by default. The mini card only uses the new scene when expanded. Remove the key or turn the option off to return to the original street.

## Design contract

- This is a decorative transport sequence. It repeats independently of live tracking status and cannot mark an item delivered. The native status pill, counter, error handling, title and buttons still own the foreground.
- The scene is drawn behind them, in the existing 90 px full banner. The airplane and van use the available width. Canvas has no pointer targets and is excluded from the accessibility tree. No images, services or network endpoints are added.
- The light and dark palettes follow the existing illustration theme. With system reduced motion the scene holds the transfer at 4.65 s. With card animations disabled the original still illustration is used. Turning off the background or the illustration preserves the existing behavior.
- There is no dependency on a specific carrier, dashboard, mobile user agent or local integration configuration. The data adapters for Parcel, 17TRACK and AfterShip are unchanged.

## Where to review

| File under `src/parcel-card/` | Responsibility |
| --- | --- |
| `airplane.js` | `parcelFlightDrawing` renders a chosen instant. `parcelAirplane` mounts one canvas and returns a cleanup function. |
| `index.js` | Loads the scene before the full card for the repository's classic script builder. |
| `parcel-card-2.js` | Selects full mode, integrates the new scene with the header key and manages cleanup. Styles are scoped to the enabled header. |
| `i18n-helpers.js` | Shared `airplane: false` default. |
| `parcel-card-editor.js` | Boolean selector. The existing editor drops default values from YAML. |
| `i18n/*.js` | One label per supported locale, including both Serbian scripts. |

## Timing and lifecycle

| Time in seconds | Event |
| --- | --- |
| 0–3.95 | Enter from the left behind the text, land and brake at the midpoint. |
| 4.00–5.23 | Move the parcel from the plane to the van. |
| 5.55 | Both vehicles start moving. Give the van a head start through acceleration. |
| 6.07–8.42 | Climb, retract the wheels and level out. The van reaches the houses around 8.05 s. |
| 9.20–10.00 | The tail has cleared the right edge. Reset the van for the next cycle. |

Keep both departures on the same clock. Do not fade the plane out after unloading. Only the ground shadow fades during the climb. Updating a sensor must not restart the flight. Resizing reuses the same time origin. A hidden tab or an off-screen header suspends drawing. Disconnect and header replacement cancel animation frames, detach listeners and release observers.

If a future version changes the header DOM, check `_renderHeader`, `_fitPill`, the compact/expanded transition and the capture script together. The original SVG remains available when the drawing context is unsupported.

[Tests and reproduction](TESTING.md)
