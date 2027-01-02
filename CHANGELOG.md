# Changelog

## 1.15.0 - 2027-01-02

### Features
- **Optional airplane scene** in the full Parcel Card header. Set `airplane: true` or switch on Airplane in the editor to see the plane land, transfer the parcel to the van and take off again, as long as a parcel is on the way. The original street scene remains the default.

## 1.14.0 - 2027-01-01

### Features
- **`animations: false`**: stops everything that moves in one card, its animations and its transitions, and keeps its states and its buttons. In YAML and in the visual editor, for the full card and the mini card. Nothing changes without it, and the reduced motion setting of the system still stops them everywhere.

### Performance
- The JavaScript files of the release are minified: they are about a quarter smaller, so dashboards download and read them faster. Nothing else changes.
- The card shows faster the first time after an update, away from home above all: Home Assistant now sends the files of the integration compressed, 40 KB instead of 140 KB

## 1.13.2 - 2026-12-27

### Fixes
- With the classic header (`illustration: false`), a page scrolled to its end no longer moves up when the card is drawn again.

## 1.13.1 - 2026-12-24

### Fixes
- **Card**: the illustrated header follows a switch between the light and dark modes at once, without reloading the page.

## 1.13.0 - 2026-12-22

### Features
- The street of the illustrated header is redrawn, day and night: a row of town houses with a street lamp, a bigger delivery van, and a parcel shop with its window full of parcels.
- Every scene keeps its animation: the van brings the parcel to the door, drives by, leaves a notice; the parcel waits in the shop's window or lies on the doorstep. With no parcel, a tree and a bench.
- The picture fades in right of the text, whatever the length of the title and the width of the card.

## 1.12.0 - 2026-12-22

### Features
- Add detail to the parcel scene in the illustrated header.

## 1.11.2 - 2026-12-13

### Fixes
- Copying a tracking number from the card works when Home Assistant is reached over plain HTTP (by its LAN address): without the Clipboard API, the card falls back to a hidden text field, and the check mark shows only when the copy really happened.

## 1.11.1 - 2026-12-13

### Fixes
- The card's header pastille takes the cyan of the new Parcel icon's family (`#35b5d4`, was orange `#ff7a00`), as the integration's icon and its tile on the showcase site.

## 1.11.0 - 2026-12-13

### Features
- New icon, in the shared style of the ha-* integrations: a rounded tile in the colour of its family, a white pictogram that says what it does and a round badge for the detail (mdi:package-variant-closed + mdi:truck-fast).

## 1.10.2 - 2026-12-12

### Fixes
- **The cards no longer stay in English on the first opening of the app**: only English ships in the bundle, every other language is fetched when a card first needs it, and the cards are redrawn once it is in. That redraw only reached the cards attached to the page, while Home Assistant builds a view's cards before attaching them (one by one in the masonry view, and a cached view keeps them detached): a card drawn in English meanwhile kept English until the page was reloaded. Every card and visual editor configured so far is now redrawn, attached or not; the visual editor sets its labels again once the translations are in; the language picked in Home Assistant's profile is fetched at start-up even when the page does not show it yet; and a language file that fails to load is fetched again a few times, with a growing delay.
- **Outlined buttons, as in the other ha-\* cards**: Cancel and Add of the add-a-parcel form are no longer filled — an outline on a see-through face, tinted lightly on hover, Add outlined in the accent color. The delivery tiles take the 10 px radius of the other tiles.

## 1.10.1 - 2026-12-10

### Fixes
- Status pill: placed again whenever the card's width changes, even by a fraction of a pixel. The width was rounded, so a card crossing a CSS breakpoint by a quarter of a pixel kept the old placement, the title cut beside the label.
- Status pill: a title or a label cut by less than a pixel is now seen — their whole widths are measured from their text (fractional), not from the whole-pixel scroll and client widths.

## 1.10.0 - 2026-11-25

### Features
- Cards without Parcel: `source: seventeentrack` shows the deliveries of the 17TRACK integration (asked with `seventeentrack.get_packages` when its sensors change, every 30 minutes and on refresh; added with `seventeentrack.add_package`), `source: aftership` those of the AfterShip sensor (added with `aftership.add_tracking`, carrier code optional). Their states map to Parcel's, so the street, the tiles and the mini card work the same. The source is picked in the visual editor, whose sensor picker follows it. Closes #81.
- **Card only** in the integration's setup: loads the cards without a Parcel account (no sensor, no request to Parcel), for 17TRACK and AfterShip users.

