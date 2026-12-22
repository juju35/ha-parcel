// ── The illustration: a row of town houses, and the delivery van of the featured parcel ─────────────────────
// Every animation lasts 8 s or a divisor of it, so a recording of 8 s loops. The scenery is drawn in a 230 × 85 box
// (x 200 to 430) fading in after the text, whose bottom 5 units overlap the road strip; the van's wheels roll on that
// strip, the houses stand at y = 80. No ids, so that two cards on a page never share one.
// The scene of the header follows the featured parcel (parcelFeatured): `drop` the van brings it to the door,
// `transit` the van drives by, `pickup` it waits in the parcel shop, `failed` the van leaves a notice on the door,
// `delivered` it lies on the doorstep, `idle` a quiet street with its tree and its bench.
import { ParcelI18n } from "./i18n/parceli18n.js";

export var PARCEL_SCENE_OF = {
  out_for_delivery: 'drop', awaiting_pickup: 'pickup', failed_attempt: 'failed', exception: 'failed', delivered: 'delivered',
};
// The parcel the mini card puts forward: a problem first, then the one at the door, the one to pick up, the rest.
export var PARCEL_FEATURE_RANK = { failed_attempt: 0, exception: 0, out_for_delivery: 1, awaiting_pickup: 2, in_transit: 3, info_received: 4 };

export var PARCEL_STARS = [[212, 10], [230, 30], [262, 8], [310, 12], [336, 8], [360, 10], [384, 18], [412, 8], [424, 16]];

export var PARCEL_BOX = '<rect width="11" height="9" rx=".8" fill="#d9a066"/><path d="M5.5 0v9" stroke="#b67c42" stroke-width="1.5"/>';

