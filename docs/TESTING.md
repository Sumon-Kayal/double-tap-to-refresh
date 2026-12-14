# Testing and compatibility results

[Documentation index](README.md) · [Project home](../README.md)

## Testing status

**Mozilla approval notification (reported by the maintainer on 14 December 2026, IST):** Firefox 0.1.2 passed automated screening and is tentatively approved for public distribution. Mozilla may conduct a human review later, request changes or remove the add-on. This notification is separate from independent signed-payload verification, which remains outstanding. Automated screening is not a substitute for browser or device regression tests.

| Check | Latest recorded result |
|---|---|
| Local regression audit (5 December 2026, `c4823ec`) | 93/93 Node tests passed, 0 failed, 0 skipped; 14/14 Python signing tests passed separately (Python wrapper included in Node count) |
| Local package integrity and reproducibility | Four unsigned variants reproduced byte-for-byte; 44/44 direct tampering checks passed; five-member Test release bundle reproduced |
| Documentation and source consistency | 226 local links and anchors checked, zero broken; exact 71-file Git tree audited; all eleven production runtime files unchanged from `main` |
| Hosted Test release #10 | 85 passed, 0 failed, 0 skipped |
| Chromium and Firefox unsigned packages | Built and payload-verified |
| Shared source archive and test bundle | Earlier hosted upload succeeded; latest local bundle reproduced and five members verified |
| Android browser testing | Maintainer reported 10 of 10 tested Android browsers working on 5 December 2026; Opera excluded |
| Native Termux build | Successful maintainer-reported build and Waterfox and Cromite functionality tests on 4 December 2026 |
| Chromium browser end-to-end suite | Earlier development run; latest revision not rerun |
| Mozilla lint and signing | 0.1.1 Release retry: lint and unlisted signing succeeded; subsequent signed-payload verification failed |
| Unified Release workflow | 0.1.1 build job passed; signed payload verification failed and automated publication was skipped; three packages were subsequently published manually |
| Earlier 0.1.2-beta signing workflow and channel safeguards | Implemented with regression coverage; public [Mozilla Add-ons listing](https://addons.mozilla.org/en-US/firefox/addon/double-tap-to-refresh/) available (maintainer-reported, 8 December 2026); fresh hosted end-to-end result not independently verified |
| Local debug modes and six-asset automated Release | Implemented; Release #4 completed its tagged-source tests, builds, lint and publication; physical debug-device verification remains pending |
| GitHub 0.1.2-beta release | [Published](https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/tag/0.1.2-beta); manually uploaded [`double_tap_to_refresh-0.1.2.xpi`](https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/download/0.1.2-beta/double_tap_to_refresh-0.1.2.xpi) confirmed; all six automated assets also confirmed; independent signed-payload verification outstanding |
| Firefox Nightly Android screenshots (6 December 2026) | 0.1.2 floating refresh button on Wikipedia, extension menu, appearance, behavior and license notice visible in five original captures; visual evidence only |

[Hosted CI run #10](https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/runs/47215362580) tested commit `9732391` on `updated` on 4 December 2026 (IST; 3 December UTC). The 85 tests include the Python signing-test wrapper; do not count its tests again as independent coverage. Both unsigned packages built and the test-release bundle was uploaded. This run predates the documentation reorganization at `616ab0a`; the reorganized documentation and its updated regression tests have not yet been verified by a fresh hosted run. [Run #9](https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/runs/47205591651) remains recorded in the changelog as an earlier successful run.

I used Chrome for Testing 153 with touch emulation in an earlier development run covering single, slow and double taps, hold-and-drag, position persistence, rotation, live settings, strict CSP, keyboard activation, options controls and both reload fallbacks. I haven't rerun the current suite (38 browser checks) against the current development revision.

Mozilla's own Firefox and Firefox Nightly for Android are included in the 5 December maintainer-reported pass results below; current Firefox desktop results remain unavailable. Test release #10 did not exercise signing or release publication. The subsequent Release run below provides separate signing evidence. See [CHANGELOG.md](CHANGELOG.md) for the full verification history.

### Local regression audit (5 December 2026)

The recorded local audit used the archived `updatee` source matching [commit e249bec](https://github.com/Sumon-Kayal/double-tap-to-refresh/commit/e249bec97010a4b6451424979e0a2f00d265c844). The audit reported 93/93 Node regression tests passed (zero failures or skips), executed in batches, and 14/14 Python signing tests passed separately. The Node suite already includes the Python wrapper; do not add the two counts. Both workflow YAML files parsed. All eleven production runtime files matched the main branch, with no deleted tracked files.

The audit also reported successful normal and debug builds for both browsers, byte-identical reproduction of all four unsigned packages from the archived source, reproducible Test release bundles, six-file unsigned/source Release handoff preparation, package tampering detection and license recovery safeguards. The optional 38-check Chromium browser suite was not run because Playwright was unavailable. This record applies to the audited revision; subsequent documentation/metadata changes require their own verification. It is not a hosted workflow result, physical debug-package test, actual Mozilla signing verification or approval.

#### Final pre-merge audit of c4823ec (5 December 2026)

The subsequent local audit was reported against the exact Git tree of [commit c4823ec](https://github.com/Sumon-Kayal/double-tap-to-refresh/commit/c4823ec92b12a7c0ec93c40cbbdd9045abeb5a5b) on `updatee` (PR #8), including the finishing documentation and AMO metadata changes. It covered 71 tracked files, with 43 changed files relative to `main` (`7a6e7ae`), no deleted tracked files and all eleven production runtime files byte-identical to `main`.

| Check | Recorded result |
|---|---|
| Node regression suite | 93/93 passed in batches; zero failures or skips |
| Python signing suite | 14/14 passed separately; included via a wrapper in the Node suite, not additional independent coverage |
| Syntax and configuration | JavaScript, Python, Bash and both workflow YAML files passed local checks |
| Build and package verification | Normal and debug packages for both browsers reproduced byte-for-byte from the source archive using a fixed test build epoch |
| Direct package tampering checks | 44/44 passed |
| Workflow build stages | Actual build commands from Test release and Release executed locally; five-member test bundle reproduced; six unsigned/source assets prepared |
| Source archives | Both Release source archives byte-identical |
| Debug separation | No debug components in normal packages; no additional permissions in debug packages; separate debug Gecko ID |
| Documentation | 226 local links and anchors checked; zero broken |
| Review | Four earlier review threads resolved; zero unresolved at inspection; CodeRabbit approval predates c4823ec |

The recorded audit found no confirmed release-blocking regression and made no code changes. These are local results for c4823ec, not a new hosted GitHub Actions run or verification of any subsequent documentation commit. The optional 38-check Chromium browser end-to-end suite remained unrun: Node Playwright was unavailable and installed Chromium 144 was below the supported minimum of 152. Real-device debug logging/export/clearing, a fresh hosted Test release, live Mozilla signing and signed-XPI verification (including cryptographic validation), seven-asset publication and public AMO approval were pending at the time of the audit. The listing and all seven release assets are now public (8 December 2026); Release #4 also completed successfully. The remaining device and independent signed-package checks are separate. The earlier audit of e249bec above is retained as historical evidence.

### GitHub publication of 0.1.2-beta

On 8 December 2026 (IST), [Release #4](https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/runs/47999332843) completed successfully. Its workflow dispatch used main at `61d39e7`; the build checked out the fixed release tag at `ebe06be`. GitHub reports both jobs successful, including the tagged-source test suite, package build and verification, Firefox lint, and six-asset upload. This records the tested tagged snapshot, not a test of later main-branch documentation or workflow-test changes.

The [published release](https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/tag/0.1.2-beta) is non-draft and marked as a regular release despite its beta tag. All seven assets are present, with the following GitHub-recorded sizes and SHA-256 digests:

| Asset | Bytes | SHA-256 (GitHub metadata) |
|---|---:|---|
| [`chromium-debug.zip`](https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/download/0.1.2-beta/chromium-debug.zip) | 51,348 | `2f72c56c58099fa24aab04912872d6dc958efb863db8ede523753999993d7fa1` |
| [`chromium-source.tar.gz`](https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/download/0.1.2-beta/chromium-source.tar.gz) | 1,845,901 | `d698fd330491ae8d170cedd702fd03c018b11dba6e5f8925cd70f8485d229093` |
| [`chromium.zip`](https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/download/0.1.2-beta/chromium.zip) | 47,564 | `a8f66e0b03a4428150bb25b581e8654cb6502cf32a1cb6623a73a70763593398` |
| [`double_tap_to_refresh-0.1.2.xpi`](https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/download/0.1.2-beta/double_tap_to_refresh-0.1.2.xpi) | 57,754 | `8a1f4d936da14454edb916a7ff8f372ec934fc600ff64442611d75e4092108bf` |
| [`firefox-debug.xpi`](https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/download/0.1.2-beta/firefox-debug.xpi) | 51,440 | `d3f06c049b83be085794cef20ef573d2206b3add64ede8a84af9385760d431b7` |
| [`firefox-source.tar.gz`](https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/download/0.1.2-beta/firefox-source.tar.gz) | 1,845,901 | `d698fd330491ae8d170cedd702fd03c018b11dba6e5f8925cd70f8485d229093` |
| [`firefox-unsigned.xpi`](https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/download/0.1.2-beta/firefox-unsigned.xpi) | 47,639 | `66f7f475d283d7bf4f9fa5ac6b5930c869291d0a5d8aebbab37c4a7e8d61a538` |

The two source archives have identical recorded sizes and digests. The manually uploaded Mozilla-distributed XPI retains its original filename and digest. These values are release API metadata, not independently calculated checksums or cryptographic verification of the signed package. No tag or release metadata changes are implied.

### Hosted Release signing retry (0.1.1)

[Release run 47394386778](https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/runs/47394386778) records a successful test/build/lint job, a successful unlisted Mozilla signing step, and a failed signed Firefox package verification step. The failure reported a changed `manifest.json`; the exact difference in the signed XPI has not been independently inspected. The publication job was skipped. This is not a successful end-to-end automated release.

### Manual publication of 0.1.1-beta

I downloaded the Mozilla-signed XPI from the unlisted Developer Hub submission after the workflow's post-signing payload verification failed, and manually uploaded it with the two unsigned packages I built locally from `main`. The [published 0.1.1-beta release](https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/tag/0.1.1-beta) contains:

| Asset | Origin |
|---|---|
| `c54f0ed0fec84b11a04b-0.1.1.xpi` | Mozilla-signed unlisted XPI downloaded from Developer Hub |
| `double-tap-to-refresh-chromium-0.1.1-beta.zip` | Local unsigned Chromium build |
| `double-tap-to-refresh-firefox-0.1.1-unsigned.xpi` | Local unsigned Firefox build |

The release tag points to `7a6e7ae`, the `main` commit at publication. All three uploaded assets and their GitHub-recorded SHA-256 digests were confirmed; independent payload verification of the signed XPI is still outstanding. The GitHub pre-release flag was not set at inspection, although the version is named beta. This manual publication does not establish successful automated signing verification or publication of 0.1.2.

For 0.1.2-beta, I added regression checks for formatting-only manifest differences, semantic changes, malformed/duplicate keys, matching AMO channels and incompatible legacy tag helpers. The earlier workflow defaulted to listed submission and recovery; on 8 December the Release workflow was changed to unsigned/source publication only, with no channel input. Updated main-branch regression checks cover the six-file upload and tag safeguards; Release #4 completed with tests from the tagged snapshot, not the later main-branch tests. [PR #8](https://github.com/Sumon-Kayal/double-tap-to-refresh/pull/8) records the implementation and reported targeted test results; the earlier signing implementation is retained as historical evidence; independent signed-payload verification is still required. The public listing became available on 8 December 2026 (IST), as reported by the maintainer. The separate local audit above records its exact tested revision; Release #4 establishes hosted unsigned/source publication, not live signing or signed-payload verification.

### Android browser testing

![Android manual testing: 10 browsers passed](https://img.shields.io/badge/Android%20manual%20testing-10%20browsers%20passed-brightgreen?style=flat&logo=android&logoColor=white)

**5 December 2026 (IST): expanded Android browser fleet.** I tested the extension in the latest installed versions of ten browsers on my Android device and reported that it was fully working in all ten. Opera was installed but excluded from this test round. The following table records my overall functionality result, not individual regression cases.

| Android browser | Engine family | Maintainer-reported result |
|---|---|---|
| Waterfox | Gecko | Passed |
| Cromite | Chromium | Passed |
| Fennec F-Droid | Gecko | Passed |
| Iceraven | Gecko | Passed |
| Vivaldi | Chromium | Passed |
| Titanium | Chromium | Passed |
| Firefox | Gecko | Passed |
| Edge Canary | Chromium | Passed |
| Lemur Browser | Chromium | Passed |
| Firefox Nightly | Gecko | Passed |
| Opera | Chromium | Not tested (excluded) |

**Result: 10/10 tested browsers passed (five Gecko and five Chromium); one excluded.** The browser-folder screenshot confirms the installed fleet, not functionality or version numbers. Exact browser versions, extension package version/hash, installation method per browser, individual checklist results and debug-build status were not recorded for this round. This result must not be interpreted as an independent debug-build test, a verified 0.1.2 device regression run or support for Opera. The earlier version-specific records below remain separate.

#### Earlier version-specific Android tests

**Release reference date:** 3 December 2026 · **Method:** manual testing on my Android device.

| Android browser | Version I tested | Extension build | Manual result |
|---|---|---|---|
| [Cromite](https://github.com/uazo/cromite/releases/tag/v153.0.8010.37-11507ac1061b5ea227806f5e84db5a57df6ccf6a) | 153.0.8010.37 | Chromium | ✅ Passed |
| [Waterfox](https://www.waterfox.com/releases/android/1.2.12/) | 1.2.12 (Gecko 161.0) | Firefox | ✅ Passed |
| [Iceraven](https://github.com/fork-maintainers/iceraven-browser/releases) | 2.54.0 | Firefox | ✅ Passed |
| [Fennec F-Droid](https://www.apkmirror.com/apk/mozilla/fennec-f-droid/fennec-f-droid-161-0-0-release/) | 161.0.0 | Firefox | ✅ Passed |

The pass column reflects my overall physical-device test results; individual cases and exact package hashes are not recorded. These earlier tests predate the final license-notice and menu-title changes; those individual cases still need explicit verification. The Fennec release reference is from APKMirror because the available [F-Droid package index](https://f-droid.org/packages/org.mozilla.fennec_fdroid/) was older.

### Native Termux build and Waterfox and Cromite tests

**Date:** 4 December 2026 (IST). **Source:** 0.1.1-beta development snapshot from `updated`. I built the extension on my Android device using the [Termux guide](building/termux.md), tested the resulting unsigned Firefox XPI in Waterfox and the unpacked Chromium build in Cromite for Android, and confirmed that the extension worked in both browsers.

| Check | Maintainer-reported result |
|---|---|
| Native Termux build | Passed |
| Local unsigned Firefox XPI generation and installation in Waterfox | Passed |
| Extension functionality in Waterfox | Working |
| Local Chromium build and installation in Cromite | Passed |
| Extension functionality in Cromite | Working |

The exact source commit, package hashes, browser versions for this run and automated test output were not recorded. These are local build and functionality smoke tests, not a complete regression run, signed Firefox verification or new hosted CI result. The earlier four-browser test record remains separate.

### Firefox Nightly documentation captures (6 December 2026)

The [screenshot gallery](../Screenshots/README.md) contains five original Firefox Nightly Android captures from 17:54–18:13 IST, ordered by their device-generated timestamps: floating refresh button on the Wikipedia homepage, extension menu, appearance preview and controls, behavior settings, reset controls and expanded license notice. The appearance page displays version 0.1.2, and the behavior page reports that vibration is unavailable in this browser. This batch supersedes the earlier four Firefox Nightly documentation captures, which had replaced the Iceraven 0.1.1 gallery with one edited version label. They confirm visible UI elements only, not gesture behavior, offline license-link functionality, a complete 0.1.2 regression run or AMO approval.

### Debug builds for the browser fleet

Use the optional debug package from Test release or the unified GitHub Release to diagnose installation and behavior differences across Android browsers. The debug settings page provides a local event log and JSON export. Record browser and engine version, extension version, installation method, failed check and reproduction steps; review the export before sharing. For local testing use `bash scripts/build.sh firefox --debug` or `bash scripts/build.sh chromium --debug`; use `--with-debug` to compare the selected browser's normal and diagnostic variants. See [debug instructions](../debug/README.md). This is not a claim of new device-test results.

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
