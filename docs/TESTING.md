# Testing and compatibility results

[Documentation index](README.md) · [Project home](../README.md)

## Testing status

| Check | Latest recorded result |
|---|---|
| Hosted Test release #10 | 85 passed, 0 failed, 0 skipped |
| Chromium and Firefox unsigned packages | Built and payload-verified |
| Shared source archive and test bundle | Successfully uploaded |
| Android browser testing | Four browsers passed earlier device checks; Waterfox and Cromite also passed later local-build functionality tests |
| Native Termux build | Successful maintainer-reported build and Waterfox and Cromite functionality tests on 4 December 2026 |
| Chromium browser end-to-end suite | Earlier development run; latest revision not rerun |
| Mozilla lint and signing | Earlier lint success; not rerun for this stabilization |
| Unified Release workflow | Added; end-to-end hosted execution not yet recorded |
| Workflow tooling update | setup-node v7.2.0 and web-ext 10.9.0; fresh hosted verification pending |

[Hosted CI run #10](https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/runs/47215362580) tested commit `9732391` on `updated` on 4 December 2026 (IST; 3 December UTC). The 85 tests include the Python signing-test wrapper; do not count its tests again as independent coverage. Both unsigned packages built and the test-release bundle was uploaded. This run predates the documentation reorganization at `616ab0a`; the reorganized documentation and its updated regression tests have not yet been verified by a fresh hosted run. [Run #9](https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/runs/47205591651) remains recorded in the changelog as an earlier successful run.

I used Chrome for Testing 153 with touch emulation in an earlier development run covering single, slow and double taps, hold-and-drag, position persistence, rotation, live settings, strict CSP, keyboard activation, options controls and both reload fallbacks. I haven't rerun the current suite (38 browser checks) against this merged revision.

Test results for Mozilla's own Firefox desktop and Android builds are still unavailable. Release publishing, Mozilla signing and final device testing remain unverified by Test release #10. See [CHANGELOG.md](CHANGELOG.md) for the full verification history.

### Android browser testing

![Android manual testing: 4 browsers passed](https://img.shields.io/badge/Android%20manual%20testing-4%20browsers%20passed-brightgreen?style=flat&logo=android&logoColor=white)

**Release reference date:** 3 December 2026 · **Method:** manual testing on my Android device.

| Android browser | Version I tested | Extension build | Manual result |
|---|---|---|---|
| [Cromite](https://github.com/uazo/cromite/releases/tag/v153.0.8010.37-11507ac1061b5ea227806f5e84db5a57df6ccf6a) | 153.0.8010.37 | Chromium | ✅ Passed |
| [Waterfox](https://www.waterfox.com/releases/android/1.2.12/) | 1.2.12 (Gecko 161.0) | Firefox | ✅ Passed |
| [Iceraven](https://github.com/fork-maintainers/iceraven-browser/releases) | 2.54.0 | Firefox | ✅ Passed |
| [Fennec F-Droid](https://www.apkmirror.com/apk/mozilla/fennec-f-droid/fennec-f-droid-161-0-0-release/) | 161.0.0 | Firefox | ✅ Passed |

The pass column reflects my overall physical-device test results; individual cases and exact package hashes are not recorded. These earlier tests predate the final license-notice and menu-title changes; those individual cases still need explicit verification. The Fennec release reference is from APKMirror because the available [F-Droid package index](https://f-droid.org/packages/org.mozilla.fennec_fdroid/) was older.

### Native Termux build and Waterfox and Cromite tests

**Date:** 4 December 2026 (IST). **Source:** v0.1.1-beta development snapshot from `updated`. I built the extension on my Android device using the [Termux guide](building/termux.md), tested the resulting unsigned Firefox XPI in Waterfox and the unpacked Chromium build in Cromite for Android, and confirmed that the extension worked in both browsers.

| Check | Maintainer-reported result |
|---|---|
| Native Termux build | Passed |
| Local unsigned Firefox XPI generation and installation in Waterfox | Passed |
| Extension functionality in Waterfox | Working |
| Local Chromium build and installation in Cromite | Passed |
| Extension functionality in Cromite | Working |

The exact source commit, package hashes, browser versions for this run and automated test output were not recorded. These are local build and functionality smoke tests, not a complete regression run, signed Firefox verification or new hosted CI result. The earlier four-browser test record remains separate.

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
