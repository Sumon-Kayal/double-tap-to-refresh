# Testing and compatibility results

[Documentation index](README.md) · [Project home](../README.md)

## Testing status

**Mozilla approval notification (reported by the maintainer on 14 December 2026, IST):** Firefox 0.1.2 passed automated screening and is tentatively approved for public distribution. Mozilla may conduct a human review later, request changes or remove the add-on. This notification is separate from independent signed-payload verification, which remains outstanding. Automated screening is not a substitute for browser or device regression tests.

| Check | Latest recorded result |
|---|---|
| Integrated source (14 December 2026) | PRs #15 and #17 merged; `main` at `26eaab3` contains the 0.1.2.1 testing source and all four manual workflows. Documentation audit confirmed 39 options catalogs with 41 keys each, current source defaults, both signing environment mappings, and 45,566 bytes of per-page scripts. This is static inspection, not a full regression, device test or live signing run. |
| Firefox vibration removal (7 December 2026) | Six targeted mocked-DOM tests passed, including actual Firefox/Chromium manifest selection, zero Firefox vibration calls even with a mock API, hidden Firefox setting without a change handler, preserved preferences, Chromium vibration and missing-API behavior. Shared/options debug hooks matched and instrumented JavaScript parsed. Injected scripts total 45,396 bytes of the 46,000-byte budget. Full hosted and real-browser verification pending. |
| Historical vibration availability correction (`510a473`, 7 December 2026; superseded for Firefox) | Mozilla documents removal of the API in Firefox 129; supported standard Firefox versions therefore show the switch off and disabled. Four targeted mocked-DOM tests passed for supported vibration, missing-API drag/refresh, normal settings saves and unsupported switch/preference preservation/reset. All options debug hooks matched and instrumented JavaScript parsed. Full hosted and actual-browser verification pending for this final authorized fix. |
| Final-development integration (7 December 2026, `3369e3c`) | PR #14 merged into `updateh`; all 106 tracked file blobs match the reviewed PR head `eac5aff`. The temporary branch was deleted and no pull requests remained open at the audit. At that time, `updateh` was frozen for final verification; this was source-tree verification, not a new full-suite pass. |
| Hosted Test release (7 December 2026, `232941a`) | [Run 47794282926](https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/runs/47794282926) completed successfully: Node tests, unsigned normal/debug packaging and artifact upload. This covers the Liquid Glass and legacy-recovery changes before the Light-default PR; it is not a hosted test of the final frozen commit or live AMO signing. |
| Final-development Light default (7 December 2026) | Three targeted mocked-DOM appearance tests passed: fresh Light default and saved-look preservation/reset, transparency and blur across all looks, and conditional dimension/icon updates. Pure settings sanitization confirmed Light as the default and all three saved looks as valid. Full Node suite, packaging and device verification remain pending. |
| Hosted Test release (7 December 2026, `e2d7194`) | Two successful runs, [47785786700](https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/runs/47785786700) and [47785728102](https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/runs/47785728102), completed tests, packaging and artifact upload. The preceding [47781770064](https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/runs/47781770064) also passed at `28f5a69`. These predate Liquid Glass and the legacy recovery changes; no full-suite result for the latest revision is claimed. |
| Documentation audit (`39c985d`, 7 December 2026) | Checked 233 relative Markdown links against the repository tree; no broken paths or checked heading anchors found. Earlier audit counts below are historical. |
| Liquid Glass (`156635c`, 7 December 2026) | Targeted mocked-DOM rendering regression passed for all three looks at 0%, 50% and 85% transparency, with and without backdrop-filter; all 39 catalogs retain 41 keys and the Liquid Glass name. Injected scripts total 45,134 bytes against the 46,000-byte limit. Full Node suite, package rebuild and real-browser visual verification remain pending for this revision. |
| Historical AMO freeze | The 0.1.2 source was restored by `d976d52`; the public release and AMO listing are now available. The newer testing runtime remains separate. |
| Local regression audit (5 December 2026, `c4823ec`) | 93/93 Node tests passed, 0 failed, 0 skipped; 14/14 Python signing tests passed separately (Python wrapper included in Node count) |
| Local package integrity and reproducibility | Four unsigned variants reproduced byte-for-byte; 44/44 direct tampering checks passed; five-member Test release bundle reproduced |
| Historical documentation and source consistency (`c4823ec`) | 226 local links and anchors checked, zero broken; exact 71-file Git tree audited; all eleven production runtime files matched `main` at that historical revision only |
| Hosted Test release #15 | Passed on the earlier `updateg` commit `1b3cece`; predates native title localization and the new defaults |
| Local `updateg` regression (6 December 2026, `ebbeeb8`) | 100/101 Node tests passed. One existing build-test assertion looks for `[Debug]` directly in the manifest rather than in the native locale catalog. |
| [Hosted Test release #16](https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/runs/47676830281) | 100/101 tests passed at `9101cc3`; the same stale debug-name assertion failed. The regression assertion has been corrected to check both manifests and every packaged native catalog against the normal build. The next hosted run confirmed the fix. |
| [Hosted Test release](https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/runs/47678909085) | 101/101 tests passed, zero failures or skips at `9c34528`; normal and debug builds verified and test bundle uploaded. This is the pre-optimization baseline. |
| `0.1.3-dev` storage synchronization (`2428872`) | Four mocked scenarios passed (startup, cache restoration, overlapping reads and failed reads); updated content and debug syntax checked. All 26 native extension names match the custom catalog. Added a regression test; full Node suite and fresh package/device verification remain pending. |
| Tracked build dependency cleanup | Opt-in local APT ledger and safe preview/apply cleanup implemented; mock regression coverage added. All 4 isolated Node mock-package-manager tests passed, including all-new cleanup, pre-existing tools, unexpected reverse-dependency removal refusal, changed versions and Termux Node LTS preservation. The tested scripts and test file matched the committed Git blob hashes. Bash syntax checks passed. Full hosted suite and real Termux/Linux package-manager execution pending. |
| Cross-layer audit (7 December 2026, `28b1af1`) | 103 tracked files, 20 guides, 255 local links checked without broken links; no hosted run returned for this branch. Subsequent draft-release, signature-file and documentation safeguards need fresh hosted verification. |
| 0.1.2.1 testing renumber | Both manifests and package labels synchronized. Isolated AMO version derivation supports three- and four-part versions, with regression coverage added. No live signing, publication or hosted test run performed. |
| PR #13 review fixes | Punjabi script-aware English fallback regression coverage added; 17 targeted locale cases passed in an isolated JavaScript harness. Injected scripts total 44,952 bytes (46,000-byte budget). Existing manual branch dispatch and repository-level AMO secrets retained by maintainer choice; the environment gate was reverted and the two security findings were resolved as accepted risks. Fresh hosted tests and live signing remain pending. |
| AMO unlisted test workflow | Manual branch-based signing, separate build and signing jobs, exact-commit checkout, verified artifact handoff, isolated test identity and artifact-only output; static workflow regression coverage added. Hosted execution and Mozilla approval not yet verified. |
| Local archive naming and build guide maintenance | Added regression coverage for unsigned, complete signature-file sets and incomplete signature-file sets; signature-file inspection is not cryptographic authentication. Fresh full-suite and package verification pending. |
| `0.1.3-dev` rendering optimization | Added three targeted regression tests for conditional dimension/color writes, language-only and mixed updates, and single-snapshot viewport layout. Fresh automated and browser verification pending. |
| Chromium and Firefox unsigned packages | Latest verified hosted build at `232941a` passed; the subsequent Light-default revision and final freeze documentation require a fresh Test release run |
| Shared source archive and test bundle | Earlier five-member bundle reproduced. New six-file layout (two normal packages, source archive and SHA256SUMS at root; two debug packages in debug/) has regression coverage for filenames, individual digests, tampering and reproducibility; fresh hosted verification pending. |
| Android browser testing | Maintainer reported 10 of 10 tested Android browsers working on 5 December 2026; Opera excluded |
| Native Termux build | Successful maintainer-reported build and Waterfox and Cromite functionality tests on 4 December 2026 |
| Chromium browser end-to-end suite | Earlier development run; latest revision not rerun |
| Mozilla lint and signing | 0.1.1 Release retry: lint and unlisted signing succeeded; subsequent signed-payload verification failed |
| Unified Release workflow | 0.1.1 build job passed; signed payload verification failed and automated publication was skipped; three packages were subsequently published manually |
| 0.1.2-beta publication | [AMO](https://addons.mozilla.org/en-US/firefox/addon/double-tap-to-refresh/) public; [Release #4](https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/runs/47999332843) passed and all seven [release assets](https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/tag/0.1.2-beta) confirmed. Independent signed-payload verification outstanding. |
| Test release checksum manifest | Five filename-specific digests in the test bundle; the retained six-asset Release records digests in the Actions summary. Fresh testing-branch hosted verification pending. |
| Local debug modes and original seven-payload Release | Implemented with regression checks for package isolation and reproducibility; full hosted and device verification pending |
| Browser-language localization (initially 0.1.3 development, now 0.1.2.1 testing) | All 39 draft catalogs contain 41 messages each; localized settings heading/tab title and native extension names added, with regression checks for catalog consistency; manual language override added; completeness and placeholder checks added. Source layout verified at `a195e7b`: live preview, Language, Appearance, Behavior; the layout regression expectation is updated to match. Native-speaker review, real-browser RTL/layout checks and fresh hosted regression pending |
| Split release workflows | Implemented on development branch; fresh hosted verification pending |
| Published 0.1.2-beta | All seven assets available; no new tag or signing submission is required. |
| Firefox Nightly Android screenshots (6 December 2026) | 0.1.2 floating refresh button on Wikipedia, extension menu, appearance, behavior and license notice visible in five original captures; visual evidence only |

[Hosted Test release #15](https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/runs/47675002118) passed on `updateg` at `1b3cece`. It covers the Language menu order, but not the later localized browser names or the changed defaults. [Test release #12](https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/runs/47461911900) passed at `f2a4a33` on `main`; it did not sign or publish packages. The historical release-tag reference was not present on 7 December.

[Hosted CI run #10](https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/runs/47215362580) tested commit `9732391` on `updated` on 4 December 2026 (IST; 3 December UTC). The 85 tests include the Python signing-test wrapper; do not count its tests again as independent coverage. Both unsigned packages built and the test-release bundle was uploaded. This run predates the documentation reorganization at `616ab0a`; it is retained as historical evidence. [Run #9](https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/runs/47205591651) remains recorded in the changelog as an earlier successful run.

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

The release tag points to `7a6e7ae`, the `main` commit at publication. All three uploaded assets and their GitHub-recorded SHA-256 digests were confirmed; independent payload verification of the signed XPI is still outstanding. The GitHub pre-release flag was not set at the earlier inspection; on 7 December 2026 the published `0.1.1-beta` release was marked as a pre-release. This manual publication does not establish successful automated signing verification or publication of 0.1.2.

For 0.1.2-beta, I added regression checks for formatting-only manifest differences, semantic changes, malformed/duplicate keys, matching AMO channels and incompatible legacy tag helpers. The earlier signing workflow defaulted to listed submission and recovery; on 8 December the Release workflow was changed to six-asset unsigned/source publication only, with no channel input. Release #4 used tests from the tagged snapshot, not the later main-branch regression checks. The separate Push Mozilla AMO workflow retains listed submission and recovery for compatible future releases. [PR #8](https://github.com/Sumon-Kayal/double-tap-to-refresh/pull/8) records the implementation and reported targeted test results. Test release #12 verified the tagged unsigned build. The later [Release #3](https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/runs/47462442083) passed build, tests and lint but timed out waiting for Mozilla approval, so signed-payload verification and automated asset publication did not complete. That historical run did not publish assets; Release #4 later completed unsigned/source publication and all seven assets are now present.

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

Use the optional debug package from Test release or the GitHub Release to diagnose installation and behavior differences across Android browsers. The debug settings page provides a local event log and JSON export. Record browser and engine version, extension version, installation method, failed check and reproduction steps; review the export before sharing. For local testing use `bash scripts/build.sh firefox --debug` or `bash scripts/build.sh chromium --debug`; use `--with-debug` to compare the selected browser's normal and diagnostic variants. See [debug instructions](../debug/README.md). This is not a claim of new device-test results.

#### Manual regression checklist

Use this checklist when repeating the Android browser tests on a new build. I'll record individual results
here once I've confirmed them on a device:

- [ ] Install and enable the appropriate extension package.
- [ ] Confirm the floating ball appears on normal HTTP(S) pages.
- [ ] Verify that a single tap does not reload and a double-tap reloads once.
- [ ] Verify hold-and-drag and saved position after reload and rotation.
- [ ] Verify that Language appears immediately after the preview and before Appearance; switch between Follow browser, a manual language and an RTL language, verify the heading and tab title update, reopen settings and check that the choice persists and existing controls remain usable. Test the browser-managed name with supported and unsupported browser UI locales separately; check the debug suffix.
- [ ] Verify transparency, size, double-tap timing and Dark/Light/Liquid Glass appearance settings. Check Liquid Glass at 0%, 50% and 85% over light, dark and detailed pages; verify the clear center, edge reflections, legible arrow and fallback without backdrop-filter.
- [ ] Verify the interactive settings preview. In Firefox-target builds, confirm no vibration setting is visible or keyboard-focusable, and dragging and refresh work without vibration even on forks exposing the API. On Chromium with an available API and compatible device, verify optional vibration and its switch; hardware and system settings may still prevent pulses. Without the Chromium API, verify the switch is off and disabled and the localized explanation appears.
- [ ] Verify edge docking, auto-hide and waking the ball.
- [ ] Confirm the fresh-install defaults (Light, 32 px, 85% background transparency, 350 ms, stored vibration preference on (no Firefox control; Chromium switch off/disabled when unavailable), docking off; Follow browser). Verify an update preserves saved preferences, then use Restore defaults and confirm the six ball settings reset without resetting position or language.
- [ ] Confirm the browser menu shows the localized name (English: `Double Tap to Refresh`) without a settings suffix and opens the options page.
- [ ] Expand the short license notice and open the complete bundled GPLv3 license offline.

These checks complement the automated tests; they do not imply coverage of every Android version or browser fork.
