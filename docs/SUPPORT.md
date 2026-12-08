# Troubleshooting and support

[Documentation index](README.md) · [Project home](../README.md) · [Frequently asked questions](FAQ.md)

## Known limitations

- Extensions can't run on browser-internal pages (`about:`, `chrome://`), the Chrome Web Store, `addons.mozilla.org`,
  or in the built-in PDF viewers, so the ball doesn't appear there. `file://` pages are not matched.
- The code follows the visual viewport when you pinch-zoom or pan, keeping its saved relative position;
  I haven't verified this on a real Android device for this revision.
- Firefox lets you revoke an add-on's site access. If the ball disappears everywhere, check Add-ons → Double Tap to Refresh →
  Permissions. Keep the match patterns the same in updates: Firefox does not show newly requested host permissions on update.
- I haven't tested screen-reader activation (for example TalkBack's double-tap).
- Liquid Glass uses CSS tint, directional highlights and backdrop blur where supported, not optical refraction. If backdrop-filter is unavailable, the tint and highlights remain. At the default 85% transparency, the tint opacity is 15% and the blur is 0.9 px when supported. Report rendering differences with the exact browser, page background and transparency setting; real-device validation of this revision is pending.
- Not in this version: other quick actions (including cache clearing), import/export of settings (see `docs/SPEC.md` §9).

## Vibration availability

Firefox removed `navigator.vibrate()` in [version 129](https://developer.mozilla.org/en-US/docs/Mozilla/Firefox/Releases/129). The extension supports Firefox 160+, so standard Firefox desktop and Android cannot provide device vibration. The Firefox-target package deliberately omits the vibration setting and does not activate vibration, even in Firefox forks exposing the API. This is expected, not a missing permission or malfunction. Chromium may vibrate if the device, API and system settings permit it; an unavailable Chromium API produces a disabled, unchecked switch and explanation. The extension does not add permissions or use a native companion. The saved preference is retained; refreshing, dragging and visual feedback remain functional.

## Release and listing troubleshooting

- A green placeholder on the [AMO product page](https://addons.mozilla.org/en-US/firefox/addon/double-tap-to-refresh/) is not evidence of a broken installed extension icon. The browser icon comes from the manifest; the AMO listing images are managed separately. See [AMO product-page images](RELEASES.md#amo-product-page-images).
- If the release stops on an incompatible tag, select a tag and workflow branch with matching signing helpers; do not move an existing release tag to bypass the check. The public 0.1.2 signed XPI is already available from [Mozilla Add-ons](https://addons.mozilla.org/en-US/firefox/addon/double-tap-to-refresh/) and [GitHub](https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/download/0.1.2-beta/double_tap_to_refresh-0.1.2.xpi). Do not resubmit it or replace its asset. The legacy recovery-only path is retained for historical compatibility; a missing submission stops instead of creating a replacement. See the [release checklist](RELEASES.md#release-checklist-012-beta).
- If signing succeeds but verification fails, retain the error and exact tag. Do not upload the signed file manually to bypass the integrity check. For pending approval or channel mismatch, follow [Firefox signing](RELEASES.md#firefox-signing). For isolated signed development tests, re-run the same [AMO unlisted test](RELEASES.md#amo-unlisted-test) run to recover its allocated version. Select a branch containing the full workflow, not a default-branch registration placeholder.

## Reporting a problem

Before filing a report, check [Known limitations](#known-limitations) and [Testing status](TESTING.md#testing-status).

Use the [issue template chooser](https://github.com/Sumon-Kayal/double-tap-to-refresh/issues/new/choose) and select **Bug report**. Include your browser and extension versions, operating system or Android device, installation method, reproduction steps, and expected versus actual behavior. Remove personal information from URLs, logs and screenshots. The templates become available in the repository interface after they reach the default branch; until then, you can use the [bug report template](../.github/ISSUE_TEMPLATE/bug_report.md) as a checklist.

For Firefox for Android, [the troubleshooting notes](CHANGELOG.md#firefox-for-android-troubleshooting-notes) list the first places to look for each symptom.
