# Testing and compatibility results

[Documentation index](README.md) · [Project home](../README.md)

## Testing status

| Check | Latest recorded result |
|---|---|
| Hosted Test release #9 | 85 passed, 0 failed, 0 skipped |
| Chromium and Firefox unsigned packages | Built and payload-verified |
| Shared source archive and test bundle | Successfully uploaded |
| Android browser testing | Four browsers passed earlier device checks; see below |
| Chromium browser end-to-end suite | Earlier development run; latest revision not rerun |
| Mozilla lint and signing | Earlier lint success; not rerun for this stabilization |

[Hosted CI run #9](https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/runs/47205591651) tested commit `049c1e7` on `updated` on 4 December 2026 (IST; 3 December UTC), using Ubuntu 26.04.1 LTS and Node.js 22.23.5. It predates later documentation-only commits. The 85 tests include the Python signing-test wrapper; do not count its tests again as independent coverage.

I used Chrome for Testing 153 with touch emulation in an earlier development run covering single, slow and double taps, hold-and-drag, position persistence, rotation, live settings, strict CSP, keyboard activation, options controls and both reload fallbacks. I haven't rerun the current suite (38 browser checks) against this merged revision.

Test results for Mozilla's own Firefox desktop and Android builds are still unavailable. Separate release workflows, Mozilla signing and final device testing remain unverified by Test release #9. See [CHANGELOG.md](CHANGELOG.md) for the full verification history.

### Android browser testing

![Android manual testing: 4 browsers passed](https://img.shields.io/badge/Android%20manual%20testing-4%20browsers%20passed-brightgreen?style=flat&logo=android&logoColor=white)

**Release reference date:** 3 December 2026 · **Method:** manual testing on my Android device.

| Android browser | Version I tested | Extension build | Manual result |
|---|---|---|---|
| [Cromite](https://github.com/uazo/cromite/releases/tag/v153.0.8010.37-11507ac1061b5ea227806f5e84db5a57df6ccf6a) | 153.0.8010.37 | Chromium | ✅ Passed |
| [Waterfox](https://www.waterfox.com/releases/android/1.2.12/) | 1.2.12 (Gecko 161.0) | Firefox | ✅ Passed |
| [Iceraven](https://github.com/fork-maintainers/iceraven-browser/releases) | 2.54.0 | Firefox | ✅ Passed |
| [Fennec F-Droid](https://www.apkmirror.com/apk/mozilla/fennec-f-droid/fennec-f-droid-161-0-0-release/) | 161.0.0 | Firefox | ✅ Passed |

The pass column reflects my overall physical-device test results; individual cases and exact package hashes are not recorded. These tests predate the final license-notice and menu-title changes, which still need a device check. The Fennec release reference is from APKMirror because the available [F-Droid package index](https://f-droid.org/packages/org.mozilla.fennec_fdroid/) was older.

#### Manual regression checklist

Use this checklist when repeating the Android browser tests on a new build. I'll record individual results
here once I've confirmed them on a device:

- [ ] Install and enable the appropriate extension package.
- [ ] Confirm the floating ball appears on normal HTTP(S) pages.
- [ ] Verify that a single tap does not reload and a double-tap reloads once.
- [ ] Verify hold-and-drag and saved position after reload and rotation.
- [ ] Verify transparency, size, double-tap timing and Dark/Light/Glass appearance settings.
- [ ] Verify the interactive settings preview and optional vibration where supported.
- [ ] Verify edge docking, auto-hide and waking the ball.
- [ ] Verify settings persistence and restore defaults.
- [ ] Confirm the browser menu shows `Double Tap to Refresh` without the settings suffix, and opens the options page.
- [ ] Expand the short license notice and open the complete bundled GPLv3 license offline.

These checks complement the automated tests; they do not imply coverage of every Android version or browser fork.