## 1.9.7 - 2026-11-24

### Maintenance
- The frontend source is split into ES modules: `src/parcel-card/` (entry `src/parcel-card/index.js`), cut at its sections, with the translations in one file per language (`src/parcel-card/i18n/<lang>.js`). `scripts/build-frontend.mjs` assembles them, in their original order, into `custom_components/parcel/frontend/parcel-card.js`, which is no longer committed; the tests, the screenshots and the release build it first. The release zip is unchanged.

## 1.9.6 - 2026-11-22

### Performance
- Card picker: the previews are back (`preview: true`), and light. Each card's preview is drawn only once it scrolls into view of Home Assistant's card picker, which otherwise builds the preview of every card at once: until then it holds Home Assistant's state (no render, no history request, no animation). On a dashboard or in the card editor the card is drawn as before.

## 1.9.5 - 2026-11-22

### Performance
- Card picker: the cards no longer ask Home Assistant for a live preview (`preview: false` in `window.customCards`). The picker drew every card at once (history requests, animations), which made the list slow to open; it now shows each card's description instead.

## 1.9.4 - 2026-11-20

### Fixes
- The status pill is placed from the card's first frame: it was measured before Home Assistant's `<ha-card>` had laid out its content (0 px wide), so for a frame it showed on the wrong line (under the title, or beside it when it belongs under it), sometimes changing the card's height, before jumping to its place. It is now fitted once the card is drawn.
- Card: a tap elsewhere on the page folds the card back on iOS too (Safari and the companion app send no click for a tap on something that is not clickable): the unfolded deliveries, the add form and the mini card's full view. A click in a dialog opened from the card no longer folds it.
- Card: leaving the page (another dashboard view, a conditional card hidden) brings the card back to its default state — add form closed, deliveries folded, mini card compact.
- Card: the frosted header buttons keep their blur on Safari before 18 (WebKit prefix).
- Card: a state update patches the card in place instead of drawing it again — the delivery rows and the tabs keep their nodes, an unfolded delivery stays as it is, and the card keeps its height: a re-created card is laid out again, which can make the dashboard jump (scroll anchoring). Updates of other entities still touch nothing.
- `parcel.refresh` is throttled: a call less than 3 minutes after the previous one reuses the last fetch (or reports the last failure, translated) instead of spending another of the account's 20 requests per hour. The action stays open to every user.
- A failed download of the carriers list is tried again after 30 minutes, not at every deliveries update.

### Maintenance
- Tests: the coverage of the card is now measured (`node --test --experimental-test-coverage`).

## 1.9.3 - 2026-11-18

### Fixes
- Mini card with no parcel to show: the refresh and add buttons are back in the banner, in place of the hidden expand button (1.9.2 had left no way to reach them).

## 1.9.2 - 2026-11-18

### Fixes
- Header buttons: refresh and add are back to the size of the detail button (24 px on the illustrated banner, 26 px otherwise) — Home Assistant 2026.11's `ha-icon-button` ignored the size override and drew them at 48 px.
- No parcel to show: the card now ends on its header — the "No deliveries to show" line and the band under the road are gone (an empty tab still says so).
- Mini card with no parcel to show: the expand button is hidden.

## 1.9.1 - 2026-11-18

### Fixes
- Illustrated header: `auto` now follows the Home Assistant theme alone — a light theme keeps the day picture after sunset, a dark theme still shows the night one.

## 1.9.0 - 2026-11-17

### Features
- **Header on the common look of the ha-* cards**: the illustrated banner is now 90 px high on the full card and on the mini card alike, with a 10 px road edge to edge at the bottom.
- **The round icon of the header takes the colour of the featured parcel**: blue when out for delivery or in transit, amber when awaiting pickup, green once delivered, red after a failed attempt or an exception, grey with nothing on the way. Day and night (lifted toward white on the night sky), on the full card, the mini card and without background.
- Each card draws its scene with its own SVG ids, so several Parcel cards on one dashboard never share the moon's mask.
- **Status pill on the title row** of both cards: the featured parcel's state (or "Nothing on the way") in the header icon's colour, right after the title only when the whole title and its whole label fit there (the title is never cut for it), else on a line of its own under the subtitle (kept to one line); when even that does not fit in the header, and on cards 200 px wide or less, only its dot stays (the state in its tooltip). Measured on the rendered header, so it holds in every language. The header buttons (refresh, add, detail) are small frosted rounds lined up in the banner's top right corner, the detail button last; with the classic header the mini card's detail button sits in the card's corner.

