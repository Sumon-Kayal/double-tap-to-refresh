<p align="center">
  <img src="src/icons/icon128.png" alt="Double Tap to Refresh icon" width="112" height="112">
</p>

<h1 align="center">Double Tap to Refresh</h1>

<p align="center">
  <strong>Double-tap to reload. Hold to move. Make refreshing effortless.</strong>
</p>

<p align="center">
  An Android-first, floating refresh button for Firefox and Chromium, inspired by Xiaomi's MIUI Quick Ball.
</p>

<div align="center">

[![Release][Release]][Releases-url]
[![GitHub Downloads][Downloads]][Releases-url]
[![License][License]][License-url]
[![Stars][Stars]][Stars-url]
[![Forks][Forks]][Forks-url]

[![Test release][Test build]][Test build-url]
[![Chromium build][Chromium build]][Chromium build-url]
[![Firefox build][Firefox build]][Firefox build-url]

[![Firefox][Firefox]][Firefox-url]
[![Chromium][Chromium]][Chromium-url]
[![Privacy][Privacy]][Privacy-url]

[![Download from GitHub][Download button]][Releases-url]
[![Development builds][Actions button]][Actions-url]

[Install](#install) · [Features](#features) · [Documentation](#documentation) · [Testing](#testing-status) · [Contributing](#contributing)

</div>

I built Double Tap to Refresh to make refreshing webpages easier, especially on Android. Inspired by MIUI Quick Ball, it puts a movable refresh control within easy reach.

> [!NOTE]
> **Development snapshot (0.1.1-beta).** See [Testing status](#testing-status) for the latest verified build and [Android browser testing](#android-browser-testing) for my device test results.

| Property | Value |
|---|---|
| **Version** | 0.1.1-beta |
| **Browsers** | Firefox 160+ (desktop and Android), Chromium 152+ |
| **Permissions** | `storage` only. Runs on `http://` and `https://` pages, top frame only. |
| **Network** | None at runtime. No analytics, accounts or browsing-history collection. Local builds may recover a missing license over HTTPS. |
| **License** | [GPL-3.0-only](LICENSE.md) |

## Table of contents

- [Quick start](#quick-start)
- [Features](#features)
- [Compatibility](#compatibility)
- [Install](#install)
  - [Chromium](#chromium)
  - [Firefox desktop](#firefox-desktop)
  - [Firefox for Android](#firefox-for-android)
- [Using it](#using-it)
- [Settings](#settings)
- [Permissions and privacy](#permissions-and-privacy)
- [Documentation](#documentation)
- [Built with](#built-with)
- [Building and testing](#building-and-testing)
  - [Project layout](#project-layout)
  - [Version numbers](#version-numbers)
- [Releases and automation](#releases-and-automation)
- [Testing status](#testing-status)
  - [Android browser testing](#android-browser-testing)
- [Known limitations](#known-limitations)
- [Contributing](#contributing)
- [Reporting a problem](#reporting-a-problem)
- [Changelog](#changelog)
- [License](#license)

## Quick start

Choose the package for your browser, then follow the matching installation instructions.

| Browser | Package | Installation |
|---|---|---|
| Chromium desktop or compatible Android fork | ZIP | [Extract and load unpacked](#chromium) |
| Firefox desktop | XPI | [Extract for temporary testing, or install a signed XPI](#firefox-desktop) |
| Firefox for Android | XPI | [Signed, temporary or fork-specific installation](#firefox-for-android) |

Get packages from [GitHub Releases][Releases-url] when available, or use [Test release](#releases-and-automation) for unsigned development builds. Open a normal HTTP(S) webpage and double-tap the floating ball. Press and hold (about 0.4 s) to move it.

## Features

- **Quick refresh:** double-tap with a finger, pen or mouse; a single pointer tap only shows a countdown ring.
- **Movable control:** drag the ball to a convenient position, which is remembered across reloads, rotation and window resizing.
- **Personalized appearance:** adjust size, transparency and Dark, Light or Glass styling.
- **Interactive settings:** try gestures in a draggable live preview without refreshing the settings page.
- **Optional docking and vibration:** tuck the ball against the edge and receive tactile feedback on supported devices.
- **Keyboard access:** focus the ball with Tab and activate it with Enter or Space.
- **Lightweight and private:** about 35 KB of script per page, no runtime libraries or network requests.

See [Using it](#using-it) for gestures and [Settings](#settings) for configuration.

## Compatibility

| Browser | Minimum | Build | Notes |
|---|---|---|---|
| Firefox for Android | 160 | `firefox/` | My primary target; see [installation](#firefox-for-android) and [device testing](#android-browser-testing). |
| Firefox desktop | 160 | `firefox/` | Same build. |
| Chromium desktop (Chrome, Edge, Brave, …) | 152 | `chromium/` | |
| Chromium on Android | 152 | `chromium/` | Requires a browser that can load Chrome extensions; see [device testing](#android-browser-testing). |
| Firefox Focus | — | — | Firefox Focus has no extension support. |

The minimums are `strict_min_version` in `manifests/firefox.json` and `minimum_chrome_version` in
`manifests/chromium.json`. Lowering these values alone does not establish compatibility with older browsers; test those builds separately.

## Install

Choose how to get the extension:

| Source | When to use it |
|---|---|
| [GitHub Releases][Releases-url] | Published packages, when available |
| [GitHub Actions][Actions-url] | Development builds without a local build environment |
| [Build from source](#building-and-testing) | Local development or reproducing a specific revision |

**Download a test build without a computer**

1. Sign in to GitHub and open the [Test release workflow][Test build-url].
2. Select a completed successful run for your chosen branch, or run the workflow if you have repository permissions.
3. Open its **Artifacts** section and download `test-release-bundle.tar.gz` before it expires.
4. Extract the bundle and select the package for your browser. The shared `source.tar.gz` is included for reproducible builds.

These are development builds, not store releases. The downloads badge counts GitHub release assets, not installations or workflow artifacts.

Chromium packages are unsigned ZIPs intended to be extracted and loaded unpacked. Firefox Release and Beta require a Mozilla-signed XPI; some Android forks permit unsigned local installation.

### Chromium

Open `chrome://extensions`, turn on **Developer mode**, choose **Load unpacked** and pick the `chromium/` folder
(or the folder you get by unzipping the `.zip` from `dist/`).

### Firefox desktop

For temporary testing, use the generated `firefox/` directory if you built from source. If you downloaded an unsigned XPI instead, extract it into a new, empty folder named `firefox`. The XPI is a ZIP archive; for example, run the following from the directory containing the downloaded test package:

```sh
mkdir firefox
unzip double-tap-to-refresh-firefox-0.1.1.xpi -d firefox
```

Use the actual downloaded filename if it differs. Extract only into an empty folder, with `manifest.json` directly inside `firefox/`. A graphical archive manager can do the same (rename a copy to `.zip` if necessary).

Open `about:debugging#/runtime/this-firefox`, choose **Load Temporary Add-on** and pick `firefox/manifest.json`. The temporary add-on stays until Firefox restarts. For permanent installation of an already signed XPI, use Add-ons → Extensions → gear menu → Install Add-on From File, without extracting the signed package. See [Mozilla's temporary installation guide](https://extensionworkshop.com/documentation/develop/temporary-installation-in-firefox/).

### Firefox for Android

For an Android fork that permits unsigned local add-ons, use the fork's own installation menu and select the XPI. For Mozilla Firefox, choose one of these routes:

#### 1. Try it without signing (temporary, gone after Firefox restarts)

Uses `web-ext` over `adb`. On the development computer, build the Firefox variant from source or extract the downloaded unsigned XPI into `firefox/` as described in [Firefox desktop](#firefox-desktop). The `--source-dir=firefox` argument requires that unpacked directory, not the XPI file. See [Mozilla's Android development guide](https://extensionworkshop.com/documentation/develop/developing-extensions-for-firefox-for-android/).

1. Android: turn on *Developer options → USB debugging* (or *Wireless debugging*).
2. Firefox: *Settings → Remote debugging via USB* on.
3. On a computer:

   ```sh
   npm install --global web-ext
   adb devices                      # note the device id
   web-ext run --target=firefox-android --android-device=<device-id> \
               --firefox-apk=org.mozilla.firefox --source-dir=firefox
   ```

   The package name is `org.mozilla.firefox` (Release), `org.mozilla.firefox_beta` (Beta) or `org.mozilla.fenix` (Nightly).
   Keep at least one tab open in Firefox so the extension can load, allow the connection if the phone asks, and
   allow storage access for the APK on the first run if `web-ext` tells you to.

   From Termux on the same phone, the same commands should work with wireless debugging
   (`pkg install nodejs android-tools`, then `adb pair localhost:<pairing-port>` and `adb connect localhost:<port>`).
   I haven't tried that.

#### 2. Install it for good

Get it signed, then install the signed file:

1. The add-on ID in `manifests/firefox.json` (`double-tap-to-refresh@sumon-kayal`) becomes permanent with the first
   signing, so change it now if you want a different one.
2. If building from source, run `bash scripts/build.sh firefox`; if using a downloaded unsigned XPI, unpack it as described in [Firefox desktop](#firefox-desktop). From the directory containing `firefox/`, run
   `web-ext sign --channel=unlisted --source-dir=firefox --api-key=<key> --api-secret=<secret>`
   (keys come from your addons.mozilla.org developer account). This writes a signed `.xpi` to `web-ext-artifacts/`.
   The [Firefox build workflow](#releases-and-automation) does the same on GitHub, with the keys stored as secrets.
3. On the phone: *Settings → About Firefox*, tap the Firefox logo five times to enable the debug menu, then go back to
   Settings, copy or download the XPI from your computer to your phone, and choose **Install extension from file**. (Mozilla's bug tracker says that option needs Android 10 or newer.)

> [!IMPORTANT]
> The `.xpi` from `build.sh` or Test release is **not signed**. Normal permanent installation in Release and Beta Firefox requires a Mozilla-signed XPI; use a signed file unchanged.

#### 3. Firefox Nightly

Mozilla's add-ons team says Nightly on Android can install a zipped, unsigned add-on from file
using the device installation steps in route 2, without the signing commands. Select the original unsigned `.xpi` from `dist/` or Test release; do not extract it for this route. Release and Beta require signing for normal permanent installation.

## Using it

| You do | It does |
|---|---|
| Double-tap the ball | Reloads the current tab (a single pointer tap only arms the countdown ring) |
| Press and hold ~0.4 s, then drag | Moves the ball; the ring turns blue and releasing saves the spot. Early touch movement cancels the hold; a mouse can drag immediately. |
| Tab to the ball, then press Enter or Space | Reloads immediately |
| Open the settings | Opens the live preview and configuration controls |

Where the settings are:

- **Firefox for Android:** browser menu → Extensions (or Add-ons) → Double Tap to Refresh. The action title is just the extension name; the settings page still opens, and the browser-provided gear icon is unchanged.
- **Firefox desktop:** the toolbar button, or Add-ons → Double Tap to Refresh → Preferences.
- **Chromium:** the toolbar button, or `chrome://extensions` → Details → Extension options.

For private windows in Firefox, allow the extension through Add-ons → Double Tap to Refresh → Run in Private Windows.

## Settings

| Setting | Range | Default |
|---|---|---|
| Transparency (of the ball's background; the arrow stays solid) | 0–85 % | 35 % |
| Size | 32–72 px | 44 px |
| Double-tap timing (time allowed between the first tap's release and the second tap's press) | 200–600 ms | 350 ms |
| Look | Dark / Light / Glass | Dark |
| Vibration | On / Off (when supported) | On |
| Dock to the edge | On / Off | Off |

**Behavior and preview**

- Glass uses backdrop blur when supported, otherwise a plain tint.
- Vibration uses short pulses (15 ms for a hold, 10 ms for refresh), subject to browser support and user activation.
- Edge docking snaps to the nearer side, starts tucked on a new page, and tucks again after 2.5 seconds of idle time. Tucking also reduces opacity. Touch, mouse hover or focus wakes the ball.
- The preview reports successful double-tap timing and near misses. Saved settings propagate to open pages; slider writes are debounced while dragging.

**Reset controls**

- *Reset position* returns the ball to its starting spot (right edge, 70 % down).
- *Restore defaults* resets all six settings without clearing the saved position.

## Permissions and privacy

- The only requested permission is `storage`. Settings and position are kept on your device in `storage.local`.
- The extension runs on HTTP(S) pages in the top frame only. It makes no external network requests and collects no analytics, accounts or browsing history. Firefox gets `data_collection_permissions: none`.
- The ball uses a closed shadow root and CSSOM styling to resist page CSS and restrictive Content-Security-Policy rules.
- I use no third-party runtime code. The [license notice](#license) and full bundled GPLv3 text are available offline.

See [PRIVACY.md](PRIVACY.md) for the complete extension privacy policy.

## Documentation

| Resource | What it covers |
|---|---|
| [Specification](SPEC.md) | Design, gestures, architecture and planned features |
| [Build guide](BUILDING.md) | Complete build, test, packaging, signing and troubleshooting guide |
| [Linux](docs/building/linux.md) · [macOS](docs/building/macos.md) · [Windows](docs/building/windows.md) · [Termux](docs/building/termux.md) | Platform-specific setup |
| [Changelog](CHANGELOG.md) | Release history and [development record](CHANGELOG.md#development-record-included-in-this-release) |
| [Privacy policy](PRIVACY.md) | Data stored locally, permissions and network behavior |
| [Contribution guide](CONTRIBUTING.md) | Development setup, tests and submitting changes |
| [License](LICENSE.md) | GPL-3.0-only license text |

## Built with

[![JavaScript][JavaScript]][JavaScript-url]
[![HTML5][HTML5]][HTML5-url]
[![CSS3][CSS3]][CSS3-url]
[![WebExtensions][WebExtensions]][WebExtensions-url]

**Build and development tools**

[![Bash][Bash]][Bash-url]
[![Python][Python]][Python-url]
[![Node.js][Node]][Node-url]
[![Playwright][Playwright]][Playwright-url]
[![GitHub Actions][Actions]][Actions-url]

I built the extension with vanilla JavaScript, HTML and CSS using native WebExtensions APIs.
Playwright is optional and used for browser tests only; Node.js and Python are development tools.

## Building and testing

[BUILDING.md](BUILDING.md) is the single authoritative guide for building, testing and packaging both extensions,
including platform-specific setup, source archives, signing and troubleshooting. The commands below are a quick reference.

### Project layout

```
src/                the extension's code, shared by both browsers (edit here)
manifests/          chromium.json and firefox.json (the only per-browser differences)
scripts/            build.sh, make-archive.sh, lib.sh (shared helpers), verify-package.py, resume-firefox-signing.py, make-icons.py
tests/              node --test (needs no npm packages, python3 for packaging and signing tests)
                    tests/e2e/run.js is the optional browser test (needs Playwright)
.github/workflows/  chromium.yml, firefox.yml, test release.yml (manual runs only)
.github/ISSUE_TEMPLATE/  bug and feature request templates
.github/pull_request_template.md  contribution review checklist
CONTRIBUTING.md     contributor setup, testing and pull requests
PRIVACY.md          permissions, local data and network behavior
BUILDING.md         how to build, test and package it
docs/building/      linux.md (Ubuntu, Debian, openSUSE, Arch, Fedora), macos.md, windows.md, termux.md
chromium/           built output, load unpacked          (generated, in .gitignore)
firefox/            built output, load or package        (generated, in .gitignore)
dist/               zip, unsigned xpi and build epoch records (generated, in .gitignore)
LICENSE.md          GNU General Public License, version 3 (saved as LICENSE.txt in every build)
CHANGELOG.md        what changed in each version
```

**Local build**

```sh
bash scripts/build.sh [chromium|firefox|all]
```

Omit the argument to build both browsers. The generated directories are `chromium/`, `firefox/` and `dist/`. Current packages:

| Browser | Package in `dist/` |
|---|---|
| Chromium | `double-tap-to-refresh-chromium-0.1.1-beta.zip` |
| Firefox | `double-tap-to-refresh-firefox-0.1.1.xpi` (unsigned) |

Never edit the generated browser folders by hand; the next build overwrites them. They are ignored by Git. If an older commit already tracks them, run `git rm -r --cached chromium firefox` once. Run the scripts with `bash` because a fresh clone may not have the executable bit set. See [BUILDING.md](BUILDING.md) for dependencies and platform setup.

**Tests and development tools**

- `node --test` (no folder argument; checked on Node 18, 20, 22 and 24) runs the unit tests (settings and position maths),
  checks that the two manifests agree, ask for nothing extra and carry a valid version, and checks the build scripts, the
  workflow rules, the Mozilla signing script, the license headers and the size of the per-page script.
- `python3 -m unittest discover -s tests -p 'test_*.py'` runs the separate Python signing tests.
- `tests/docs.test.js` keeps this README and the SPEC in step with the code, the manifests, the scripts and the workflows,
  so a change in one that the other does not follow fails the test.
- The tests need `bash`, `zip`, `unzip`, `git`, GNU `tar` and `python3` (the build tests skip themselves when a required tool is missing). The license recovery test additionally needs either `sha256sum` or `shasum`.
- `tests/e2e/run.js` drives the built Chromium extension in a real browser with touch emulation:

  ```sh
  npm install playwright && npx playwright install chromium
  bash scripts/build.sh && node tests/e2e/run.js
  ```

- `python3 scripts/make-icons.py` redraws the icons (needs Pillow; with `pip install pyoxipng` they come out about 40% smaller).

### Version numbers

Both manifests carry `"version": "0.1.1"`, the number the browsers compare. It must be one to four numbers separated by dots:
addons.mozilla.org accepts nothing else, and Chromium wants plain numbers too. A suffix such as `-beta` therefore can't go in `version`.

Chromium shows the version as `0.1.1-beta`; Firefox shows `0.1.1`. The beta label comes from `"version_name": "0.1.1-beta"` in `manifests/chromium.json`; Firefox has no corresponding field here. `build.sh` names each package using its manifest label, and `node --test` checks both rules.

**Release checklist**

1. Set `version` in both manifests and `version_name` in the Chromium manifest.
2. Update this README's version table, displayed browser versions, package names and other version references to match
   the manifests; update the build example in [BUILDING.md](BUILDING.md) too.
3. Document the release in `CHANGELOG.md`.
4. Commit the changes and create a tag.
5. Create a GitHub Release for the tag.
6. Start the [release workflows](#releases-and-automation) with that tag.

## Releases and automation

I use three manual workflows in `.github/workflows/`. Open **Actions → workflow → Run workflow** to start one. Nothing runs on a push or pull request. Each runs `node --test` and builds with `scripts/build.sh`.

| Workflow | Use it for | Result |
|---|---|---|
| **Test release** (`test release.yml`) | A quick test of any branch | One download on the run page, kept 3 days: `test-release-bundle.tar.gz` with the Chromium `.zip`, the **unsigned** Firefox `.xpi` and one shared source archive (`source.tar.gz`) |
| **Chromium build** (`chromium.yml`) | Development and release builds | `chromium-<branch>-<mode>-<version>.tar.gz` |
| **Firefox build** (`firefox.yml`) | Development and release builds, signed by Mozilla | `firefox-<branch>-<mode>-<version>.tar.gz` |

The branch always comes from *Use workflow from*. Select `main` for integrated source or the branch you want to test. The status badges track `main`; open the workflow run history for other branches. Chromium build and Firefox build take one optional input, **tag**:

- **Tag empty: development build.** Builds that branch. The archive is the artifact `Chromium-Development` or
  `Firefox-Development` and is deleted after 72 hours. No release is touched.
- **Tag filled: release build.** Builds exactly that tag, whichever branch you started from. The tag must exist and
  already have a published GitHub Release; the workflow adds the package and the archive to that release and never
  creates one or changes its release metadata (existing assets may be replaced). A tag that does not exist, a tag without a release, or a tag selected as the branch stops the run
  before anything is signed.

Each archive holds the package and the source it came from. `<mode>` is `development` or `release`, `<version>` comes from
the browser's manifest, and in `<branch>` any character other than a letter, digit, `.`, `_` or `-` becomes `-`:

```text
firefox-main-release-0.1.1.tar.gz
├── extension/   firefox-signed.xpi   (chromium.zip in the Chromium archive)
└── source/      the committed files of that exact revision, plus .source-date-epoch
```

### Firefox signing

Firefox build is three jobs: *Test, build and lint* (no secrets), *Sign and pack* (the only job that can read
the secrets) and, for a release, *Add to the GitHub Release* (the only job that can write to the repository). The first job
hands the built `firefox/` folder to the signing job as a one-day artifact, and the signing job checks out the same commit,
so a tag that moves in between cannot change what is signed. The downloaded directory is verified against that commit, including its complete license, before the signing credentials are used. Signing is as an unlisted add-on. Add two repository secrets
(Settings, Secrets and variables, Actions): `WEB_EXT_API_KEY` and `WEB_EXT_API_SECRET`, the JWT issuer and JWT secret from
<https://addons.mozilla.org/developers/addon/api/key/>. The Chromium workflow and Test release use no Mozilla signing secrets.

Mozilla signs each version number only once. Before submitting, `scripts/resume-firefox-signing.py` asks Mozilla whether this
version already exists. If it does and its files are identical to this build (Mozilla's own signature files aside), the run
reuses that submission and waits for approval if it is still pending, so an identical retry works. If the files differ, the run
stops and asks you to raise `version` in both manifests; do that whenever the contents change, development builds included.

### Package integrity and reproducibility

Every action is pinned to a commit SHA. The workflow isolates Mozilla credentials in the signing step and repository write access in the release job. The typed tag goes through an environment
variable and is validated first. A source archive comes from `git archive`, so it holds exactly the committed files of that
revision. Before any archive is made, the scripts stop if a committed file's name looks like a key, a token, a credentials
file or an environment file (the list is `secret_like_files` in `scripts/lib.sh`); this is a filename heuristic, not a content-based secret scan. All three workflows check package payloads against committed source using `scripts/verify-package.py`. Only known Mozilla signature entries are permitted as additional files in signed Firefox packages; this is not cryptographic signature verification.
`node --test` checks these rules (`tests/workflows.test.js`, `tests/build.test.js`).

**Reproducible builds:** the same source, build epoch and toolchain give byte-identical unsigned packages because files are sorted and use fixed permissions and timestamps. Reproducing an archive also requires an identical input package; Mozilla signatures are not controlled by the local build.

- Each build records its epoch in `dist/.build-epoch-<browser>`.
- `make-archive.sh` uses that record unless you explicitly set `SOURCE_DATE_EPOCH`. For packages from another build, supply their original epoch.
- The Firefox workflow passes the epoch to the signing job.
- Source archives retain the epoch in `source/.source-date-epoch` (at the root of `source.tar.gz` for Test release), allowing unsigned rebuilds with the same toolchain.

To make the same archive by hand, commit your changes (`make-archive.sh` refuses to run with uncommitted changes, so the
package payload is checked against the committed source), then run:

```sh
bash scripts/build.sh
bash scripts/make-archive.sh <chromium|firefox> <development|release> <branch> <package>
```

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

## Known limitations

- Extensions can't run on browser-internal pages (`about:`, `chrome://`), the Chrome Web Store, `addons.mozilla.org`,
  or in the built-in PDF viewers, so the ball doesn't appear there. `file://` pages are not matched.
- The code follows the visual viewport when you pinch-zoom or pan, keeping its saved relative position;
  I haven't verified this on a real Android device for this revision.
- Firefox lets you revoke an add-on's site access. If the ball disappears everywhere, check Add-ons → Double Tap to Refresh →
  Permissions. Keep the match patterns the same in updates: Firefox does not show newly requested host permissions on update.
- I haven't tested screen-reader activation (for example TalkBack's double-tap).
- Not in this version: other quick actions (including cache clearing), import/export of settings (see `SPEC.md` §9).

## Contributing

I welcome bug fixes, accessibility improvements, browser compatibility reports and feature ideas. Start with [CONTRIBUTING.md](CONTRIBUTING.md) for the [rotating integration-branch workflow](CONTRIBUTING.md#branching-workflow), development setup, testing and pull request guidance.

Open an [issue][Issues-url] to discuss a problem or submit a [pull request][PR-url] with focused changes and test results.

[![Contributors][Contributors]][Contributors-url]

## Reporting a problem

Before filing a report, check [Known limitations](#known-limitations) and [Testing status](#testing-status).

Use the [issue template chooser](https://github.com/Sumon-Kayal/double-tap-to-refresh/issues/new/choose) and select **Bug report**. Include your browser and extension versions, operating system or Android device, installation method, reproduction steps, and expected versus actual behavior. Remove personal information from URLs, logs and screenshots. The templates become available in the repository interface after they reach the default branch; until then, you can use the [bug report template](.github/ISSUE_TEMPLATE/bug_report.md) as a checklist.

For Firefox for Android, [the troubleshooting notes](CHANGELOG.md#firefox-for-android-troubleshooting-notes) list the first places to look for each symptom.

## Changelog

See [`CHANGELOG.md`](CHANGELOG.md). The current version, **0.1.1-beta**, is the follow-up to the first beta, `0.1.0-beta`.

## License

I release Double Tap to Refresh as free software under the GNU General Public License, version 3 only (`GPL-3.0-only`).
The full text is in [`LICENSE.md`](LICENSE.md). Every package includes it as `LICENSE.txt`, linked from the short notice on the options page and readable offline. JavaScript, HTML and CSS source files carry the `GPL-3.0-only` SPDX header.

Local builds can recover a missing license over HTTPS from GNU only after verifying its SHA-256 against the original. Failed recovery or an empty license aborts the build; GitHub Actions requires the committed license. See [BUILDING.md](BUILDING.md) for recovery instructions and [package integrity](#package-integrity-and-reproducibility) for verification.

```text
Copyright (C) 2026 Sumon Kayal

This program is free software: you can redistribute it and/or modify it under the
terms of the GNU General Public License as published by the Free Software
Foundation, version 3 of the License.

This program is distributed in the hope that it will be useful, but WITHOUT ANY
WARRANTY; without even the implied warranty of MERCHANTABILITY or FITNESS FOR A
PARTICULAR PURPOSE. See the GNU General Public License for more details.

You should have received a copy of the GNU General Public License along with this
program. If not, see <https://www.gnu.org/licenses/>.
```

---

<p align="center">
  Built by <a href="https://github.com/Sumon-Kayal">Sumon Kayal</a> · Free and open-source software
</p>

<!-- Badge definitions: GitHub release metrics and manual workflow status are live, not hard-coded. -->
[Release]: https://img.shields.io/github/v/release/Sumon-Kayal/double-tap-to-refresh?include_prereleases&style=flat&logo=github
[Releases-url]: https://github.com/Sumon-Kayal/double-tap-to-refresh/releases
[Downloads]: https://img.shields.io/github/downloads/Sumon-Kayal/double-tap-to-refresh/total?style=flat&logo=github&label=release%20downloads
[License]: https://img.shields.io/badge/license-GPL--3.0--only-blue?style=flat
[License-url]: LICENSE.md
[Stars]: https://img.shields.io/github/stars/Sumon-Kayal/double-tap-to-refresh?style=flat&logo=github
[Stars-url]: https://github.com/Sumon-Kayal/double-tap-to-refresh/stargazers
[Forks]: https://img.shields.io/github/forks/Sumon-Kayal/double-tap-to-refresh?style=flat&logo=github
[Forks-url]: https://github.com/Sumon-Kayal/double-tap-to-refresh/forks
[Test build]: https://img.shields.io/github/actions/workflow/status/Sumon-Kayal/double-tap-to-refresh/test%20release.yml?branch=main&style=flat&label=test%20release
[Test build-url]: https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/workflows/test%20release.yml
[Chromium build]: https://img.shields.io/github/actions/workflow/status/Sumon-Kayal/double-tap-to-refresh/chromium.yml?branch=main&style=flat&label=Chromium%20build
[Chromium build-url]: https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/workflows/chromium.yml
[Firefox build]: https://img.shields.io/github/actions/workflow/status/Sumon-Kayal/double-tap-to-refresh/firefox.yml?branch=main&style=flat&label=Firefox%20build
[Firefox build-url]: https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/workflows/firefox.yml
[Firefox]: https://img.shields.io/badge/Firefox-160%2B-FF7139?style=flat&logo=firefoxbrowser&logoColor=white
[Firefox-url]: https://www.mozilla.org/firefox/
[Chromium]: https://img.shields.io/badge/Chromium-152%2B-4285F4?style=flat&logo=chromium&logoColor=white
[Chromium-url]: https://www.chromium.org/
[Privacy]: https://img.shields.io/badge/privacy-local%20only-2E7D32?style=flat
[Privacy-url]: #permissions-and-privacy
[Download button]: https://img.shields.io/badge/Download-GitHub%20Releases-24292F?style=for-the-badge&logo=github&logoColor=white
[Actions button]: https://img.shields.io/badge/Development%20builds-GitHub%20Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white
[JavaScript]: https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black
[JavaScript-url]: https://developer.mozilla.org/docs/Web/JavaScript
[HTML5]: https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white
[HTML5-url]: https://developer.mozilla.org/docs/Web/HTML
[CSS3]: https://img.shields.io/badge/CSS3-663399?style=for-the-badge&logo=css&logoColor=white
[CSS3-url]: https://developer.mozilla.org/docs/Web/CSS
[WebExtensions]: https://img.shields.io/badge/WebExtensions-5B5FC7?style=for-the-badge
[WebExtensions-url]: https://developer.mozilla.org/docs/Mozilla/Add-ons/WebExtensions
[Bash]: https://img.shields.io/badge/Bash-4EAA25?style=for-the-badge&logo=gnubash&logoColor=white
[Bash-url]: https://www.gnu.org/software/bash/
[Python]: https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white
[Python-url]: https://www.python.org/
[Node]: https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white
[Node-url]: https://nodejs.org/
[Playwright]: https://img.shields.io/badge/Playwright-2EAD33?style=for-the-badge
[Playwright-url]: https://playwright.dev/
[Actions]: https://img.shields.io/badge/GitHub%20Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white
[Actions-url]: https://github.com/Sumon-Kayal/double-tap-to-refresh/actions
[Contributors]: https://contrib.rocks/image?repo=Sumon-Kayal/double-tap-to-refresh
[Contributors-url]: https://github.com/Sumon-Kayal/double-tap-to-refresh/graphs/contributors
[Issues-url]: https://github.com/Sumon-Kayal/double-tap-to-refresh/issues
[PR-url]: https://github.com/Sumon-Kayal/double-tap-to-refresh/pulls
