# Development guide

[Documentation index](README.md) · [Project home](../README.md)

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

The 0.1.2.1 testing source was integrated into `main` on 14 December 2026 through [PR #15](https://github.com/Sumon-Kayal/double-tap-to-refresh/pull/15) and [PR #17](https://github.com/Sumon-Kayal/double-tap-to-refresh/pull/17). The former `updateh` branch was removed. The integrated baseline is [`26eaab3`](https://github.com/Sumon-Kayal/double-tap-to-refresh/commit/26eaab396e4d4f5bb32e7e7fce5972041cc9c4ba); the published 0.1.2 runtime remains available from the fixed `0.1.2-beta` tag. Current-source automated and device verification remains necessary before release. See [Branching workflow](CONTRIBUTING.md#branching-workflow).

The preview and page button share the renderer in `src/shared.js`. Light is the fresh-install and Restore defaults look; explicit saved preferences are not migrated. The `DEFAULTS` object is the authoritative source for each revision: the published tag uses Dark, 44 px and 35% background transparency, while the current source uses Light, 32 px and 85%. See [default settings by version](USAGE.md#default-settings-by-version) for the full comparison. Vibration remains a portable boolean preference, but is only active in Chromium. `IS_FIREFOX` is derived from the installed target manifest (Gecko settings or the Firefox background-script layout). Firefox 129+ removed the API; Firefox-target balls do not create the vibration callback and Firefox options omit the vibration row from the visible UI and event bindings. Chromium still detects `navigator.vibrate()` and reflects availability without rewriting saved preferences. Shared source is packaged unchanged for integrity verification; no manifest permission or extra dependency is needed. Liquid Glass retains the internal `glass` setting and uses a neutral RGBA tint, directional inset highlights and slider-dependent blur/saturation. The display name is shared across all 39 options catalogs; Dark and Light are unchanged. Browsers lacking backdrop-filter retain the tint and highlights.

## Building and testing

[BUILDING.md](BUILDING.md) is the single authoritative guide for building, testing and packaging both extensions,
including platform-specific setup, source archives, signing and troubleshooting. The commands below are a quick reference.

### Project layout

```
src/                the extension's code, shared by both browsers (edit here; locale.js and locales.js for translations)
                    _locales/ holds native browser name catalogs; keep names aligned with locales.js
manifests/          chromium.json and firefox.json (browser-specific manifest configuration)
scripts/            build.sh, build-deps.sh, cleanup.sh, make-archive.sh, lib.sh (shared helpers), verify-package.py, package_integrity.py, resume-firefox-signing.py, make-icons.py
tests/              node --test (needs no npm packages, python3 for packaging and signing tests)
                    tests/e2e/run.js is the optional browser test (needs Playwright)
.github/workflows/  test release.yml, release.yml, push_mozilla_AMO.yml, amo-unlisted-test.yml (manual runs only)
.github/ISSUE_TEMPLATE/  bug and feature request templates
.github/pull_request_template.md  contribution review checklist
README.md           project homepage and quick links
docs/               documentation directory
Screenshots/        Android documentation screenshots and gallery (not extension runtime)
debug/              test-only logger, instrumentation hooks and isolated debug builder
docs/README.md      documentation index
docs/INSTALL.md     package downloads, compatibility and installation
docs/USAGE.md       gestures, settings and privacy overview
docs/FAQ.md         frequently asked questions about use, privacy and development
docs/DEVELOPMENT.md development tools, layout and versioning
amo-metadata.json   public AMO listing, version and reviewer notes
docs/RELEASES.md    workflows, signing and reproducibility
docs/TESTING.md     verification history and regression checklist
docs/SUPPORT.md     known limitations and bug reporting
docs/CONTRIBUTING.md contributor setup, testing and pull requests
docs/PRIVACY.md     permissions, local data and network behavior
docs/SPEC.md        technical design specification
docs/BUILDING.md    how to build, test and package it
docs/LICENSE-NOTICE.md copyright notice shown in the extension
docs/building/      linux.md (Ubuntu, Debian, openSUSE, Arch, Fedora), macos.md, windows.md, termux.md
chromium/           built output, load unpacked          (generated, in .gitignore)
firefox/            built output, load or package        (generated, in .gitignore)
dist/               zip, unsigned xpi and build epoch records (generated, in .gitignore)
LICENSE.md          GNU General Public License, version 3 (saved as LICENSE.txt in every build)
source-date-epoch   tracked fallback build timestamp, after Git and archived epoch
docs/CHANGELOG.md   what changed in each version
```

**Local build**

```sh
bash scripts/build.sh [chromium|firefox|all] [--debug|--with-debug]
```

Omit arguments for both normal builds. Add `--debug` for debug-only or `--with-debug` for normal plus debug; either mode accepts a browser selector before the flag. See [local build options](BUILDING.md#local-build-options). Normal generated directories are `chromium/`, `firefox/` and `dist/`; debug packages are isolated in `dist/debug/`. Current normal packages:

| Browser | Package in `dist/` |
|---|---|
| Chromium | `double-tap-to-refresh-chromium-0.1.2.1-testing.zip` |
| Firefox | `double-tap-to-refresh-firefox-0.1.2.1.xpi` (unsigned) |
| Debug Chromium | `debug/double-tap-to-refresh-chromium-debug.zip` |
| Debug Firefox | `debug/double-tap-to-refresh-firefox-debug.xpi` (unsigned) |

Never edit the generated browser folders by hand; the next build overwrites them. They are ignored by Git. If an older commit already tracks them, run `git rm -r --cached chromium firefox` once. Run the scripts with `bash` because a fresh clone may not have the executable bit set. See [BUILDING.md](BUILDING.md) for dependencies and platform setup.

**Tests and development tools**

- `node --test` (no folder argument; checked on Node 18, 20, 22 and 24) runs the unit tests (settings and position maths),
  checks that the two manifests agree, ask for nothing extra and carry a valid version, and checks the build scripts, the
  workflow rules, the Mozilla signing script, the license headers and the size of the per-page script.
- `python3 -m unittest discover -s tests -p 'test_*.py'` runs the separate Python signing tests.
- `tests/docs.test.js` keeps the documentation and the SPEC in step with the code, the manifests, the scripts and the workflows,
  so a change in one that the other does not follow fails the test.
- The tests need `bash`, `zip`, `unzip`, `git`, GNU `tar` and `python3` (the build tests skip themselves when a required tool is missing). The license recovery test additionally needs either `sha256sum` or `shasum`.
- `tests/e2e/run.js` drives the built Chromium extension in a real browser with touch emulation:

  ```sh
  npm install --no-save --package-lock=false playwright && npx playwright install chromium
  bash scripts/build.sh && node tests/e2e/run.js
  ```

  This installs the optional dependency without saving npm package metadata in the repository; keep the working tree clean before running `make-archive.sh`.

- `python3 scripts/make-icons.py` redraws the icons (needs Pillow; with `pip install pyoxipng` they come out about 40% smaller).

### Version numbers

Both manifests resolve the extension name and action title through `__MSG_extensionName__`. Keep `src/_locales/*/messages.json` aligned with the in-page names in `src/locales.js`; the browser selects its catalog independently of the settings preference. Debug builds append `[Debug]` in these native catalogs rather than in the manifest placeholder.

Both manifests carry `"version": "0.1.2.1"`, the number the browsers compare. It must be one to four numbers separated by dots:
addons.mozilla.org accepts nothing else, and Chromium wants plain numbers too. A suffix such as `-beta` therefore can't go in `version`.

Chromium shows the version as `0.1.2.1-testing`; Firefox shows `0.1.2.1`. The testing label comes from `"version_name": "0.1.2.1-testing"` in `manifests/chromium.json`; Firefox has no corresponding field here. `build.sh` names each package using its manifest label, and `node --test` checks both rules.

**Release checklist**

1. Set `version` in both manifests and `version_name` in the Chromium manifest.
2. Update the root README's version table and this guide's displayed browser versions, package names and other version references to match
   the manifests; update the package example in [INSTALL.md](INSTALL.md), the build example in [BUILDING.md](BUILDING.md), and the version-related compatibility claims in the [specification](SPEC.md) if they change.
3. Update [`amo-metadata.json`](../amo-metadata.json) with release-specific notes and any listing/reviewer information that changed. Keep the existing Gecko ID for maintainer updates. Do not submit the same numeric Firefox version to both channels.
4. Document the release in [CHANGELOG.md](CHANGELOG.md), record only verified results in [TESTING.md](TESTING.md), and check the [screenshot gallery](../Screenshots/README.md) for outdated UI or version labels.
5. Commit the changes, review and integrate the release revision, and create the unprefixed tag and its published, non-draft GitHub Release (mark beta releases as pre-releases). Verify unsigned artifacts from the exact tagged commit and publish the six unsigned/source payloads first. Keep the release mutable and reuse the same tag after Mozilla approval; do not create a duplicate or move it.
6. Manually start [Release](RELEASES.md#unified-release-workflow) when ready, select the branch containing the full workflow and tagged commit under *Use workflow from*, and enter the tag. It publishes exactly six unsigned/source assets without Mozilla signing. The seventh asset is the separately obtained Mozilla-signed XPI. Test release is optional for unsigned development and pre-merge verification.
7. For the staged release, add the verified Mozilla-signed XPI to the same GitHub pre-release after approval using [Push Mozilla AMO](RELEASES.md#firefox-signing) with the same tag and listed or unlisted channel as appropriate. If Mozilla review is still pending, follow the [retry guidance](RELEASES.md#firefox-signing) using the same tag and channel. Confirm all seven assets; verify the public AMO listing separately only for `listed` releases. For `unlisted`, confirm the signed self-distribution package instead. Do not record publication or device-test success before verification.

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