### Documentation
- README: screenshots of the mini card expanded to the full card, light and dark.

### Fixes
- `show_title: false` hides the title again in the illustrated header, where it sits in the title row with the status pill.

## 1.8.0 - 2026-11-17

### Features
- `illustration_background` option (also in the visual editor): `false` removes the sky and the road behind the illustrated header. The houses and the van stand on a hairline, on the card's own background, still animated. The texts, the icon and the buttons then take the card's look, and the night mode keeps its lit windows and headlight.

## 1.7.0 - 2026-11-16

### Features
- **New look for the cards**, on the common look of the ha-* cards. The header is an animated street, like the flight and train boards: sky, hills, houses, a road and the delivery van. The scene follows the most pressing parcel: the van brings it to the door, drives by while it is in transit, or leaves a notice on the door after a failed attempt; the parcel waits in the parcel shop to be picked up, or lies on the doorstep once delivered. Every scene loops in 8 s.
- **Night mode** of the illustration (stars, moon, lit windows, the van's headlight): it comes with the dark theme and after sunset (`sun.sun`), or is forced with the new `illustration_theme` option (`auto`, `day`, `night`). `illustration: false` gives the classic header with the round icon. Both options are in the visual editor.
- Deliveries are **tiles**: a tinted round icon with its state badge, the state line in the state's color, the last event, the expected date and the carrier as pills. The parcel out for delivery pulses and a van runs along its way, a failed attempt shakes, a delivered parcel gets its check mark drawn. The refresh and add buttons are frosted glass on the sky.
- **Active / Delivered tabs** when delivered parcels are shown, instead of the delivered ones at the bottom of the list. The active count is now the header's subtitle, with the parcels arriving today.
- The **mini card** puts forward one parcel on an illustrated banner: a failed attempt or an exception first, then the parcel out for delivery, the one awaiting pickup, the ones in transit; its state pill, its carrier, when it arrives, and a badge on its icon counting the other parcels on the way. The street plays its scene.
- Every animation stops with the reduced-motion setting of the system.

## 1.6.0 - 2026-11-12

### Features
- `show_title` option (also in the visual editor) hides the header's title, for a card placed under a section heading of its own (asked in juju35/ha-vehicle-card#72).

## 1.5.1 - 2026-11-09

### Maintenance
- No code change: released again to check the installation from the Marketplace.

## 1.5.0 - 2026-11-09

### Features
- **Notifications** (option *Notify actions*): the notify actions chosen are told when a delivery is out for delivery or delivered — its name and carrier, in Home Assistant's language, tagged with the delivery so the second replaces the first on a phone. The same transitions as the `parcel_out_for_delivery` and `parcel_delivered` events, no automation needed.

## 1.4.0 - 2026-11-09

### Performance
- **Translations load on demand**: in the release zip, the frontend files keep English only (`parcel-card.js` 83 KB → 65 KB) and each other language is its own `<file>.i18n.<lang>.js` file next to them, fetched the first time a card or the panel needs it. Home Assistant loads the card on every dashboard, so each page used to download and parse all 22 languages to use one. The cards and panel are defined once the page's language has arrived (a few milliseconds), so they render translated from the start.

### Maintenance
- The Marketplace now installs the release zip (`zip_release`), like the other ha-* integrations: the split files are only in it.
- The repository keeps every language in the sources: the release runs `scripts/split-frontend.mjs` before building the zip, and the Validate workflow checks the split on a copy (every table is rebuilt from the split files and compared).

## 1.3.1 - 2026-11-09

### Fixes
- The card's refresh and add buttons now have the same size as the icon actions of the other cards (28 px button, 16 px icon) instead of Home Assistant's larger default.

## 1.3.0 - 2026-11-08

### What's new
- With the Active filter, `parcel_delivered` now fires when a delivery not yet delivered leaves the list, since Parcel drops delivered parcels there.
- A delivery must be missing from two successful updates in a row, and an empty list right after a non-empty one is ignored, so a partial or empty API reply fires no false `parcel_delivered`.
- Service errors are translated in the 23 languages, and the card shows them in the Home Assistant language.

### Fixes
- A timeout or a Parcel server error now keeps the last deliveries, like the rate limit, instead of making the sensor unavailable; the new `stale` and `last_error` sensor attributes flag it.

### Security
- `parcel.add_delivery` is now reserved to administrators, and the card hides its add button from other users.

## 1.2.0 - 2026-11-07

### What's new
- New calendar `calendar.parcel_deliveries`: one event per delivery not yet delivered with an expected date, all-day when Parcel gives no time.

### Fixes
- When Parcel's hourly request limit is reached, the sensor keeps the last deliveries instead of becoming unavailable (the card no longer empties); the Refresh button still reports the limit.

## 1.1.0 - 2026-11-07

### What's new
- Diagnostics: download them from the integration page; the API key, tracking numbers, addresses and emails are redacted.
- Events `parcel_out_for_delivery` and `parcel_delivered` fire when a delivery changes to that status, with the carrier, the delivery name and a stable `tracking_id` instead of the tracking number.
- New `custom:parcel-mini-card`: the number of active deliveries and of deliveries arriving today, with a button at the top right that opens the full card.

## 1.0.4 - 2026-11-04

### Documentation
- README: images and links use absolute URLs, so the screenshots, icons, badges and links display in HACS (relative paths broke there).
- README: screenshots get a display size, so cards no longer show oversized in HACS and on GitHub.

## 1.0.3 - 2026-11-04

### Changes
- Added Romanian, Danish, Swedish, Bulgarian, Russian, Ukrainian, Hungarian, Slovak, Czech, Slovenian, Latvian and Greek translations: `ro`, `da`, `sv`, `bg`, `ru`, `uk`, `hu`, `sk`, `cs`, `sl`, `lv` and `el` for the integration and the card, also offered in the card's `language` option.

## 1.0.2 - 2026-11-02

### Changes
- Card: the `show_icon` option is removed: the header icon is always shown (still hidden on cards narrower than about 320 px). An existing `show_icon` line is ignored.

## 1.0.1 - 2026-11-02

### Changes
- Card: the header icon is now the tinted round package icon of the project's showcase page (orange `mdi:package-variant-closed`), like the generic icons of the other cards. The integration keeps its own icon (`brand/icon.png`).

## 1.0.0 - 2026-11-02

First stable release. No change since 0.10.7.

## 0.10.7 - 2026-11-01

### Fixes
- Card: the Refresh and Add buttons keep the keyboard focus: the header is no longer rebuilt when the sensor updates or a refresh runs, only its texts change.
- Card: on a narrow card the title stays readable and keeps at least four letters, the buttons never shrink, and a delivery's status chip moves under its description instead of squeezing it. The active count keeps its whole label down to about 240 px wide (the logo is hidden under 320 px to make room) and only shrinks to a colored dot below that (the count stays in its tooltip and for screen readers).
- Card: the card now asks for at least 8 columns in the Sections view: at 6 columns of a phone section (about 160 px) its title, active count and buttons could not fit.
- Card: keeping the keyboard focus on a delivery when the sensor updates no longer scrolls the dashboard to it.
- Card: the card keeps its width (320 px) in containers that size it to its content (inline-block, grid `auto` column, some layout-card setups), where it shrank to a few pixels, and still shrinks to share a row with another card (two-column grid, horizontal stack, layout-card), wrapped in a div or not, instead of overflowing it.
- Card: screen readers announce the tracking number's copy button again: the delivery description is now the expand button (Enter or Space), instead of the whole row containing the copy button. A click anywhere on the row still expands it.
- Polish: the active count and the "Active only" option say "aktywne" ("active") instead of "w drodze" ("on the way"), which left out parcels awaiting pickup or with a failed attempt.
## 0.10.6 - 2026-11-01

### Changes
- Added Italian, Dutch, European Portuguese and Polish translations: `it`, `nl`, `pt` and `pl` for the integration and the card, also offered in the card's `language` option. Brazilian Portuguese (`pt-BR`): pt-BR uses the European Portuguese texts, in the integration (`pt-BR.json`, a copy of `pt.json`) and the card.

## 0.10.5 - 2026-11-01

### Changes
- Added Serbian (Cyrillic and Latin) translations: `sr` and `sr-Latn` for the integration and the card, also offered in the card's `language` option. The card keeps a full language code it knows (`sr-Latn`) before falling back to the part before the dash.

## 0.10.4

### Fixes
- Card: delivered parcels are readable again: the row is no longer faded as a whole, only its title is shown in the secondary text color.
- Card: the status chips, the active count, the Add button and the error and success messages use a darker (light theme) or lighter (dark theme) shade of their color, so their text stays readable while the colored backgrounds are kept.
- Card: a delivery row and its tracking number can be used with the keyboard: Tab to reach them, Enter or Space to expand the row or copy the number, with a visible focus ring and a hover highlight. The focus stays in place when the card updates.
- Card: copying a tracking number shows a check mark for a second, and a copy refused by the browser or the companion app no longer logs an error.
- Card: the Refresh spinner and the expand arrow animation stop when the system asks to reduce motion.

## 0.10.3

### Fixes
- Card: an expected delivery time on the hour (for example `14:00`) is shown again instead of only the date, and a same-day delivery window such as 08:00 – 12:00 is shown as a range.

## 0.10.2

### Fixes
- Card: an expected delivery date without a time (for example `2026-10-20`) no longer shows, and sorts, as the day before in time zones west of UTC (the Americas).

## 0.10.1

### Fixes
- Card: with several Parcel accounts, the Refresh button, the add form and its carrier list now target the card's own account even while its sensor is unavailable after a failed update, instead of failing with "Several Parcel accounts are configured".

## 0.10.0

### Changes
- Card: new `language` option (also in the visual editor) to force English, French, German or Spanish instead of the Home Assistant language.
- Card: the active delivery count is now a status pill on the right of the header instead of a subtitle under the title.

### Fixes
- `parcel.refresh` now fails when the update fails (rate limit, timeout, refused key), so the card shows the error under its title instead of silently succeeding.
- Card: when the Parcel sensor is unavailable after a failed update, the card says so instead of showing "unavailable active" and "No deliveries to show", and it still finds the sensor without `entity` set.
- Card: editing the card in the visual editor no longer shows "Parcel sensor not found" until the next state update.
- German: clearer "Kürzlich" filter option, shorter "Fehlversuch" status chip and a more natural daily limit wording.

### Maintenance
- Screenshots workflow: fork-safe checkout, Playwright pinned to 1.64.1, retried Chromium download and explicit failure after three apt attempts.
- Branch cleanup workflow: skipped for closed fork pull requests.
- Screenshots workflow: after pushing a screenshot commit, it re-runs the Lint, Validate and HACS checks on it through `workflow_dispatch` (a push made with `GITHUB_TOKEN` starts no `pull_request` run).

## 0.9.0

### Changes
- German and Spanish translations of the integration (config flow, options, sensor, actions) and of the card.

## 0.8.0

### Changes
- Card: a failed refresh is shown as an error line under the title until the next refresh, instead of a button tooltip that any update wiped.
- Card: a click outside the card also closes the add form, like the expanded deliveries.
- `parcel.refresh` returns once the deliveries are actually fetched, so the card's spinner turns until the update finishes.

### Fixes
- Card: deliveries without an exact expected time are sorted by their expected date again on Safari and the iOS/macOS apps (the date was not parsed there).
- Card: the size reported to the dashboard no longer counts delivered parcels hidden by `show_delivered: false`.
- The integration no longer fails to set up on FIPS-mode Python.
- `parcel.add_delivery`: the description example is in English ("New headphones").

### Maintenance
- README: refresh animation GIF in the screenshots, corrected dark screenshot caption, note on the `tests/` (pytest) and `test/` (node) folders.
- Screenshots workflow: hardened apt handling, fork-safe checkout and commits.

## 0.7.0

### Maintenance
- Release workflow: dropped the stale `const.py` mention from the header comment. The `VERSION` constant was removed from `const.py` in 0.4.0, and the workflow only checks `manifest.json` and `PARCEL_CARD_VERSION` in the card, matching the README and `AGENT.md`.

## 0.6.0
### Changes
- Card header: the Parcel icon is 40 px, the same header box as the other ha-* cards (was 36 px).
- Card: the add form buttons are no longer outlined or filled: Cancel uses the neutral tile colour and Add is tinted with the primary colour.
- Card header: 8 px between the header and the first delivery (was 6 px).

## 0.5.1

### Fixes
- Re-authenticating with an API key that another Parcel entry already uses is refused ("This API key is already used by another Parcel entry.") instead of giving two entries that poll the same account and share its 20 requests per hour.

### Maintenance
- Tests for the re-authentication fix and for every Home Assistant variant of the dashboard resources; the duplication check runs on Node 22.

## 0.5.0

### Changes
- Requires Home Assistant 2024.12 or later (was 2024.11): on 2024.11, **Configure** failed with an error.

### Fixes
- A re-authentication reloads the integration once instead of twice, so it uses one call to Parcel's deliveries list (20 per hour) instead of two.
- On Home Assistant versions before 2025.4, the card is added to the dashboard resources again instead of being loaded as an extra script.

### Maintenance
- Tests run on Home Assistant 2026.10 and on the minimum version (2024.12), and fail on any deprecated Home Assistant call; new tests for the fixes and new card tests.

## 0.4.0

### Changes
- The add form opens at the top of the card, between the header and the list, instead of after the list.
- `parcel.add_delivery` checks the email address first: a malformed address fails in Home Assistant and no longer uses one of the 20 daily additions.

### Fixes
- A Parcel timeout no longer fails the whole update when the carriers list is slow, and gives "cannot connect" in the setup and a clear error in `parcel.add_delivery`.
- Carrier search no longer stays empty when the carriers were not loaded yet the first time the form opened.
- Card: without `entity`, the sensor found is kept instead of being searched for on every update.

### Maintenance
- New pytest tests (timeouts, rate limit, reauth, `refresh`, email check); unused `VERSION` constant removed.
- CI hardening: actions pinned by commit SHA, read-only token, Dependabot for actions, duplication check with PR annotations.

## 0.3.1

### Maintenance
- Tooling only, no functional change: ruff/Biome/pre-commit, a Lint CI with duplication and dead-code checks, and internal modernizations.

## 0.3.0

### Changes
- More compact layout with the same information, like the other ha-* cards: 12 px card padding, 36 px header icon, 16 px name and 12 px subtitle, 11 px pills, tighter tiles and sections.
- 36 px logo, deliveries 8 → 6 px, 12 px carrier, last event, expected date and history.

## 0.2.4

### Changes
- The card picker links the card to its documentation (`documentationURL`), like the other ha-* cards.

### Maintenance
- README: Home Assistant 2024.11 or later under **Prerequisites**.
- The release is not published when its CHANGELOG section is empty; **Update release notes** also resets the release title.
- LICENSE held by juju35, like the other ha-* repositories.

## 0.2.3

### Changes
- Card text sizes in px, like the other ha-* cards, instead of em and rem sizes.

### Fixes
- "Expected: Sun, Oct 18" and "Refresh failed: …" in English, without the French space before the colon.

### Maintenance
- The older CHANGELOG entries are in English, with the same headings as the other ha-* repositories.

## 0.2.2

### Changes
- README screenshots show the new chevron. Nothing changes for users.

## 0.2.1

### Changes
- Parcels fold like the other ha-* cards: the chevron points right when a parcel is folded and down when it is unfolded, and a click anywhere else on the page folds it again, as in ha-carburants-france.

## 0.2.0

### Changes
- Card header aligned with the other ha-* cards: 40px Parcel icon, title 18px with the number of active deliveries underneath, refresh and add buttons on the right.
- Status pills tinted with their theme color instead of outlined, with the same size as the other cards; form fields and buttons use the shared 10px radius.
- README in English, with screenshots generated by `scripts/screenshots.py` (light and dark).

## 0.1.7

### What's new
- Visual editor for the card: sensor, title, icon, delivered parcels, Refresh and Add buttons, number of events, without YAML.

## 0.1.6

### What's new
- The Parcel icon shows left of the card title (`show_icon` option, on by default).

## 0.1.5

First public release of the Parcel integration for Home Assistant, with its Lovelace card.

### What's new
- Setup from the UI with the Parcel API key (Parcel Premium required), and re-authentication when the key is refused.
- **Deliveries** sensor: number of active deliveries, with every delivery in the attributes (status, carrier, events, expected date).
- Options: deliveries to show (recent or active only) and update interval, 10 minutes by default and 5 minutes minimum to respect the limit of 20 requests per hour.
- `parcel.add_delivery` action to add a delivery (Parcel limit: 20 additions per day).
- `parcel.refresh` action to force an update.
- Supported carriers list loaded once a day.
- `custom:parcel-card` card bundled with the integration and added to the dashboard resources automatically: deliveries with icon and status pill, carrier, tracking number (copied on click), last event and expected date; click a delivery for its events; **Refresh** button and add form with carrier search; light and dark themes.
- Installation through HACS (custom repository, Integration category) or by copying `custom_components/parcel/`; `parcel.zip` is attached to the release.
- French and English.
