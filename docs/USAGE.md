# Usage and settings

[Documentation index](README.md) · [Project home](../README.md)

> This guide describes the 0.1.2.1 testing snapshot, including its changed defaults and language selector. For the published 0.1.2 settings, see the [tagged usage guide](https://github.com/Sumon-Kayal/double-tap-to-refresh/blob/0.1.2-beta/docs/USAGE.md). The public extension remains available from [Mozilla Add-ons](https://addons.mozilla.org/en-US/firefox/addon/double-tap-to-refresh/).

## Using it

| You do | It does |
|---|---|
| Double-tap the ball | Reloads the current tab (a single pointer tap only arms the countdown ring) |
| Press and hold ~0.4 s, then drag | Moves the ball; the ring turns blue and releasing saves the spot. Early touch movement cancels the hold; a mouse can drag immediately. |
| Tab to the ball, then press Enter or Space | Reloads immediately |
| Open the settings | Opens the live preview and configuration controls |

Where the settings are:

- **Firefox for Android:** browser menu → Extensions (or Add-ons) → Double Tap to Refresh. In a supported browser language, look for the localized extension name. The action opens settings, and the browser-provided gear icon is unchanged.
- **Firefox desktop:** the toolbar button, or Add-ons → Double Tap to Refresh → Preferences.
- **Chromium:** the toolbar button, or `chrome://extensions` → Details → Extension options.

For private windows in Firefox, allow the extension through Add-ons → Double Tap to Refresh → Run in Private Windows.

For a visual walkthrough of the floating refresh button on Wikipedia, the browser menu and configuration controls, see the [Firefox Nightly Android screenshots](../Screenshots/README.md).

## Settings

| Setting | Range | Default |
|---|---|---|
| Transparency (background tint only; independent of docking and refresh feedback) | 0–85 % | 85 % |
| Size | 32–72 px | 32 px |
| Double-tap timing (time allowed between the first tap's release and the second tap's press) | 200–600 ms | 350 ms |
| Look | Dark / Light / Liquid Glass | Light |
| Vibration (Chromium only) | On / Off where the Vibration API is available | On when supported; otherwise off and disabled; absent from Firefox settings |
| Dock to the edge | On / Off | Off |

**Behavior and preview**

- Light is the default on fresh installs and after Restore defaults. Existing explicitly saved Dark or Liquid Glass selections stay selected until changed or reset.
- Liquid Glass uses a neutral tint, subtle directional edge reflections and gentle backdrop blur where supported. The tint matches the 0–85% transparency slider; blur decreases from 6 px to 0.9 px. Without backdrop-filter, the tint and edge reflections remain. Existing Glass selections keep working; the theme name is shown consistently across languages.
- Vibration is a Chromium-only feature, using short pulses (15 ms for a hold, 10 ms for refresh) on compatible devices, subject to user activation and platform settings. [Firefox 129 removed `navigator.vibrate()`](https://developer.mozilla.org/en-US/docs/Mozilla/Firefox/Releases/129). All Firefox-target packages, including forks, omit the vibration setting and never activate vibration. In Chromium without the API, the switch is unchecked and disabled with a localized explanation. The existing stored preference is retained for compatibility. There is no Firefox [manifest vibration permission](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/permissions). Refreshing, dragging and visual feedback work independently of vibration.
- Edge docking snaps to the nearer side, starts tucked on a new page, and tucks again after 2.5 seconds of idle time. Tucking reduces the whole button's opacity to 60%; reduced-motion refresh feedback briefly reduces it to 55%. The transparency slider does not change the arrow opacity. Touch, mouse hover or focus wakes the ball.
- The preview reports successful double-tap timing and near misses. Dragging the preview saves the actual floating ball position used on webpages, not a separate preview-only position. Saved settings propagate to open pages; slider writes are debounced while dragging.

**Reset controls**

- *Reset position* returns the ball to its starting spot (right edge, 70 % down).
- *Restore defaults* resets the six stored settings in the table to their fresh-install values without clearing the saved position or language. The stored vibration preference defaults to on for compatible Chromium use; its switch is absent in Firefox and off and disabled in Chromium when the API is unavailable. Existing saved settings remain in effect until you change or reset them.

## Default settings by version

The table compares the [published 0.1.2 source](https://github.com/Sumon-Kayal/double-tap-to-refresh/blob/0.1.2-beta/src/shared.js) with the current 0.1.2.1 source in [shared.js](../src/shared.js). The browser-specific controls are defined in [published options.js](https://github.com/Sumon-Kayal/double-tap-to-refresh/blob/0.1.2-beta/src/options.js) and [current options.js](../src/options.js).

| Setting | Published 0.1.2 (0.1.2-beta) | Development 0.1.2.1 (0.1.2.1-testing) |
|---|---|---|
| Appearance | Dark | Light |
| Ball size | 44 px | 32 px |
| Background transparency | 35% | 85% |
| Double-tap timing | 350 ms | 350 ms |
| Edge docking | Off | Off |
| Vibration — Chromium | On where supported | On where supported |
| Vibration — Firefox | Stored preference on; control present but disabled if API unavailable | Control removed; no vibration, even on forks exposing the API |
| Interface language | English; no language selector | Follow browser (English fallback); manual selection available |
| Initial ball position | Right edge, 70% down | Right edge, 70% down |

These are fresh-install defaults. Restore defaults resets the six stored appearance and behavior settings without moving the ball; in 0.1.2.1 it also preserves the separate language selection. Existing saved preferences are retained on update. Reset position is a separate action.

In 0.1.2, the vibration switch reflects the saved preference, so its fresh-install state is checked even on browsers without the Vibration API, where it is disabled and no vibration occurs. In 0.1.2.1, Chromium without the API shows an unchecked, disabled switch while retaining the stored on preference. Firefox-target builds in 0.1.2.1 hide the switch and never invoke the API. Both versions store vibration as enabled by default; actual pulses in supported browsers depend on the device and browser.

The published 0.1.2 offers Dark, Light and Glass; 0.1.2.1 offers Dark, Light and Liquid Glass. The size range (32–72 px), transparency slider range (0–85%) and double-tap timing range (200–600 ms) remain unchanged. Transparency percentages are slider values; rendering of the Glass theme changed in the development version.

## Language

Open the extension settings and find **Language** directly below the live preview and its timing hint, before Appearance. **Follow browser** is the default and uses the browser UI language (or the browser language property if the WebExtensions API is unavailable). You can select any of the 39 locale entries by its native name, even if the browser itself does not offer that language. The selection is saved locally and updates the settings heading, tab title, preview and floating-button labels in open tabs. Select Follow browser to return to automatic language selection. Reopen settings and reload ordinary tabs after changing the browser's own language. Unsupported browser locales and missing messages fall back to English. Restore defaults resets the six ball settings, not the separate language preference.

| Coverage | Languages |
|---|---|
| Indian languages — complete draft catalogs | Assamese, Bengali, Bodo, Dogri, Gujarati, Hindi, Kannada, Kashmiri, Konkani, Maithili, Malayalam, Manipuri, Marathi, Nepali, Odia, Punjabi, Sanskrit, Santali, Sindhi, Tamil, Telugu, Urdu |
| International | English, Arabic, Chinese (Simplified and Traditional), French, German, Indonesian, Italian, Japanese, Korean, Persian, Portuguese, Russian, Spanish, Thai, Turkish, Vietnamese |

There are 38 languages represented by 39 locale catalogs, including all 22 scheduled Indian languages. All 39 catalogs contain the same 41 message keys (1,599 entries including English). These are draft translations, not native-speaker-approved localizations. Bodo, Kashmiri, Manipuri and Santali in particular require linguistic review. Missing-message fallback remains available for future catalog changes. Punjabi uses Gurmukhi; Kashmiri and Sindhi use Arabic script; Manipuri uses Bengali script; the initial Santali draft uses Latin script. Regional browser tags resolve to the available language catalog. Unsupported explicit scripts for Punjabi, Kashmiri, Sindhi, Manipuri and Santali fall back to English rather than selecting the wrong script (for example `pa-Arab`, `ks-Deva`, `sd-Deva`, `mni-Mtei` and `sat-Olck`); `pa-PK` also falls back to English. Supported explicit scripts and manual selection remain available. Arabic, Persian, Urdu, Kashmiri and Sindhi settings use right-to-left layout. The settings heading and tab title use the selected language. The browser-managed extension name and action title use 26 native WebExtensions locale directories for supported browser UI languages; they fall back to English where no native catalog matches, independently of the manual settings preference. The manifest description, AMO listing, diagnostic log panel and authoritative GPLv3 legal text remain in English. The floating button's accessibility label and tooltip, settings controls, help text and status feedback are localized where available.

## Permissions and privacy

- The only requested permission is `storage`. Settings, position and language preference are kept on your device in `storage.local`.
- The extension runs on HTTP(S) pages in the top frame only. It makes no external network requests and collects no analytics, accounts or browsing history. Firefox gets `data_collection_permissions: none`.
- The ball uses a closed shadow root and CSSOM styling to resist page CSS and restrictive Content-Security-Policy rules.
- I use no third-party runtime code. The [license notice](LICENSE-NOTICE.md#license) and full bundled GPLv3 text are available offline.

See [PRIVACY.md](PRIVACY.md) for the complete extension privacy policy.
