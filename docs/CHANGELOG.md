# Changelog — Double Tap to Refresh

Release history, development decisions and verification notes for Double Tap to Refresh. The first beta was `0.1.0-beta`; the current development source manifests identify `0.1.2.1` (Chromium label `0.1.2.1-testing`).

I release this project under **GPL-3.0-only**.

---

## [Unreleased]

- **14 December 2026 (IST):** Documented published 0.1.2 and development 0.1.2.1 defaults side by side, verified against both revisions' shared settings, options logic and manifests. Clarified vibration capability, language selection, saved settings and reset behavior. Documentation only; no code, version or published release changes.

- **14 December 2026 (IST):** Synchronized AMO reviewer links with the integrated default branch, added a regression check for persistent reviewer guide URLs, and aligned contribution guidance with explicitly authorized documentation-only work. No runtime, version, permissions, signing configuration, tag or published release changes.

- **14 December 2026 (IST):** Reorganized the project README and synchronized current-source documentation after PRs #15 and #17 integrated 0.1.2.1 testing into `main`. Replaced obsolete `updateh` checkout instructions, corrected signing environment and workflow descriptions, documented explicit-script locale fallback and refreshed source-size claims. Preserved the historical 0.1.2 release and test records. No code, manifest, workflow, tag or release changes; full current-source regression remains outstanding.

- **14 December 2026 (IST):** Reorganized the README around installation, features, compatibility and usage, using the existing documentation directory. Rebased the documentation work onto the 0.1.2.1 testing snapshot and recorded the maintainer-reported Mozilla automated approval notification for published Firefox 0.1.2 (tentative; subject to subsequent human review). No runtime, manifest or workflow changes.

- **14 December 2026 (IST):** Tightened the workflow regression assertion to require each Mozilla credential to map to the corresponding environment secret exactly once. Recorded the maintainer's reported `amo-signing` setup and explicitly accepted unrestricted-branch residual risk. No runtime, workflow, manifest or release changes.

- **14 December 2026 (IST):** Addressed PR #15 review findings: script-aware locale fallback, protected-environment signing requirements, recovery of missing listed source attachments, upstream detached checkout and new-format test-bundle instructions. The existing publication record and six-asset Release step were already corrected. Environment configuration, full regression and live AMO verification remain separate; no release or submission performed.

