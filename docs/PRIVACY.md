# Privacy policy

Double Tap to Refresh is a local-only browser extension. I designed it to provide a movable refresh control without collecting browsing data or requiring an account.

## Data stored on your device

The extension uses the browser's `storage.local` API for:

| Key | Purpose |
|---|---|
| `settings` | Appearance, size, transparency, double-tap timing, vibration and edge docking preferences |
| `position` | The saved location of the floating button |
| `language` | Optional interface language preference; Follow browser by default |

The browser's UI language is read locally to choose bundled translations; it is not transmitted or used for analytics. A manually chosen language (or Follow browser) is saved only in local extension storage. The extension does not transmit these values to me or an external service. It uses local extension messages to request reloads of the requesting tab. Settings are saved in local extension storage and synchronized through `storage.onChanged`.

## Browser permissions

The manifests request only `storage` as an explicit API permission. The content script matches HTTP and HTTPS pages in the top frame so it can display the floating control. The extension does not request browsing-history access or separate host permissions. Firefox declares no required data collection.

You can inspect the [Chromium manifest](../manifests/chromium.json), [Firefox manifest](../manifests/firefox.json) and [runtime source](../src/) directly.

## Network and third parties

I include no analytics, advertising, trackers, account system or third-party runtime libraries. The extension itself makes no external network requests. Refreshing a page causes the browser to reload that page normally; the website and browser still have their own privacy practices.

The full GPLv3 license is bundled and can be read offline. Local **development builds** may download a missing license from GNU over HTTPS, with checksum verification; this is a build-time operation, not an extension feature. GitHub downloads, issue reporting and Mozilla signing are separate services governed by their own policies.

## Managing local data

Use **Restore defaults** to restore the six preferences without clearing the saved position or language preference. Select Follow browser in the Language menu to restore automatic language selection. Use **Reset position** separately to clear the saved location and return the ball to its default spot. The browser manages extension storage, including what happens when you uninstall it. See [Settings](USAGE.md#settings) for the controls and defaults.

## Optional debug builds

Only the separate unsigned debug variants (local builds, Test release and GitHub Release) keep a local buffer of up to 300 diagnostic events: UTC timestamp and predefined event name. Export adds the extension version. The log excludes page URLs, page content, raw errors, tab IDs and settings values. No remote transmission occurs; the tester explicitly copies or exports it, and can clear it in settings. Production packages do not contain the logger. See [debug instructions](../debug/README.md).

## Questions

For questions about this extension's privacy behavior, open an [issue](https://github.com/Sumon-Kayal/double-tap-to-refresh/issues). Do not include private page URLs, credentials or personal data in public reports.

This policy describes the current source snapshot. I will update it if the extension's data handling changes. See the [specification](SPEC.md#7-permissions-and-privacy) for the implementation requirements and [BUILDING.md](BUILDING.md) for the separate build-time license recovery process.

Return to the [README](../README.md).