export var parcelScene = (night) => {
  var k = (day, dark) => (night ? dark : day);
  var parcel = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-9" y="-15" width="18" height="15" fill="#d9a066" rx="1"/><rect x="-2" y="-15" width="4" height="15" fill="#b67c42"/><path d="M-9 -10.5h18" stroke="#b67c42" stroke-width="0.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="2.5" y="-8" width="5" height="4" fill="#fff" rx="0.5"/></g>`;
  // A sash window at (x, y), lit by night.
  var win = (x, y, w) => `<rect x="${x}" y="${y}" width="${w}" height="10" fill="${k('#bfe2f7', '#ffd86b')}" rx=".6" stroke="#fff" stroke-width="1.4"/><path d="M${x + w / 2} ${y}v10M${x} ${y + 5}h${w}" stroke="#fff" stroke-width=".9"/>`;
  return `<svg class="scene" viewBox="200 0 230 85" preserveAspectRatio="xMaxYMax slice" aria-hidden="true" focusable="false">
    ${night ? `<g class="stars" fill="#fff">${PARCEL_STARS.map((s, i) => `<circle class="${i % 3 ? '' : 'tw'}" cx="${s[0]}" cy="${s[1]}" r=".7"/>`).join('')}</g>` : ''}
    <g class="${night ? 'moon' : 'sun'}">${night ? `<circle cx="246" cy="18" r="19.5" fill="${k("#ffdf70", "#dfe8ff")}" opacity="${k("0.26", "0.14")}"/><circle cx="246" cy="18" r="6.5" fill="#f1ecd2"/><g fill="#d6cfae" opacity=".8"><circle cx="244" cy="16.5" r="1.56"/><circle cx="248.2" cy="19.4" r="1.95"/><circle cx="245.4" cy="21.4" r="0.97"/></g>` : `<circle cx="246" cy="18" r="22.5" fill="${k("#ffdf70", "#dfe8ff")}" opacity="${k("0.26", "0.14")}"/><circle cx="246" cy="18" r="7.5" fill="#ffb400"/>`}</g>
    <g class="clouds"><g class="cloud c1"><g transform="translate(288 16) scale(0.6)"><g fill="${k("#e7f0f9", "#485c7e")}"><circle cx="-17" cy="0" r="7.5"/><circle cx="-8" cy="-7" r="9.5"/><circle cx="5" cy="-10" r="12"/><circle cx="17" cy="-3" r="9"/><circle cx="25" cy="2" r="5.6"/><rect x="-25" y="-2" width="56" height="9.6" rx="4.8"/></g><path d="M-15 -6a9 9 0 0 1 9 -7M-1 -17a11 11 0 0 1 9 -2.4" stroke="#fff" stroke-width="1.6" stroke-linecap="round" fill="none" opacity="${k("1", "0.22")}"/><path d="M-7 3a7 7 0 0 1 9 -5M9 4a8 8 0 0 1 9 -6" stroke="${k("#b7cfe6", "#2c3c5b")}" stroke-width="1.5" stroke-linecap="round" fill="none" opacity=".75"/></g></g><g class="cloud c2"><g transform="translate(214 28) scale(0.5)"><g fill="${k("#e7f0f9", "#485c7e")}"><circle cx="-17" cy="0" r="7.5"/><circle cx="-8" cy="-7" r="9.5"/><circle cx="5" cy="-10" r="12"/><circle cx="17" cy="-3" r="9"/><circle cx="25" cy="2" r="5.6"/><rect x="-25" y="-2" width="56" height="9.6" rx="4.8"/></g><path d="M-15 -6a9 9 0 0 1 9 -7M-1 -17a11 11 0 0 1 9 -2.4" stroke="#fff" stroke-width="1.6" stroke-linecap="round" fill="none" opacity="${k("1", "0.22")}"/><path d="M-7 3a7 7 0 0 1 9 -5M9 4a8 8 0 0 1 9 -6" stroke="${k("#b7cfe6", "#2c3c5b")}" stroke-width="1.5" stroke-linecap="round" fill="none" opacity=".75"/></g></g></g>
    <g class="town">
      <rect x="316" y="40" width="28" height="40" fill="${k("#facc75", "#6d5b3b")}"/><path d="M314 41L330 26L346 41Z" fill="${k("#b9553a", "#6b3528")}"/>${win(321, 46, 7)}${win(332, 46, 7)}${win(321, 63, 8)}<rect x="330" y="61" width="9" height="19" fill="${k("#2f6fb5", "#28527f")}" rx="1"/><circle cx="337" cy="71" r=".8" fill="#ffe27a"/>
      <rect x="344" y="34" width="28" height="46" fill="${k("#e98777", "#673f38")}"/><path d="M343 35V29h5V24h6V19h6V24h6V29h5V35Z" fill="${k("#7d4a3c", "#4a2f2a")}"/>${win(349, 40, 7)}${win(360, 40, 7)}${win(349, 57, 8)}<rect x="358" y="55" width="9" height="25" fill="${k("#1f7a66", "#1d5a4e")}" rx="1"/><circle cx="365" cy="65" r=".8" fill="#ffe27a"/>
      <rect x="372" y="40" width="28" height="40" fill="${k("#7bbddd", "#36576e")}"/><path d="M370 41L376 29H396L402 41Z" fill="${k("#46586d", "#2b3a4d")}"/>${win(377, 46, 7)}${win(388, 46, 7)}${win(377, 63, 8)}<g class="door"><rect x="386" y="61" width="9" height="19" fill="${k("#d9480f", "#8a3413")}" rx="1"/><circle cx="393" cy="71" r=".8" fill="#ffe27a"/></g>
      <rect x="400" y="36" width="28" height="44" fill="${k("#a2ce8c", "#435f40")}"/><path d="M398 37L414 22L430 37Z" fill="${k("#b9553a", "#6b3528")}"/>${win(405, 42, 7)}${win(416, 42, 7)}${win(405, 59, 8)}<rect x="414" y="57" width="9" height="23" fill="${k("#6b4ba8", "#4a377a")}" rx="1"/><circle cx="421" cy="67" r=".8" fill="#ffe27a"/>
      <path d="M308 80V52" stroke="${k("#4a5563", "#7b8794")}" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="304.5" y="46" width="7" height="7" fill="${k("#fff3cf", "#ffe9a8")}" rx="1.5"/>${night ? '<circle cx="308" cy="50" r="12" fill="#ffe27a" opacity=".18"/>' : ''}
    </g>
    <g class="park"><g transform="translate(262 80) scale(0.95)"><ellipse cx="0" cy="0" rx="13" ry="2" fill="#0b2239" opacity=".2"/><path d="M-1.8 0L-1.2 -17H1.2L1.8 0Z" fill="${k("#6e4027", "#4a3020")}"/><g fill="${k("#8cbf34", "#305b3d")}"><circle cx="-8" cy="-22" r="8"/><circle cx="8" cy="-21" r="8.5"/><circle cx="-4" cy="-31" r="9"/><circle cx="6" cy="-32" r="8"/><circle cx="0" cy="-24" r="9"/></g><path d="M0 -14V-28M0 -20L-5 -25M0 -22L5 -27" stroke="${k("#6e4027", "#4a3020")}" stroke-width="1.3" stroke-linecap="round"/><g fill="none" stroke="${k("#d3ea7a", "#5c8f60")}" stroke-width="1.2" stroke-linecap="round" opacity=".8"><path d="M-10 -34a7 7 0 0 1 5 -4.5M3 -38a6 6 0 0 1 6 0M-14 -25a6 6 0 0 1 2 -3"/></g></g><rect x="276" y="71" width="26" height="3" fill="#a87447" rx="1"/><path d="M279 74v6M299 74v6M277 66h24" stroke="#7a5030" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>
    <g class="shop"><g class="hill"><path d="M0 74Q70 62 140 68T268 56T372 58T430 52V90H0Z" fill="${k("#b2daa4", "#214250")}"/><path d="M0 82Q110 74 200 76T330 70T430 73V90H0Z" fill="${k("#85c366", "#1e4536")}"/></g>
      <rect x="290" y="14" width="140" height="66" fill="${k("#f8e3c4", "#584f3f")}"/><rect x="284" y="8" width="146" height="8" fill="${k("#59636f", "#3d4854")}" rx="1"/><rect x="300" y="19" width="118" height="13" fill="#0b7fbb" rx="2"/>${parcel(359, 30.5, 0.660)}<path d="M308 25.500h36M374 25.500h36" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M298 32h15.5l-2 9q-5.5 4 -11.5 0Z" fill="#ff9d2e"/><path d="M313.5 32h15.5l-2 9q-5.5 4 -11.5 0Z" fill="#fff"/><path d="M329 32h15.5l-2 9q-5.5 4 -11.5 0Z" fill="#ff9d2e"/><path d="M344.5 32h15.5l-2 9q-5.5 4 -11.5 0Z" fill="#fff"/><path d="M360 32h15.5l-2 9q-5.5 4 -11.5 0Z" fill="#ff9d2e"/><path d="M375.5 32h15.5l-2 9q-5.5 4 -11.5 0Z" fill="#fff"/><path d="M391 32h15.5l-2 9q-5.5 4 -11.5 0Z" fill="#ff9d2e"/><path d="M406.5 32h15.5l-2 9q-5.5 4 -11.5 0Z" fill="#fff"/>
      <rect x="300" y="46" width="64" height="28" fill="${k("#bfe2f7", "#ffd86b")}" rx="1" stroke="${k("#fff", "#a5b0bd")}" stroke-width="2"/><path d="M302 60h60" stroke="${k("#c99a68", "#8a6a48")}" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      ${parcel(312, 60, 0.750)}${parcel(328, 60, 0.6)}${parcel(318, 74, 0.8)}${parcel(340, 74, 0.750)}<g class="waiting">${parcel(346, 60, 0.8)}</g>
      <rect x="376" y="44" width="26" height="36" fill="${k("#2f7a68", "#28584f")}" rx="1"/><rect x="380" y="48" width="18" height="18" fill="${k("#bfe2f7", "#ffd86b")}" rx="1"/><circle cx="379" cy="68" r="1.2" fill="#ffd257"/><g transform="translate(272 80)"><ellipse cx="0" cy="0" rx="9" ry="1.5" fill="#000" opacity=".18"/><path d="M-2.5 -13V-2M2.5 -13V-2" stroke="#33476b" stroke-width="3.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M-2.5 -.8h-2.5M2.5 -.8h2.5" stroke="#24384f" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M-5.5 -27q0 -3 3 -3h5q3 0 3 3l1 14h-13Z" fill="#e8890c"/><path d="M-6 -26l-2 9M6 -26l3 8" stroke="#e8890c" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="0" cy="-35" r="4.6" fill="#f0c09a"/><path d="M-4.9 -34.5a4.9 4.9 0 0 1 9.8 -1q-4 .3 -6 -1.3q-1.5 2 -3.8 2.3Z" fill="#5b3a26"/></g>${parcel(281, 67, 0.620)}</g>
    <g class="notice"><rect x="354" y="58" width="14" height="17" fill="#fff" rx="1" stroke="#e5383b" stroke-width="1.5" transform="rotate(4 361 66)"/><path d="M357 63h8M357 66.5h8M357 70h5" stroke="#e5383b" stroke-width="1.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="361" cy="48" r="7.5" fill="#e5383b" stroke="#fff" stroke-width="1.5"/><path d="M358.15 45.15l5.7 5.7M363.85 45.15l-5.7 5.7" stroke="#fff" stroke-width="2.03" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>
    <g class="left">${parcel(334, 80, 1.250)}${parcel(350, 80, 0.850)}<g class="tick"><circle cx="346" cy="54" r="7.5" fill="#2fae54" stroke="#fff" stroke-width="1.5"/><path d="M342.63 54l2.4 2.63l4.5 -5.25" stroke="#fff" stroke-width="2.03" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g></g>
    <g class="carried">${PARCEL_BOX}</g>
    <g class="van"><g transform="translate(0 84) scale(1.35)"><g class="bodywork">${night ? '<path class="beam" d="M35 -8L60 -13V0Z" fill="#ffe9a0" opacity=".35"/>' : ''}<rect x="0" y="-22" width="23" height="18" fill="${k("#fff", "#c4cedb")}" rx="2" stroke="#a9b8c8" stroke-width=".6"/><rect x="0" y="-12" width="23" height="4" fill="#00a6d6"/><rect x="7" y="-19.5" width="8" height="6" fill="#d9a066" rx="0.5"/><path d="M11 -19.5v6" stroke="#b67c42" stroke-width="1" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M23 -17H29.5L35 -10.5V-4H23Z" fill="#0b8fd0"/><path d="M25 -15.2H29L32.6 -10.6H25Z" fill="${k("#d5f0ff", "#ffe9a8")}"/></g><g fill="#20262e"><circle cx="7.5" cy="-3" r="4"/><circle cx="28" cy="-3" r="4"/></g><g fill="#a9b4c0"><circle cx="7.5" cy="-3" r="1.7"/><circle cx="28" cy="-3" r="1.7"/></g></g></g>
  </svg>`;
};


// The picture fades in right of the header's text, whatever its length and the card's width: --sf0 and --sf1 are where
// the fade starts and ends in the picture. `limit`: the share of the picture the text may cover at most.
export const fitScene = (root, text, limit) => {
  const banner = root?.querySelector?.(".hero");
  const box = banner?.querySelector?.(".scene")?.getBoundingClientRect?.();
  if (!box?.width || !banner.style?.setProperty) return;
  let end = 0;
  for (const n of banner.querySelectorAll(text)) {
    const range = document.createRange();
    range.selectNodeContents(n);
    end = Math.max(end, Math.min(n.getBoundingClientRect().right, range.getBoundingClientRect().right));
  }
  const from = Math.round(Math.min(Math.max(end - box.left - 4, 0), box.width * limit));
  banner.style.setProperty("--sf0", `${from}px`);
  banner.style.setProperty("--sf1", `${from + Math.round(box.width * 0.15)}px`);
};

// Night illustration: forced by illustration_theme, else Home Assistant's dark theme alone (a light sky on a dark
// dashboard glares; a light theme keeps the day sky after sunset).
export function parcelNight(hass, config) {
  var mode = config?.illustration_theme;
  if (mode === 'night') return true;
  if (mode === 'day') return false;
  return !!hass?.themes?.darkMode;
}

// The featured parcel: the most pressing active one (PARCEL_FEATURE_RANK, then the list order: expected date),
// else the first delivered one; null without any parcel.
export function parcelFeatured(deliveries) {
  var active = deliveries.filter((d) => d.status_code !== 0);
  if (!active.length) return deliveries[0] || null;
  var rank = (d) => (d.status in PARCEL_FEATURE_RANK ? PARCEL_FEATURE_RANK[d.status] : 5);
  return active.reduce((best, d) => (rank(d) < rank(best) ? d : best), active[0]);
}

// Colour of the header icon: the state of the featured parcel (out for delivery / in transit, awaiting pickup,
// delivered, failed attempt or exception), a neutral grey without any parcel or with the sensor unavailable.
// The header's status pill: a dot and the state of the featured parcel, in the header icon's colour.
export var PARCEL_CHIP = '<span class="chip st" hidden><span class="dot"></span><span class="txt"></span></span>';

export function parcelHeaderColor(d) {
  if (!d) return 'var(--disabled-text-color, #9e9e9e)';
  var key = d.status in PARCEL_STATUS_STYLE ? d.status : d.status_code === 0 ? 'delivered' : 'in_transit';
  if (key === 'info_received' || key === 'unknown') key = 'in_transit';
  return PARCEL_STATUS_STYLE[key].color;
}

export function parcelSceneOf(d) {
  if (!d) return 'idle';
  return PARCEL_SCENE_OF[d.status] || (d.status_code === 0 ? 'delivered' : 'transit');
}

export var PARCEL_STATUS_STYLE = {
  delivered: { icon: 'mdi:package-variant-closed-check', color: 'var(--success-color, #43a047)' },
  frozen: { icon: 'mdi:snowflake', color: 'var(--disabled-text-color, #9e9e9e)' },
  in_transit: { icon: 'mdi:truck-fast-outline', color: 'var(--info-color, #039be5)' },
  awaiting_pickup: { icon: 'mdi:store-marker-outline', color: 'var(--warning-color, #ffa600)' },
  out_for_delivery: { icon: 'mdi:truck-delivery-outline', color: 'var(--primary-color, #03a9f4)' },
  not_found: { icon: 'mdi:help-circle-outline', color: 'var(--disabled-text-color, #9e9e9e)' },
  failed_attempt: { icon: 'mdi:alert-circle-outline', color: 'var(--error-color, #db4437)' },
  exception: { icon: 'mdi:alert-outline', color: 'var(--error-color, #db4437)' },
  info_received: { icon: 'mdi:package-variant', color: 'var(--secondary-text-color, #727272)' },
  unknown: { icon: 'mdi:package-variant', color: 'var(--secondary-text-color, #727272)' },
};

export function parcelEsc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

// Service errors carry a translation key (the `exceptions` of the integration's translations): show them in the
// Home Assistant language of the user, else the message the backend already translated in the server language.
export function parcelErrorText(hass, err) {
  var fallback = String(err?.message || err || '').replace(/^Validation error: /, '');
  var key = err?.translation_key;
  if (!key || err.translation_domain !== 'parcel' || typeof hass?.loadBackendTranslation !== 'function') {
    return Promise.resolve(fallback);
  }
  return Promise.resolve(hass.loadBackendTranslation('exceptions', 'parcel'))
    .then((localize) => (localize || hass.localize)(`component.parcel.exceptions.${key}.message`, err.translation_placeholders || {}) || fallback)
    .catch(() => fallback);
}

// Adding a delivery is an admin-only service: hide the button from other users (true while hass.user is unknown).
export function parcelIsAdmin(hass) {
  return hass?.user?.is_admin !== false;
}

// Parcel sends placeholders such as "--//--" when the carrier gave no date.
export function parcelDate(s) {
  return /\d/.test(String(s || '')) ? String(s) : '';
}

// Parse a Parcel expected date into milliseconds (NaN when unparseable). "YYYY-MM-DD HH:MM:SS"
// needs the "T" for Safari/WebKit, and a date alone ("YYYY-MM-DD") is read by Date.parse as UTC
// midnight, i.e. the day before west of UTC: give it a local midnight instead.
export function parcelParseDate(raw) {
  var s = String(raw || '').trim().replace(' ', 'T');
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) s += 'T00:00:00';
  return Date.parse(s);
}

// The card's `language` option wins over the Home Assistant language. A full code the card knows
// (sr-Latn) is kept, otherwise its part before the dash (fr-FR gives fr, pt-BR gives the European
// Portuguese pt), otherwise English.
export function parcelLang(hass, config) {
  var lang = String(config?.language || (hass && (hass.locale?.language || hass.language)) || navigator.language || 'en');
  if (ParcelI18n[lang]) return lang;
  lang = lang.split('-')[0];
  return ParcelI18n[lang] ? lang : 'en';
}

// Locale for Intl / toLocale*: the full code (fr-CA, pt-BR) of the card's `language` option, else of
// Home Assistant, when its base is the card's resolved language, otherwise the resolved language.
// Plain "pt" is European Portuguese in Home Assistant but Brazilian in Intl, so it becomes pt-PT.
// The sr / sr-Latn scripts never mix.
export function parcelLocale(hass, config) {
  var lang = parcelLang(hass, config);
  var full = String(config?.language || (hass && (hass.locale?.language || hass.language)) || '');
  var sameScript = /-Latn\b/i.test(full) === /-Latn\b/i.test(lang);
  var locale = full && full.split('-')[0] === lang.split('-')[0] && sameScript ? full : lang;
  return locale === 'pt' ? 'pt-PT' : locale;
}