- **8 December 2026 (IST) — Documentation synchronization:** Matched the public release record and installation guidance from frozen `main` in PR #15, retaining the 0.1.2.1 testing features and the new 25-question FAQ. No runtime, workflow, manifest, tag or release changes; current automated and device checks remain outstanding.
- **8 December 2026 (IST):** Simplified the manual Release workflow to build, lint, verify and upload six unsigned/source assets to an existing tagged release. Removed the listed/unlisted input, automated signing job and its handoff artifacts. The Mozilla-signed XPI is uploaded manually and preserved on workflow reruns; independent payload verification remains separate. Updated workflow regression checks and documentation; no production runtime, manifest or signing-helper changes. The subsequent Release #4 completed successfully with tests from the tagged snapshot; the later main-branch test changes were not exercised by that run.
- **8 December 2026 (IST) — Public AMO listing:** My [Double Tap to Refresh listing](https://addons.mozilla.org/en-US/firefox/addon/double-tap-to-refresh/) is now publicly available for direct Firefox installation. The [0.1.2-beta GitHub release](https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/tag/0.1.2-beta) is published, with the tag at `ebe06be` and the manually uploaded [`double_tap_to_refresh-0.1.2.xpi`](https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/download/0.1.2-beta/double_tap_to_refresh-0.1.2.xpi). [Release #4](https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/runs/47999332843) subsequently completed both jobs successfully and published the remaining six assets. All seven release assets are confirmed present; the source archives have identical GitHub-recorded SHA-256 digests. Independent signed-payload verification remains separate.

- **8 December 2026 (IST):** Reconciled PR #15 with the published 0.1.2-beta baseline; retained the exact six-asset Release workflow from `updateh-1` and its Firefox lint step. Test release retains its own checksum manifest; the separate signing workflows remain available. All seven existing release assets remain untouched. Updated regression expectations and documentation; final testing of the 0.1.2.1 integration remains pending.

- **7 December 2026 (IST) — Firefox-only vibration removal:** Removed active vibration and its settings control from all Firefox-target variants, including debug and isolated AMO test variants and forks that expose the API. Chromium retains vibration and capability checks. Target detection uses the installed manifest; shared source and stored preference remain compatible with existing package verification. Six targeted mocked-DOM regressions passed; debug hook counts and instrumented syntax verified. Updated documentation and future AMO metadata. No manifest, permission, version, workflow or release changes. `main` remains untouched; re-freeze `updateh` after this authorized correction. Full hosted and actual-device verification pending.

- **7 December 2026 (IST) — authorized freeze correction:** Confirmed Mozilla removed `navigator.vibrate()` in Firefox 129 and provides no vibration manifest permission. Show the Vibration switch unchecked and disabled when the API is unavailable, while retaining the stored preference and Chromium support. Corrected README, guides, test expectations and future Firefox AMO metadata. Four targeted mocked-DOM regressions passed; all options debug hooks matched and instrumented JavaScript parsed. Full hosted and device verification remain pending. No manifest, workflow, version or permission changes; no new release/submission. Re-freeze `updateh` after this correction; `main` remains untouched.

- **7 December 2026 (IST) — 0.1.2.1 development freeze:** PR #14 merged into `updateh` as `3369e3c`; verified all 106 tracked file blobs match the reviewed PR head. The temporary final-development branch was removed. Synchronized the freeze policy, checkout guidance and test records. Hosted Test release run 47794282926 passed at the preceding commit `232941a`; the final Light-default snapshot still needs full hosted and device verification. Freeze `updateh` for testing, with no further changes without explicit maintainer approval; at that time, keep `main` separately frozen for the then-pending 0.1.2 AMO submission (published on 8 December). Documentation-only final synchronization; no runtime, manifest, workflow, tag, release or AMO submission changes.

- **7 December 2026 (IST) — 0.1.2.1 final development:** Changed only the default appearance from Liquid Glass to Light. Kept 32 px, 85% background transparency, 350 ms, vibration on and docking off, as well as all saved look choices, position, language and the optional Liquid Glass renderer. Synchronized the guides, AMO metadata and default-setting regressions. Three targeted mocked-DOM appearance tests and the settings sanitization check passed; full hosted regression and device verification remain pending. Final-development review targets `updateh`; the 0.1.2 `main` tree remains frozen. No version bump, tag, release or submission.

- **7 December 2026 (IST):** Corrected AMO metadata for Liquid Glass, clarified theme-specific arrow contrast and temporary docking/reduced-motion opacity, and recorded the three successful pre-Liquid-Glass hosted Test release runs as historical evidence. Added a narrowly scoped listed recovery-only exception for the frozen 0.1.2 verifier and manifest while retaining matching recovery/integrity checks and using the current workflow's verifier for final signature-file classification. Other incompatible tags remain blocked. No tag, release or AMO submission created; `main` remains frozen. Added workflow regression coverage; fresh hosted verification pending.

- **7 December 2026 (IST):** Synchronized the development documentation with `updateh` after PR #13 integration, replacing obsolete `updateg` checkout and archive examples and clarifying the split manual workflows, Liquid Glass rendering and current targeted verification. The frozen `main` source tree was restored by `d976d52` and was unchanged at that point pending AMO approval (received by 8 December). Documentation-only update; no runtime, manifests, workflows, release assets or AMO submission changes.

- **7 December 2026 (IST):** Replaced the Glass appearance with Liquid Glass on the development branch: a lighter neutral tint, directional edge highlights, stronger arrow halo and gentler slider-dependent blur and saturation. The stored `glass` key, transparency range, defaults, manifests and other looks are unchanged. The theme name is consistent across all 39 locale catalogs; documentation and regression coverage updated. Device rendering and full regression verification remain pending.

- **7 December 2026 (IST):** Fixed Glass background transparency to match the slider across all three looks and reduced backdrop blur as transparency increases. The arrow remains fully visible when not tucked; browsers without backdrop-filter support retain the tint fallback. Added regression coverage for all looks and both blur-support paths. Defaults, manifests and release workflows are unchanged. Real-browser verification remains pending.

- **7 December 2026 (IST):** Added downloadable `SHA256SUMS` to Release with one SHA-256 entry per unsigned/source payload (six entries). Both source archives intentionally remain byte-identical. The publication job independently recomputes and compares the complete manifest before uploading the seven assets; the signed Firefox XPI remains separate and is not covered by this manifest. Updated release documentation and regression coverage for corrupted payloads and missing, duplicate or unexpected entries. Fresh hosted verification pending.

- **7 December 2026 (IST):** Updated the Test release bundle: all four packages explicitly end in `-unsigned.zip` or `-unsigned.xpi`. The two normal packages, `source.tar.gz` and `SHA256SUMS` stay at the root; the two debug packages are in `debug/`. Generate and verify five individual SHA-256 entries using final archive-relative paths; report the outer archive digest separately. Added regression checks for exact archive membership, individual tampering, reproducible builds and documentation consistency. Local build filenames, production Release assets and AMO workflows are unchanged. Hosted verification pending.

- **7 December 2026 (IST):** Renumbered the previously planned 0.1.3 development build to `0.1.2.1` testing while the separate 0.1.2 public AMO submission was still pending (published on 8 December). Both manifests, the Chromium display label, AMO metadata, package examples and PR #13 build guides now match. The isolated AMO test workflow accepts three- or four-part manifest versions and uses the first three components plus the run number, with matching build/sign derivations and regression coverage. All workflows remain manual with maintainer-selected branches and timing, and the existing repository secrets are unchanged. No release tag, package publication or AMO submission was performed. Fresh hosted verification is pending.

- **7 December 2026 (IST):** Addressed the PR #13 Punjabi locale finding: unsupported Punjabi scripts fall back to English rather than Gurmukhi. Added regression coverage. After reviewing the AMO credential findings, I retained the existing repository secrets and unrestricted manual branch selection by maintainer choice; the proposed environment gate was reverted. The credential exposure risk on untrusted branches remains documented. Targeted locale checks passed; fresh hosted tests and live signing remain pending.

- **7 December 2026 (IST):** The `updateh` integration branch removed the obsolete Slint experiment workflow and registered fail-closed manual dispatch placeholders for AMO unlisted test and Push Mozilla AMO (`1a93955`). When reconciling the branches, I retained the full development workflows and their regression checks; the placeholders are superseded where the full implementations are present. No runtime or manifest changes were needed for this reconciliation.

- **7 December 2026 (IST):** Added opt-in APT build dependency tracking for Termux and Debian-based systems, with an installed-package snapshot, actual new-package ledger and explicit preview/apply cleanup. Ordinary and CI builds remain unchanged; no autoremove or purge. Mocked regression coverage added; real package-manager execution remains unverified.

- **7 December 2026 (IST):** Hardened release workflows to reject drafts at build and publication, require recognized signature files before publishing signed Firefox, and reject incompatible tagged verification helpers. Clarified signed test installation, specification, workflow summaries and credential prompts. Added static regression checks; full hosted testing and live signing remain pending.

- **7 December 2026 (IST):** Added the manual AMO unlisted test workflow for Firefox. It derives a separate test identity and run-specific version without modifying the production source, checks and lints the package, signs or resumes an unlisted Mozilla submission, and retains the signed XPI as an Actions artifact for three days. No release tag or GitHub Release upload is required. Updated workflow regression coverage and documentation; live signing is unverified.

- **7 December 2026 (IST):** On `0.1.3-dev`, fixed startup and back/forward-cache storage races by preserving newer per-key changes and ignoring superseded reads (`2428872`). Added a regression test, synchronized debug hooks and reduced injected JavaScript to 44,751 bytes. Four mocked scenarios passed; the full suite and browser/package verification remain pending. Verified all 26 native extension names against the custom catalog. Corrected local archive naming, added a signature-file classification regression test, and clarified platform build, checkout and export instructions; fresh package verification remains pending.

- **6 December 2026 (IST):** On `0.1.3-dev`, optimized shared rendering without changing gestures, defaults or appearance: skip unchanged size and look writes, avoid geometry and paint on fixed-ball language-only updates (retain contained preview layout), and reuse viewport bounds within one layout. Added three targeted regression tests. The [hosted pre-optimization baseline](https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/runs/47678909085) passed 101/101 tests at `9c34528`; the new revision requires fresh verification. No measured CPU or battery improvement is claimed.

- **6 December 2026 (IST):** Corrected the stale debug-name assertion identified by the failed [hosted Test release](https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/runs/47676830281) (100/101 tests passed at `9101cc3`). The test now checks the localized manifest references and verifies each debug catalog contains the original name plus `[Debug]`, while normal packages preserve the original catalog. No runtime, build-script or workflow changes. Fresh CI verification pending.

- **6 December 2026 (IST):** Changed the default ball configuration to Glass, 32 px and 85% background transparency. Kept the 350 ms double-tap timing, vibration enabled, docking disabled and default position unchanged. Existing saved settings are preserved; fresh installations and Restore defaults use the new configuration. Updated documentation and regression expectations. A later local run at `ebbeeb8` passed 100 of 101 Node tests; see [testing status](TESTING.md#testing-status) for the existing debug-name assertion failure. Fresh hosted and device verification remain pending for this revision.

- **6 December 2026 (IST):** Added localized settings headings and tab titles for all 39 locale catalogs (41 message keys each). Added 26 native WebExtensions locale directories for browser-managed extension and action names, with English fallback and unchanged IDs and permissions. The manual language preference applies inside the extension; browser-managed names follow browser UI locale. Debug packages retain the `[Debug]` name suffix. Native-speaker review and browser/package verification remain pending.

- **6 December 2026 (IST):** Moved the Language menu directly below the live preview and timing hint, before Appearance (`a195e7b`). The existing Appearance and Behavior controls are unchanged. Source order was verified; [hosted Test release #15](https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/runs/47675002118) subsequently passed at `1b3cece`, before the name localization and new defaults. Real-browser rendering remains unverified for the development build.

- Added a Language menu, initially after the Behavior section, preserving the original preview and Appearance layout with Follow browser selected by default, all 39 locale entries in their native names, persistent local override, live settings and ball-label updates, and RTL switching. All catalogs now contain 40 message keys. The separate language preference is retained when resetting the six ball settings.

- Bumped the development manifests to 0.1.3 (Chromium label 0.1.3-beta). Added automatic browser UI language selection, bundled translations with English fallback, RTL settings layout and localized floating-button labels. Added 39 locale catalogs covering 38 languages including the 22 scheduled Indian languages; all 39 catalogs now have complete draft message-key coverage, including Bodo, Kashmiri, Manipuri and Santali. Translation accuracy is not established by key coverage. Native-speaker review and real-browser verification remain pending. The submitted 0.1.2 package and its release history are unchanged.

- Split Release into six unsigned/source assets published independently of Mozilla, and Push Mozilla AMO for submission/recovery and signed-XPI-only publication. No runtime or submitted 0.1.2 package changes in this workflow refactor. Hosted verification pending.

- **6 December 2026 — historical AMO status:** The 0.1.2 submission was awaiting review then. On 8 December the [public listing](https://addons.mozilla.org/en-US/firefox/addon/double-tap-to-refresh/) and [seven-asset GitHub release](https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/tag/0.1.2-beta) became available; [Release #4](https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/runs/47999332843) passed. Independent signed-payload verification remains separate.

- Reconcile the release and development guides with the unprefixed `0.1.2-beta` tag convention and non-draft release requirement; clarify local archive tooling, privacy, preview position persistence, accessibility verification and license-header scope. No runtime, manifest or workflow changes.

### [0.1.2-beta] — official Firefox listing preparation (2026-12-05)

- I bumped both browser manifests to numeric version `0.1.2` (Chromium display label `0.1.2-beta`) for the first planned public listing on Mozilla Add-ons (AMO). The existing Gecko ID, permissions and runtime source are unchanged.
- Mozilla signed the previous unlisted `0.1.1` submission successfully on 4 December, but GitHub Actions run [47394386778](https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/runs/47394386778) rejected the signed XPI because `manifest.json` differed byte-for-byte. The exact signed manifest difference has not been independently inspected.
- Package verification and signing recovery now accept only equivalent JSON serialization differences in Firefox manifests; semantic changes, malformed or duplicate JSON keys and other payload changes are rejected. Unsigned package verification remains byte-for-byte.
- The earlier Release workflow defaulted to automatic listed AMO submission using `amo-metadata.json` (listing details, GPLv3 license, version and reviewer notes) and the tagged Firefox source archive. It resumes matching existing submissions and retrieves the signed XPI after approval; unlisted signing remains an explicit choice. Test release remains optional for unsigned development builds.
- Addressed CodeRabbit PR #8: reject release tags with signing recovery or integrity helpers that differ from the selected workflow revision, preventing legacy unlisted recovery from bypassing the selected channel. Hardened the submission guard assertion and added Git-backed regression cases for incompatible and compatible tags.
- Added four Iceraven Android screenshots and a gallery linked from the README and usage guide. The appearance image is a 0.1.1 capture with the displayed version label updated to 0.1.2 for documentation only; this is not a new device test or AMO approval.
- On 6 December 2026 (IST), I replaced the older gallery with four original Firefox Nightly Android captures of 0.1.2, covering the extension menu, appearance, behavior and GPLv3 notice, and updated the related documentation. The gallery links directly to the original device-generated JPEG filenames. This is visual documentation, not a complete regression test or AMO approval.
- Later on 6 December 2026, I replaced those four captures with five original Firefox Nightly Android JPEGs (17:54–18:13 IST), ordered by capture timestamp. The first shows the floating refresh button on the normal Wikipedia homepage, followed by the extension menu, appearance, behavior and GPLv3 notice. I synchronized the gallery and related documentation without changing the extension or release tag.
- Synchronized the installation, build, development, specification, support, testing and release guides with the initial five-asset Release pipeline (subsequently extended to seven assets below), automatic listed submission, compatible-tag safeguards and screenshot provenance. Recorded the earlier successful signing step separately from its failed verification and skipped publication.
- Added separate unsigned Chromium and Firefox debug builds to Test release, with a bounded local diagnostic log, settings export controls, distinct Firefox ID and regression coverage. Production runtime and manifests remain unchanged; the Release workflow was subsequently extended as described below.
- Added local `build.sh` modes `--debug` and `--with-debug`, accepting Chromium, Firefox or both. Preserved the default normal build and isolated debug packages in `dist/debug/`; both modes use the original source epoch. Synchronized the build guide, all four platform guides and CLI regression tests.
- Extended the unified Release workflow to seven assets by adding unsigned Chromium and Firefox diagnostic packages from the tagged source and shared build epoch. The normal Firefox signing path and five existing assets are preserved. Updated build/install/release guides and regression checks for the seven-file handoff, publication and local reproduction.
- Synchronized debug installation instructions for Windows/WSL, Linux and macOS with the actual diagnostic output directories, clarified combined-mode rebuilding and made public listing confirmation conditional on listed distribution. Extended documentation regression coverage to the debug and screenshot guides.
- Recorded the manual [0.1.1-beta publication](https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/tag/0.1.1-beta): the Mozilla-signed unlisted XPI was downloaded from Developer Hub after automated payload verification failed, then uploaded alongside the two local unsigned builds from `main`. This is separate from the planned 0.1.2 release.
- On 5 December 2026 (IST), I reported full functionality in ten Android browsers using their latest installed versions: Waterfox, Cromite, Fennec F-Droid, Iceraven, Vivaldi, Titanium, Firefox, Edge Canary, Lemur Browser and Firefox Nightly. Opera was excluded. Exact versions and package-specific/debug regression results remain unrecorded; see [Android browser testing](TESTING.md#android-browser-testing).
- Recorded the local regression audit of `e249bec`: 93/93 Node tests (including the Python wrapper), 14/14 Python signing tests separately, both workflow YAML files parsed, all four unsigned packages and the Test release bundle reproducible. Production runtime files matched `main`. See [local regression audit](TESTING.md#local-regression-audit-5-december-2026) for scope and remaining checks; the optional browser end-to-end suite was not rerun.
- Recorded the final local pre-merge audit of [commit c4823ec](https://github.com/Sumon-Kayal/double-tap-to-refresh/commit/c4823ec92b12a7c0ec93c40cbbdd9045abeb5a5b): exact 71-file tree, 93/93 Node tests (zero failures/skips), 14/14 Python signing tests separately (already represented by the Node wrapper), 44/44 direct tampering checks, 226 local documentation links/anchors with zero broken, both workflow build stages executed locally, four unsigned packages and the five-member test bundle reproduced, identical Release source archives, and all eleven production runtime files unchanged from `main`. No new code fixes were identified. See [final pre-merge audit](TESTING.md#final-pre-merge-audit-of-c4823ec-5-december-2026).
- At the time of the pre-merge audit, the optional Chromium browser suite, physical debug-package testing, fresh hosted Test release, live signed-XPI verification, seven-asset publication and public AMO listing approval were pending. The listing and seven-asset release became public on 8 December and Release #4 completed successfully. The remaining device and independent signed-package checks have not been recorded as completed.

### Tracked source epoch fallback (2026-12-04)

- Addressed CodeRabbit's new PR #7 finding on `aa0efb9`: the tracked root `source-date-epoch` file is now read by the shared build helper when there is no explicit override, repository-root Git commit time or archived `.source-date-epoch`. The existing fixed emergency fallback remains available; malformed tracked timestamps fail with an explanatory error.
- Both local browser builds, archive tooling and hosted workflows use the shared helper; existing explicit and recorded package epochs retain precedence. Source archives retain the tracked fallback and separately record the actual build epoch.
- Added regression coverage for timestamp precedence, both browser build records, malformed fallback metadata and the missing-file fallback; synchronized build, release and development guides.
- Extension runtime, manifests and workflow definitions are unchanged. Fresh hosted regression and live signing remain pending.

### Archived test-bundle rebuild isolation (2026-12-04)

- Addressed the new CodeRabbit finding in PR #7 on `394410f`: the test-release bundle fixture now removes the inherited `SOURCE_DATE_EPOCH` from the archived-source rebuild environment so both packages use the saved archive epoch. Explicit fixture epochs and package hash assertions are preserved.
- No runtime, manifest, production script or workflow changes. Fresh hosted regression remains pending.

### Outstanding review fixes (2026-12-04)

- Rechecked all twelve unresolved inline review threads against the current integration branch. Seven earlier findings were already addressed in the code and documentation; five still required changes.
- Updated the build regression expectations to exclude the three junk filename patterns removed by the build, while keeping the actual output listing unfiltered. Added root and nested junk fixtures and assertions that neither browser package contains them.
- Isolated the archived-source reproducibility test from an inherited `SOURCE_DATE_EPOCH` for the build, archive and rebuild child processes. Production epoch precedence is unchanged.
- Clarified independent Firefox signing from source and downloaded unsigned XPIs, including where to edit the Gecko ID; added the pinned `web-ext` installation prerequisite and Nightly signature-enforcement instructions with a profile-wide security warning.
- These changes address the remaining two test findings from PR #2 and three documentation findings from PR #7. Runtime source, manifests, production scripts and workflows remain unchanged. After pushing the fixes in `3baa030`, I formally resolved all twelve remaining threads and rechecked PRs #1–#7: 64 of 64 inline threads resolved, none open at that snapshot. This is review-thread closure, not a new approval or a passing hosted run. Fresh hosted regression, browser testing and live signing remain pending.

### Repository history audit (2026-12-04)

- I reconciled the changelog with the repository history from the initial commit through `4bef864`, all seven pull requests (including the development commits retained in squash-merged PRs), review conversations and all ten hosted Test release runs. See [repository and review history](#repository-and-review-history) and [hosted CI history](#hosted-ci-history) below.
- GitHub recorded 29 commits reachable from the audited `updated` head, 64 commit entries across the seven PRs (overlapping with the branch history), 70 PR conversation comments, 41 submitted reviews and 64 inline review threads (52 resolved, 12 unresolved). These counts describe the audit snapshot, not a claim of complete remediation.
- At that audit, three CodeRabbit installation-guide findings in PR #7 were still open: editing the add-on ID in an extracted XPI, installing `web-ext` before standalone signing, and documenting Nightly signature enforcement. See the review history below. This audit updates the changelog only; no review threads were closed and no tests or runtime files were changed.
- The GitHub Releases API returned no release objects at the audit snapshot. Beta labels describe development and packaging milestones, not proof of public GitHub or store publication.

### Workflow tooling update (2026-12-04)

- Updated `actions/setup-node` from v7.1.0 to [v7.2.0](https://github.com/actions/setup-node/releases/tag/v7.2.0) in both manual workflows, using the verified full commit SHA.
- Updated `web-ext` from 10.8.0 to [10.9.0](https://github.com/mozilla/web-ext/releases/tag/10.9.0) in both Release jobs that install it; this release adds Firefox 161 schema support to the linter.
- Kept Node.js 22, the remaining action pins, artifact retention, release assets, signing logic, runtime source and manifests unchanged.
- Updated the build and release documentation. Hosted verification of these tool updates is pending.

### Final two-workflow consolidation (2026-12-04)

- Removed the standalone Chromium and Firefox workflow files; retained Test release for unsigned verification and Release for tagged publishing of both browser variants.
- Synchronized the README badges, documentation, platform guides and regression tests with the two-workflow layout. Preserved historical changelog entries, local archive tooling, runtime source and manifests.
- The five published asset names and existing signing safeguards remain unchanged. No CRX build or Google signing key is required.
- Full hosted regression and live release signing/publishing verification remain pending for this revision.

### Unified release automation (2026-12-04)

- Added a manual Release workflow (`release.yml`) for an existing GitHub Release, with branch selection and a required tag reachable from the chosen branch.
- Runs the shared tests and builds once, verifies both unsigned packages, signs Firefox in an isolated job and publishes five assets together after checking the tag has not moved.
- Publishes an unsigned Chromium ZIP, signed and unsigned Firefox XPIs, and two identical full-source archives with the original build epoch. No unsigned CRX is claimed; a valid CRX requires signing.
- Retained the three independent workflows and synchronized release documentation and workflow regression assertions. No runtime source, manifest version or permission changes.
- The unified workflow has not yet been exercised end to end on GitHub or with live Mozilla signing credentials.

### Native Termux build and Waterfox and Cromite verification (2026-12-04)

- I successfully built the 0.1.1-beta development snapshot locally in Termux on Android using the `updated` branch, without a PC or GitHub Actions.
- Installed the resulting unsigned Firefox XPI in Waterfox and tested the unpacked Chromium build in Cromite for Android; the extension worked in both browsers.
- Updated the [Termux guide](building/termux.md) and [testing record](TESTING.md#native-termux-build-and-waterfox-and-cromite-tests) to reflect this first reported native Android build and successful functionality tests for both browser variants.
- Exact source commit, package hashes, browser versions for this run, individual regression cases and automated test output were not recorded. No new hosted CI or Mozilla signing success is claimed.

### Duplicate ignore-file cleanup (2026-12-04)

- Removed the redundant root `gitignore` file in [commit d21e54d](https://github.com/Sumon-Kayal/double-tap-to-refresh/commit/d21e54dc2a34ffba6d2dd9ce189ccfa886e35625). The canonical `.gitignore` remains unchanged.
- The duplicate entered the PR #6 history in upload commit `c0be17c`; Git does not establish why the leading dot was lost. No runtime, manifest or build behavior changed.

### Documentation synchronization after reorganization (2026-12-04)

- Reviewed the reorganized documentation against the manifests, shared settings constants, build scripts, workflows and PR #7 history.
- Corrected stale guide references, expanded the documented repository layout and synchronized the release checklist with the dedicated installation, testing and development guides.
- Updated documentation regression checks to validate the new layout, documentation index, platform guides and package examples; no extension runtime or manifest changes.
- Recorded the later successful hosted Test release #10 separately from the earlier run #9. No new CI success is claimed for this documentation update.

### Documentation reorganization (2026-12-04)

- In [commit 616ab0a](https://github.com/Sumon-Kayal/double-tap-to-refresh/commit/616ab0a29bb132be012222081f24232b9e11c36b), I simplified the root README by about 81%, retaining the project branding, download links, compatibility, core features and documentation navigation.
- Split the detailed README into installation, usage and settings, development, releases, testing, support and license-notice guides, with a dedicated documentation index.
- Moved the build guide, specification, changelog, contribution guide and privacy policy into `docs/`, preserving the existing four platform-specific build guides. Updated relative links, heading anchors, documentation and license regression checks, and build/workflow comments.
- Kept the full GPLv3 license at the root and the GitHub templates in their designated directories. The runtime source, manifests and functional build/workflow behavior were unchanged.
- Static link validation covered 155 internal Markdown links and anchors. The full suite was not run on this restructuring commit.

### Hosted Test Release verification after review fixes (2026-12-04)

- [Test release #10](https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/runs/47215362580) completed successfully on `updated` at commit `9732391` (3 December UTC, 4 December IST), after the Firefox XPI and contribution-branch review fixes.
- GitHub Actions runner 2.338.2; all 85 Node tests passed, with zero failures or skips, including the Python signing-test wrapper.
- Chromium ZIP (47,565 bytes) and unsigned Firefox XPI (47,639 bytes) built successfully. The test-release workflow completed its package verification and bundle upload steps.
- Uploaded artifact: `test-release-bundle.tar.gz` (224,448 bytes as reported by GitHub); artifact SHA-256: `01706cf9c1ef029e3c37781b2c5d489e17a645c2927c3a46d1f86895aec93b96`.
- This run verified the pre-reorganization commit, not the subsequent documentation changes or the separate release/signing workflows.

### Documentation review and branch workflow (2026-12-04)

- Addressed both actionable CodeRabbit findings in [PR #7](https://github.com/Sumon-Kayal/double-tap-to-refresh/pull/7): clarified downloaded Firefox XPI extraction for temporary testing and aligned contribution branch bases with their PR targets.
- Documented the sequential integration branches (`update`, `updatea` through `updatez`, `updateaa` onward), arbitrary sub-branch names and integration PRs targeting `main`.
- Kept default local builds on `main`, made development branch selection reusable, and switched permanent CI badges to `main`. Historical verification records retain their actual branch names.
- Fixed the reported Markdown heading and checklist formatting. No runtime, manifest, workflow or license changes.

### User and contributor documentation (2026-12-04)

- Streamlined the README, moved download links near the top, clarified browser-specific installation and added instructions for retrieving unsigned test artifacts.
- Added [CONTRIBUTING.md](CONTRIBUTING.md) and [PRIVACY.md](PRIVACY.md), plus bug report, feature request and pull request templates. These GitHub templates become active through the normal repository interface after reaching the default branch.
- Synchronized the specification, build guide, platform guides and project layout with the new documentation; clarified the fork-based contribution workflow and privacy reset controls.
- These are documentation and community-template changes only. The previously recorded hosted CI results remain tied to the tested commit; no fresh hosted verification is claimed here.

### Documentation synchronization (2026-12-04)

- I've rewritten author-facing prose in the README, specification, changelog and build guides in my own voice, while keeping technical instructions and historical verification limits intact.
- Replaced the unverified direct Iceraven release link with the upstream releases page; the recorded tested browser version is unchanged.
- Updated the specification to identify appearance customization and optional edge docking as implemented features.
- Clarified main and development branch cloning in the build guides, and added troubleshooting for checksum tools and invalid build epochs.
- No runtime source, manifests, version numbers, tests, license terms or workflow files changed in this documentation update.

### Hosted Test Release verification (2026-12-04)

- [Test release #9](https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/runs/47205591651) completed successfully on `updated` at commit `049c1e7` (3 December UTC, 4 December IST).
- Runner: Ubuntu 26.04.1 LTS, GitHub Actions runner 2.338.2, Node.js 22.23.5. All 85 Node tests passed, with zero failures or skips, including the Python signing-test wrapper and the new command-scoped epoch regression.
- Both unsigned packages built successfully: Chromium ZIP (47,565 bytes) and Firefox XPI (47,639 bytes). Payload verification against committed source passed, including the bundled license.
- The shared-source test-release bundle (218,945 bytes) was uploaded successfully. Artifact SHA-256: `80963eacfedf5d7a29cdf284eb9c5bb3414e7c944604b1fa033aaafc09889753`.
- This run verified the CodeAnt fixes, not the later documentation-only commits. Separate release workflows, live GNU recovery, Mozilla signing and final device testing remain unverified by this run.

### Release review fixes (2026-12-04)

- Preserve the actual per-browser build epoch when archiving, including command-scoped overrides, and pass the Firefox build epoch to the signing job.
- Add regression coverage for independently overridden epochs and skip the license recovery test when both checksum utilities are unavailable.
- Addressed both CodeAnt findings in [PR #7](https://github.com/Sumon-Kayal/double-tap-to-refresh/pull/7) with commit `049c1e7`; see the hosted verification entry above.

### Hosted verification of the final development snapshot (2026-12-04)

- [Test release #8](https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/runs/47202775990) succeeded on `updated` at `0cf5672` (3 December UTC, 4 December IST). The hosted job log records 84 Node tests passed, zero failures and zero skips.
- The unsigned Chromium ZIP (47,565 bytes) and Firefox XPI (47,639 bytes) built and the verified test-release tarball was uploaded (218,126 bytes reported by GitHub, artifact ID 15773052812). This was before the CodeAnt build-epoch and checksum-guard fixes.
- No live Mozilla signing or public release publishing was tested.

### Final development snapshot (2026-12-03)

- Removed the `settings` suffix from the action title in both manifests; the menu entry and toolbar action continue opening the options page.
- Consolidated the short GPL notice, local-only license recovery, and existing verified packaging workflows into one source snapshot.
- Synchronized README, SPEC, BUILDING and platform guides with actual commands, package names, license behavior and unsigned/signed distribution paths.
- I kept my earlier Android test results as historical device tests; I still need to verify the latest license and menu UI on my device.
- Manifest versions remain `0.1.1` (Chromium label `0.1.1-beta`). This is a development snapshot, not a published or Mozilla-signed release.
- Final local verification: 84/84 Node tests passed (including the Python signing-test wrapper); the 11 Python signing tests passed separately. Both unsigned packages built twice with identical SHA-256 hashes, matched the preceding clean-title packages byte-for-byte, and passed payload verification. All workflow YAML files parsed. The test-release packaging and archived-source reproduction checks passed in the Node suite. At this stage, I had not verified live GNU downloading, hosted GitHub Actions, Mozilla signing or final device testing.

### Local build license recovery (2026-12-03)

- Local builds warn and recover a missing license from GNU using `curl` or `wget`, checking SHA-256 before saving `LICENSE.md`.
- Offline, failed or invalid downloads abort before packaging. Existing empty license files still fail; GitHub Actions behavior and workflows remain unchanged.

### License display (2026-12-03)

- Replaced the full inline GPLv3 text with the short copyright and GPL-3.0-only notice, with a link to the full bundled `LICENSE.txt`.
- Removed the lazy license-fetch handler and nested scrolling; kept the full license and all manifest permissions unchanged.
- Builds reject an empty license; the Firefox signing job verifies its downloaded unsigned directory against source before accessing signing credentials. All three workflow summaries report full-license payload verification.
- Added regression coverage for missing or altered packaged licenses, the pre-signing directory check, and empty license rejection.

### Build and release stabilization (2026-12-03)

- Removed redundant CodeRabbit HTML metadata and shortened build-script comments; preserved ShellCheck directives and runtime code.
- Test release now bundles both unsigned packages with one committed `source.tar.gz`, including `.source-date-epoch`.
- All three workflows verify package payloads against committed source before archiving. Signed Firefox packages may contain known Mozilla signature files; verification does not authenticate the signature.
- I tested the exact Android browser versions recorded in the README on my physical device. I have not recorded individual case results.
- Verification: 81 Node test cases passed (including the Python signing-test wrapper); all 11 Python signing cases also passed separately. Both unsigned packages and the test-release bundle were reproduced locally. At this stage, I had not rerun hosted GitHub Actions, Mozilla signing or browser tests.
- No extension version, permissions, runtime files, workflow triggers or signing credentials changed.

### Documentation audit (2026-12-03)

- Reconciled README settings, gestures, docking, privacy, version labels and test status with the merged source.
- Separated historical `0.1.0-beta` development notes from current implementation and verification claims.
- No changes to runtime code, permissions, manifests or build automation.

## [0.1.1-beta] — previous source snapshot (2026-12-03)

<small>Follow-up to `0.1.0-beta`. Both manifests use numeric version `0.1.1`; Chromium displays `0.1.1-beta`. The date records the merged snapshot, not a confirmed public release.</small>

### Selective merge (2026-12-03)

- Kept `updated` (archive commit `a384fe5d6a57538de6d1259ead53e9dd768386b0`) as the baseline. The Sonnet 5 snapshot contains identical file content.
- Imported eight additional UI2 regression tests for tap timing, vibration, docking, settings validation and migration, preference persistence, unsupported vibration, and lazy license loading. Preserved all baseline tests and tightened the packaged-license assertion.
- Corrected the source license filename comment in `options.js` and the README description of Restore defaults.
- Preserved baseline gesture deferral, position startup race protection, control initialization, UI, manifest versions, build and signing automation. No executable production logic changed.
- Verification: 77 JavaScript tests and 11 Python signing tests passed; both browser packages built. I had no fresh browser end-to-end or Android device test results from this environment.

### Imported UI features

#### The ball

- **Armed ring.** After the first tap a thin accent ring drains clockwise over
  the double-tap window (the `doubleTapMs` setting), so the gesture is visible.
  It disappears when a qualifying second tap lands. With reduced motion it is a
  static ring shown for the same time.
- **Vibration** (`haptics`, default on). 15 ms when press-and-hold registers,
  10 ms when a refresh starts. Skipped until the page has had a tap, because
  Chromium refuses `navigator.vibrate()` before that
  (`navigator.userActivation.hasBeenActive`).
- **Edge docking** (`dock`, default off, so nobody's placement moves on update).
  A dropped ball snaps to the nearer side edge. After 2.5 s idle it tucks 40%
  into the edge at 60% opacity, with the arrow re-centred in the visible part.
  Touch, mouse hover or keyboard focus slides it back out. The stored position
  is saved at the edge after a moved drag (x is 0 or 1); enabling docking alone
  does not overwrite the stored position. A docked ball starts out tucked on page load.
- **Looks** (`look`: `dark` | `light` | `glass`). Dark is the 0.1.0 look. Light
  has a dark arrow with a white halo. Glass is a tinted frosted disc using
  `backdrop-filter`, and falls back to a plain tint where that is unsupported.
- **One accent.** `#4d8bff` on dark surfaces, `#2f6df0` on light ones, in both
  the ball and the settings page.

#### Settings page

- The preview is now a mini screen holding the real ball. Press, hold and drag
  it there to set where it sits on every page. "Reset position" glides it back.
- Under the preview: the gap measured on your last double-tap, or how far over
  the limit a slow one was.
- The preview is pinned to the top while the controls scroll, with the "Saved"
  pill inside it, so changes are always seen and confirmed. It is not pinned in
  short (landscape) viewports.
- New controls: Look (segmented), Vibration, Dock to the edge. Sliders gained
  end labels (Small/Large, Solid/Faint, Quick/Relaxed) and `aria-valuetext`.
- Header with icon and version; footer with the GPL text, read from the bundled
  `LICENSE.txt` the first time it is opened.
- Fixed stray `</o>` end tags in the old markup.

#### Internals

- `createBall()` gained `placement: 'contained'` with `container` (replaces the
  old `'inline'`), and an `onTiming({ gap, limit, ok })` callback.
- Moves to a new spot (snap, tuck, reset) glide with the Web Animations API;
  dragging still writes the position directly, so it never lags the finger.
- Settings schema: `look`, `haptics` and `dock` were added. Older stored
  settings load fine, because missing keys fall back to the defaults.
- Styling stays CSSOM-only, so strict-CSP pages still show the ball.


### Reliability fixes retained from the updated baseline

- Defer position updates and viewport relayout during an active gesture; apply deferred state on cancellation or a stationary hold. A moved drag takes precedence over deferred position changes.
- Cancel early touch movement even when the hold timer has fired; keep mouse dragging and keyboard activation independent.
- Disable options controls until the initial storage read completes; preserve newer position updates if that read is stale or fails. Merge pending settings edits with stored values.
- Reobserve replacement document roots, limit direct remount attempts, and skip failed back/forward-cache storage reads.
- Restore defaults resets settings only; Reset position removes the separate stored position.

### Added (historical workflow layout, later superseded)

- GitHub Actions that start by hand only: `chromium.yml` and `firefox.yml` (development and release builds, an optional release tag, the archive `<browser>-<branch>-<mode>-<version>.tar.gz` holding the package and its source, Mozilla signing for Firefox) and `test release.yml` (both extensions as plain downloads, not signed).
- `.gitignore` for the generated `chromium/`, `firefox/` and `dist/` folders, signing leftovers and secrets.
- `scripts/make-archive.sh`, which packs a package with the exact committed source (`git archive`) and refuses tracked files that look like keys or tokens, and `scripts/lib.sh` with the helpers both scripts share.
- Tests for the build scripts, the workflow rules (manual trigger only, pinned actions, least privilege, secrets only in the Firefox signing step, no typed input inside scripts), the license headers and the per-page script size (earlier milestone: 46 tests; merged snapshot: 77 JavaScript tests plus 11 Python tests).
- An expandable license section on the options page, originally loading the bundled `LICENSE.txt` on first open (superseded by the short notice and local link above), and SPDX headers (`GPL-3.0-only`) in extension source files.

### Changed

- `scripts/build.sh` saves `LICENSE.md` as `LICENSE.txt` in both builds, builds one browser on request (`build.sh firefox`), gives byte-identical unsigned packages for the same source and build epoch, and names each file after its own manifest, so the current Firefox package is `double-tap-to-refresh-firefox-0.1.1.xpi` (no beta suffix).
- `scripts/make-icons.py` can use the optional `pyoxipng` to make the PNGs about 40% smaller, and uses the current Pillow name for LANCZOS.
- Icons recompressed without changing a pixel: 25.5 KB down to 14.3 KB, so each package is about 11 KB smaller.
- README and SPEC brought up to date: the real Firefox add-on ID instead of a placeholder, `LICENSE.md`, the per-page script size (about 35 KB in the merged source), the Waterfox for Android 160 report, and the new scripts and workflows.

### Fixed

- `scripts/build.sh` looked for a file named `LICENSE`, which the repository does not have, so it stopped with "LICENSE is missing".
- `node --test tests/` fails on Node 22 because a folder argument is no longer expanded; the tests now say to run `node --test`.

---

## [0.1.0-beta] - 2026-11-19

<small>First beta release. This release contains the complete rebuilt extension and the work that preceded it. Earlier development labels (`1.3.0` and `2.0.0`) are retained only as historical context in this entry; they are not separate releases in this changelog.</small>

### Added

- Firefox as a first-class browser target, with Firefox for Android as the primary focus.
- Chromium support.
- A round floating refresh button with a recognizable refresh arrow.
- Shared mouse, touch and pen gesture handling.
- Double-tap refresh.
- Press-and-hold dragging for touch and pen; mouse dragging can begin immediately.
- Keyboard and assistive-technology activation through a real HTML button.
- Persistent button position stored as viewport ratios, surviving resizing and rotation.
- A mobile-first settings page with live preview.
- Settings for transparency, button size and double-tap timing.
- Reset-position and restore-defaults actions.
- Shared extension source for both browsers, separate browser manifests and a build script.
- Reload handling through the background script with page-side fallbacks.
- Closed Shadow DOM and CSSOM-based styling intended to resist interference from page CSS and restrictive Content Security Policies.
- Unit tests, manifest tests and a Playwright-based Chromium browser suite.
- GPL-3.0-only license (now `LICENSE.md`), included at the project root and copied into both browser builds.
- This consolidated changelog and development record.

### Changed

- Renamed the extension from **Floating Reload Dot** to **Double Tap to Refresh**.
- Rebuilt the implementation to follow the supplied design specification rather than incrementally patching the original implementation.
- Set the minimum supported versions to Firefox 160+ and Chromium 152+.
- Replaced duplicated Chromium and Firefox source folders with one shared `src/` tree.
- Replaced the old split mouse/touch gesture logic with one Pointer Events gesture path.
- Replaced absolute-pixel position storage with normalized X/Y ratios.
- Reworked the options page from static text into a functional settings interface with live preview.
- Reduced permissions to `storage`; content scripts match HTTP and HTTPS pages only.
- Kept the Firefox and Chromium manifests separate because their background execution models and browser-specific keys differ.
- Set both manifest `version` fields to `0.1.0`. The Chromium manifest additionally uses `version_name: 0.1.0-beta`; Firefox displays `0.1.0`.
- Updated the build script to copy the license into both builds, require the license to exist, and name output packages using the release label.
- Rewrote the README to document installation, use, settings, limitations, versioning and licensing.
- Removed the temporary `legacy/` folder. The beta does not ship the old implementation.
- Kept the shared `src/` source byte-identical to the source tested during the `2.0.0` development run.

### Fixed

- Fixed the original touch double-tap defect that could send two reload requests for a single gesture.
- Prevented ordinary touch swipes from accidentally dragging the floating button or triggering refresh.
- Added a reply-first background reload flow and page-side fallbacks for missing or failed `tabs.reload`.
- Improved position clamping so the button remains within the viewport after dragging or resizing.
- Hardened the floating control against page styles and restrictive Content Security Policy rules.
- Removed the old unused `tabs` permission.
- Corrected the old options-page wording that incorrectly implied identical local-storage wording across browsers.

### Security and privacy

- Requests only the `storage` permission.
- Does not declare `tabs`, `activeTab` or a separate `host_permissions` entry.
- Does not make network requests or transmit extension data.
- Runs its content script on `http://*/*` and `https://*/*`, in the top frame.
- Does not run on `file://` or `ftp://` pages; this is an intentional reduction from the original `<all_urls>` match pattern.
- Firefox manifest declares `data_collection_permissions` as `none`.
- At this historical stage the Firefox add-on ID was a placeholder; the current manifest uses `double-tap-to-refresh@sumon-kayal`.

---

## Development record included in this release

> Historical record of the original `0.1.0-beta` rebuild. Counts, version fields, filenames, deferred features, placeholder IDs and unverified items below describe that stage, not the current merged snapshot. See the `0.1.1-beta` and Unreleased entries above for subsequent changes and current behavior.

### Origin and rebuild rationale

The project began as **Floating Reload Dot**. The original 1.3.0 archive was compared with the supplied design specification. The implementation did not provide most of the requested behaviour, so the project was rebuilt to match the specification.

The request expanded the platform scope to include Firefox alongside Chromium, with Android as the primary Firefox target. The requested minimum versions were Firefox 160 and Chromium 152+.

“Focus on Android” was interpreted as an emphasis on Firefox for Android, not as a reference to the separate Firefox Focus browser.

### Original implementation baseline

The original implementation had:
- Duplicated Chromium and Firefox folders containing copies of most source files.
- An 18 × 18 px grey dot without a refresh icon.
- Dragging that began on any press-and-move, with no long-press threshold.
- Absolute-pixel position storage.
- A native `dblclick` handler for mouse and a separate manual timer for touch and pen.
- No functional settings interface.
- A broad `<all_urls>` match pattern, including file and FTP pages.
- Firefox minimum version 109.0, no `gecko_android` declaration and no data-collection declaration.
- No declared Chromium minimum version.

### Measured double-reload defect

During development, the original build was run in Chrome for Testing 153 with touch emulation. A temporary service-worker listener counted messages received by the background script.

| Gesture | Background messages | Observation |
|---|---:|---|
| Touch double tap, five attempts | 2 each time | Both the manual timer and native `dblclick` requested a reload |
| Mouse double-click, five attempts | 1 each time | One reload request |

The number of actual page loads observed by the local test server varied because a second navigation could replace the first. The confirmed defect was that one touch double tap generated two reload requests.

The rebuilt gesture handler uses one Pointer Events path and does not listen for `dblclick`. The browser suite asserts exactly one background message and one reload per double tap.

A separate suspicion that the background's missing response caused the duplicate reload was not supported by the measurement. I retained the reply-first design as defensive handling.

### Architecture and implementation decisions

**One source, two manifests.** `src/` holds the shared implementation. `manifests/chromium.json` and `manifests/firefox.json` hold browser-specific settings. `scripts/build.sh` generates the `chromium/` and `firefox/` folders and release packages. Separate manifests prevent browser-specific keys from leaking into the other browser's build.

**Shared module.** `src/shared.js` exposes the `DTR` module. It contains settings defaults and limits, position calculations, the icon and floating-button implementation. The content script and options page use the same module, so the settings preview represents the actual control.

**Page isolation and styling.** The control is mounted in a closed Shadow DOM. Styling uses CSSOM operations rather than a `<style>` element or inline style attribute. The host is reset and styled defensively. The icon is constructed with SVG DOM methods rather than `innerHTML`.

I checked this approach in Chromium on a page using `style-src 'none'`; Firefox behaviour remained unverified at this stage.

**Pointer-event gesture model.**
- A tap must finish within 380 ms and move no more than 10 px.
- A second tap must begin within the configured double-tap interval.
- The default interval is 350 ms; the configurable range is 200–600 ms.
- A 380 ms hold without excessive movement starts a touch/pen drag.
- A swipe cancels the pending tap instead of dragging or refreshing.
- A hold, swipe or move cancels a pending double tap.
- Mouse dragging can begin immediately.
- Pointer and click events are stopped from bubbling out of the floating control.

**Position persistence.** The button position is stored as normalized X/Y ratios from 0 to 1. It is clamped inside the viewport with a 6 px edge gap and recalculated after resize or rotation. I deliberately deferred pinch-zoom compensation using `visualViewport` because fixed-element behaviour differs between engines and I could not verify it in Gecko during development.

**Reload path.** The content script sends a reload request to the background script. The background replies before calling `tabs.reload`, because navigation may unload the page immediately. If the API is missing or rejects, the page can reload itself. If the content script is orphaned after an extension update, message failure also triggers the fallback. The background route remains primary.

**Least privilege.** The extension requests only `storage`. It matches HTTP and HTTPS pages in the top frame and does not make network requests. The narrower match scope is intentional.

**Keyboard and assistive activation.** The floating control is a real button. Keyboard or assistive activation refreshes immediately. A cooldown prevents a held Enter key from repeatedly triggering refreshes.

**Settings.** The mobile-first settings page supports light and dark appearance and touch-friendly controls. Settings are saved automatically and propagated to open pages.

| Setting | Range | Default |
|---|---:|---:|
| Transparency | 0–85% | 35% |
| Button size | 32–72 px | 44 px |
| Double-tap interval | 200–600 ms | 350 ms |

**Visual design.** The button is a dark graphite disc with a white refresh arrow, a subtle halo and a thin ring. A blue ring and halo indicate dragging. Refresh uses a rotation animation, with a reduced-motion alternative.

**Deferred features.** Edge snapping, haptics, idle fading, pinch-zoom compensation, translations, and settings import/export were not included in this beta.

### Firefox manifest and platform research

The Firefox manifest uses:
- `background.scripts` for its background event page.
- A Gecko add-on ID.
- `strict_min_version` 160.0.
- A `gecko_android` declaration with minimum version 160.0.
- `data_collection_permissions` declaring `none`.

At that stage the Gecko ID was a placeholder; this was subsequently replaced with the current manifest ID.

The Chromium manifest uses a service worker and `minimum_chrome_version` 152. It does not include Firefox-specific keys.

Firefox for Android has additional installation and development constraints. The README documents installation routes and the `web-ext` workflow. Firefox Focus is a separate browser and does not support add-ons.

### Verification and test results

**Development environment:** Chrome for Testing 153.0.8010.12, Playwright 1.63.0, Node 22.23.4, a 390 × 844 phone-sized viewport with touch emulation, DevTools-protocol touch events and a local HTTP server counting page loads. The browser was one major version above the declared Chromium minimum.

**Unit and manifest tests:**
- 14 tests passed during the main development run.
- One version-format test was added for beta packaging.
- My beta archive records 15 passing unit and manifest tests.

Coverage includes settings validation and clamping, position calculations, rotation, small viewports, message-name consistency, manifest parity, permissions and version formatting.

**Chromium browser suite:**
- Grew from 33 checks on its first run to 38 checks.
- Covers default placement, hit testing, single and double taps, exactly one reload, slow taps, swipes, holds, dragging, position persistence, edge clamping, rotation, live settings, mouse and keyboard activation, strict-CSP and quirks-mode pages, options-page controls, error handling and reload fallbacks.

**Visual and package checks:** Screenshots were inspected for the default control, a larger transparent control, a strict-CSP page and the options page in light and dark appearance. Earlier packages were extracted into clean folders, rebuilt and compared with the shipped browser folders. Unit tests and the browser suite were run against the extracted copy.

**Not verified during the original beta development run (historical):**

These limitations describe the earlier test environment, not the current testing status. For my subsequent Android device results and hosted CI verification, see [Testing status](TESTING.md#testing-status).
- Firefox desktop or Firefox for Android.
- Any real Android device, including Gecko touch handling, long-press behaviour, dynamic toolbar interaction and fixed-position behaviour.
- `web-ext lint`, AMO validation and signing.
- Installation from file on Firefox for Android.
- `web-ext run` over ADB or wireless debugging.
- TalkBack and other screen readers.
- Chromium-based Android browsers and Chrome 152 itself.
- Pinch-zoom behaviour.
- Print hiding, remounting after page removal, back/forward-cache restoration, reduced-motion feedback, mouse hover scaling and position sync across tabs.

I did not rerun the Chromium browser suite after beta renumbering because the packaging environment did not have browser binaries. The source remained unchanged; the beta build differences were manifest version fields and the addition of the license.

### Firefox for Android troubleshooting notes

| Symptom | First places to inspect |
|---|---|
| Button does not appear | Add-on site permissions; restricted pages such as `about:` and addons.mozilla.org |
| Long press opens a context menu or selects text | `contextmenu` and selection handling in `src/shared.js`; interaction between the 380 ms hold and Gecko's long-tap behaviour |
| Drag works but double tap does not, or vice versa | Pointer handlers, `lostpointercapture` and the `isPrimary` check |
| One tap refreshes | Keyboard/assistive activation heuristic and delayed touch-click behaviour |
| Button animates but page does not reload | `tabs.reload` support on Android and the `dtr:reload-failed` fallback path |
| Refresh animation does not play | `Element.animate()` support in the content-script context |
| Button is misplaced after toolbar changes or rotation | `viewport()` and resize handling in `src/shared.js` |
| Signing or AMO validation fails | Run `web-ext lint` and verify manifest metadata, including the add-on ID |

Keep content-script match patterns stable across updates. Firefox may not show users a new host-access prompt when an update adds host access through changed content-script matches.

### Release preparation

The beta preparation pass combined the original archive with the rebuilt project, updated the README and changelog, added the GPL-3.0-only license, removed legacy implementation files and reset the release version.

- The old archive's file paths were present in the rebuilt project, but none of the compared files was byte-identical. The rebuilt project was retained as the merge result.
- A temporary `legacy/` reference folder was removed. No 1.3.0 implementation is shipped in this beta.
- Both manifests use numeric version `0.1.0`; Chromium additionally uses `version_name` `0.1.0-beta`.
- The GPL-3.0-only license is included at the root and copied into both browser builds and release packages.
- The build script reads the release label for package names, copies the license and refuses to build without it.
- A version-format test was added, bringing the unit and manifest total to 15.
- `src/` remains byte-identical to the source tested in the Chromium browser suite.
- I did not rerun the browser suite during beta packaging because the packaging environment had no browser binaries.

### Open items after the first beta

- Replace `double-tap-to-refresh@example.invalid` with the permanent Firefox add-on ID before signing. (Done in the current manifest.)
- Confirm the copyright holder for the README license notice. (Current README and source headers name Sumon Kayal.)
- Run `web-ext lint` and validate the Firefox package. (Lint is reported clean in the post-merge audit; live signing and AMO approval remain separate checks.)
- Test Firefox desktop and Firefox for Android on real devices.
- Re-run the Chromium browser suite after packaging in an environment with a supported browser.
- Decide whether a future release should use `GPL-3.0-or-later` instead of `GPL-3.0-only`.

---

## Repository and review history

The dates in this section use UTC for GitHub events. The detailed development entries above retain their original date conventions. The PR history includes intermediate commits not present individually in the main branch after squash merging.

| Pull request | Merge date (UTC) | Development milestone and review follow-up |
|---|---|---|
| [#1](https://github.com/Sumon-Kayal/double-tap-to-refresh/pull/1) | 2026-11-20 | First 0.1.0-beta integration (`c7659cf`) following the initial repository commit `339e958` on 19 November. Review fix `85a4633` addressed gesture cancellation, deferred viewport/position changes, options initialization and synchronization, keyboard activation, remounting and browser-test assertions; documentation links and XPI transfer instructions were corrected. All 26 inline threads were resolved. |
| [#2](https://github.com/Sumon-Kayal/double-tap-to-refresh/pull/2) | 2026-11-20 | Manual Chromium/Firefox workflows and reproducible archives (`aa6c40a`); normalized copyright notices and removed generated browser directories and the stray workflow `.nomedia`. The copyright test was corrected in `b3a88e6`. Signing retry and revision/epoch safeguards were developed in `f0d5b04` and `0b7a5fe`, including JWT and ZIP validation tests. Four of twelve inline threads remained formally unresolved. |
| [#3](https://github.com/Sumon-Kayal/double-tap-to-refresh/pull/3) | 2026-11-22 | Bundled test downloads, committed-source archives, tracked secret-like filename refusal (including mixed case), numeric Mozilla version lookup and clean-tree recovery (`a3d3c63`). Review fixes `b237271` and `3883ae4` added archive safeguards and rebuilt the package after committing edits in the regression test. One of five threads remained formally unresolved. |
| [#4](https://github.com/Sumon-Kayal/double-tap-to-refresh/pull/4) | 2026-11-25 | 0.1.1 numeric manifests and Chromium beta label (`2b20c13`); platform build guides, older Ubuntu Node.js upgrade instructions, Cromite extension setting and archive recovery documentation. Fixes `2c54e78` and `29859d6` synchronized package rebuild assertions, build examples and release version instructions. Three of ten threads remained formally unresolved. |
| [#5](https://github.com/Sumon-Kayal/double-tap-to-refresh/pull/5) | 2026-11-25 | UI and gesture improvements (`a384fe5`): armed ring, appearance, vibration, docking and interactive preview. `92453db` applied deferred layout/position on swipe cancellation and strengthened preview checks; `63f26f9` preserved newer position events on failed startup reads. One of three threads remained formally unresolved. |
| [#6](https://github.com/Sumon-Kayal/double-tap-to-refresh/pull/6) | 2026-12-03 | Final development snapshot merged into `updated` (`0cf5672`), including the short GPL notice, local license recovery, package/source verification and build stabilization. `d7b8fa0` clarified reproducibility's toolchain requirement and made the secret-file guard assertion require a real call before testing its ordering. Both inline threads were resolved. |
| [#7](https://github.com/Sumon-Kayal/double-tap-to-refresh/pull/7) | Open at audit | Integration from `updated` to `main`. Fixed CodeAnt epoch/checksum findings (`049c1e7`), contribution branch and XPI extraction findings (`9732391`), reorganized documentation, consolidated workflows and upgraded tooling as recorded above. Three of six inline threads were resolved. |

### Historical review follow-up and outstanding items

- Closed PRs can retain unresolved review threads. At `4bef864`, the current source rejects uncommitted changes before staging archives, prefixes numeric Mozilla version lookups with `v`, rebuilds the package after committing edits in the archive test, and preserves the newest position on options startup failure. The old duplicate BUILD.md is gone and current guides document version labels and the current build example. These are current-file observations, not changes to historical GitHub thread states.
- The older PR #2 test suggestions concerning ignored build junk and an inherited `SOURCE_DATE_EPOCH` were still valid at the audit and are addressed in the Outstanding review fixes entry above. The separate archive repeat-digest assertion also reads the same overwritten filename twice and still merits review. PR #5's nitpicks about odd slider sizes, keyboard activation during an armed pointer tap and changing timing while the ring is active merit separate runtime verification. I have not classified these as fixed or reproduced them in a browser during this audit.
- PR #7's [CodeAnt risk note](https://github.com/Sumon-Kayal/double-tap-to-refresh/pull/7#issuecomment-7392141143) assessed the older `0cf5672` revision. The epoch finding was explicitly resolved after `049c1e7`; the checksum nitpick was addressed in the same commit. The risk note is not a fresh assessment of the latest head.
- At the audit, the three remaining PR #7 review threads were [downloaded-XPI add-on ID](https://github.com/Sumon-Kayal/double-tap-to-refresh/pull/7#discussion_r4798816946), [standalone web-ext prerequisite](https://github.com/Sumon-Kayal/double-tap-to-refresh/pull/7#discussion_r4798816956) and [Nightly signature preference](https://github.com/Sumon-Kayal/double-tap-to-refresh/pull/7#discussion_r4798816959). They concerned `docs/INSTALL.md`; the Outstanding review fixes entry above records the subsequent corrections. The latest submitted CodeRabbit review at the audit requested changes.
- CodeRabbit automatic reviews were paused by my PR #7 comment on 3 December UTC; a later review was nevertheless recorded. The latest CodeAnt status comment at the audit reported incremental review of `ad5d10e`, not the current head. Review completion is not a substitute for a passing hosted test.

## Hosted CI history

All ten recorded workflow runs were manual Test release runs. Dates are UTC; pass/fail counts are from the job logs (runs #9 and #10 are detailed in the verification entries above). Failed test steps prevented building and uploading; successful unsigned test builds do not establish live Mozilla signing or release publishing.

| Run | Date (UTC) | Branch / commit | Passed / failed / skipped | Outcome |
|---|---|---|---|---|
| [#1](https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/runs/44769713568) | 2026-11-20 | `main` / `3dd15d9` | 49 / 0 / 0 | Both 0.1.0 packages uploaded separately. |
| [#2](https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/runs/44770976271) | 2026-11-20 | `main` / `e3ecbc7` | 48 / 1 / 0 | Old separate-download workflow assertion failed after switching to a bundled tarball. |
| [#3](https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/runs/45082437448) | 2026-11-22 | `main` / `a3d3c63` | 62 / 0 / 0 | Bundled unsigned 0.1.0 packages and source uploaded. |
| [#4](https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/runs/45397288683) | 2026-11-24 | `updatec` / `f429246` | 65 / 1 / 0 | BUILDING.md Firefox package example did not match the manifest version. |
| [#5](https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/runs/45399314456) | 2026-11-24 | `updatec` / `1846a47` | 65 / 1 / 0 | Same build-documentation assertion failed. |
| [#6](https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/runs/45415854763) | 2026-11-24 | `updatec` / `29859d6` | 66 / 0 / 0 | Documentation synchronization recovered the hosted build; unsigned 0.1.1 bundle uploaded. |
| [#7](https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/runs/45663212949) | 2026-11-25 | `main` / `a384fe5` | 69 / 0 / 0 | UI-enhanced unsigned 0.1.1 packages and source uploaded. |
| [#8](https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/runs/47202775990) | 2026-12-03 | `updated` / `0cf5672` | 84 / 0 / 0 | Final development snapshot verified and bundled. |
| [#9](https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/runs/47205591651) | 2026-12-03 | `updated` / `049c1e7` | 85 / 0 / 0 | CodeAnt fixes verified and bundled. |
| [#10](https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/runs/47215362580) | 2026-12-03 | `updated` / `9732391` | 85 / 0 / 0 | CodeRabbit documentation fixes verified and bundled. |

At the audit snapshot, seven runs succeeded and three failed. No hosted run tested `4bef864` or the consolidated Release workflow. Earlier successful runs are not evidence that the latest revision passed.

## Project structure

Current source layout (generated folders are not tracked):

```text
project/
├── README.md, LICENSE.md, .gitignore
├── docs/                      documentation index, installation, usage, development, releases, testing, support,
│                              specification, build guide, changelog, contributing, privacy and license notice
├── .github/workflows/         Release and Test release (manual only)
├── .github/ISSUE_TEMPLATE/    bug report and feature request templates
├── .github/pull_request_template.md
├── docs/building/             Linux, macOS, Windows and Termux guides
├── src/                       shared runtime, options UI and icons
├── manifests/                 chromium.json and firefox.json
├── debug/                     isolated diagnostic build tooling
├── amo-metadata.json          listed AMO metadata
├── Screenshots/              documentation gallery
├── source-date-epoch          tracked fallback build timestamp
├── scripts/                   build, archive, helpers, icons and signing
├── tests/                     JavaScript, Python signing and optional browser tests
├── chromium/                  generated Chromium build
├── firefox/                   generated Firefox build
└── dist/                      generated packages
```

## Development references

The development work consulted these references:

- MDN — [browser_specific_settings](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/browser_specific_settings)
- MDN — [host_permissions](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/host_permissions)
- What Train Is It Now — [Firefox 160 release information](https://whattrainisitnow.com/release/?version=160)
- Mozilla Discourse — [Add-on loading from file on Firefox for Android](https://discourse.mozilla.org/t/is-add-on-loading-from-file-possible-in-firefox-for-android-139-0-4/144353)
- Extension Workshop — [Install self-distributed extensions](https://extensionworkshop.com/documentation/publish/install-self-distributed)
- Extension Workshop — [Developing extensions for Firefox for Android](https://extensionworkshop.com/documentation/develop/developing-extensions-for-firefox-for-android)
- Extension Workshop — [Getting started with web-ext](https://extensionworkshop.com/documentation/develop/getting-started-with-web-ext)
- MDN — [web-ext command reference](https://developer.mozilla.org/en-US/Add-ons/WebExtensions/web-ext_command_reference)
- [Firefox 160 release notes for developers](https://developer.mozilla.org/en-US/Firefox/Releases/160)
- [Bugzilla 1814123 — Install add-on from file on Android](https://bugzilla.mozilla.org/show_bug.cgi?id=1814123)
- [MDN browser compatibility data for options_ui](https://github.com/mdn/browser-compat-data/blob/cb823d97c279acda0f13ce91510e0120655f2ba7/webextensions/manifest/options_ui.json)
- [Mozilla Support — Add-ons in Firefox Focus](https://support.mozilla.org/mg/questions/1418476)
- [Firefox bug 1893232](https://bugzilla.mozilla.org/show_bug.cgi?id=1893232)
