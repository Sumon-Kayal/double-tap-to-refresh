<p align="center">
  <img src="src/icons/icon128.png" alt="Double Tap to Refresh icon" width="96" height="96">
</p>

# Double Tap to Refresh

An Android-first, movable refresh button for Firefox and Chromium, inspired by Xiaomi's MIUI Quick Ball. Double-tap to reload the current page; press and hold to move the button.

[![Release][release-badge]][releases]
[![License][license-badge]](LICENSE.md)
[![Test release][test-badge]][test-workflow]
[![Release build][build-badge]][release-workflow]

[![Add to Firefox][amo-badge]][amo]
[![GitHub releases][download-badge]][releases]

> [!NOTE]
> This branch contains **0.1.2.1-testing (Firefox 0.1.2.1)**, a development snapshot for verification, not the published 0.1.2 payload. The public version is available on [Mozilla Add-ons][amo] and in the [0.1.2-beta release][current-release]. See the [branching policy](docs/CONTRIBUTING.md#branching-workflow) and [testing status](docs/TESTING.md).

## Features

- Double-tap with a finger, pen or mouse to refresh; single taps only show a countdown ring.
- Drag the floating button and retain its position across reloads, rotation and resizing.
- Customize size, transparency and Dark, Light or Liquid Glass styling. Fresh installs and **Restore defaults** use Light, 32 px, 85% background transparency and 350 ms double-tap timing; docking is off.
- Follow the browser language or select a language manually: 38 languages (39 catalogs), including all 22 scheduled Indian languages. Translations are drafts; native-speaker and device review remain pending.
- Try gestures in an interactive settings preview without refreshing the settings page.
- Enable optional edge docking on either browser family. Vibration defaults to on for compatible Chromium devices; Firefox-target packages omit the vibration control and never activate it.
- Focus the button with Tab and activate it with Enter or Space.
- Lightweight: about 46 KB of script per page, with no runtime libraries or network requests.

## Install

| Platform | Installation |
|---|---|
| Firefox desktop and Android (published 0.1.2) | [Add to Firefox][amo] (recommended) |
| Chromium desktop and compatible Android browsers (published 0.1.2) | [Download the ZIP][current-release] and [load unpacked](docs/INSTALL.md#chromium) |
| 0.1.2.1 development and diagnostic builds | [Test release][test-workflow] or [build from source](docs/BUILDING.md) |
| Isolated signed Firefox test build | [AMO unlisted test](docs/RELEASES.md#amo-unlisted-test) |

Firefox version **0.1.2** is publicly available on Mozilla Add-ons. The maintainer-reported Mozilla approval notification confirms that it passed automated screening and is tentatively approved for public distribution; a subsequent human review may request changes or removal.

The [0.1.2-beta release][current-release] has all seven published assets: a signed Firefox XPI, four unsigned normal and diagnostic packages, and two source archives. The current development workflows separate six-asset unsigned release publication from Mozilla signing. Test release includes a checksum manifest for five payloads; signed test builds use a separate add-on ID. See the [installation guide](docs/INSTALL.md) and [release automation](docs/RELEASES.md) for details. Independent signed-payload verification remains outstanding.

## Usage

1. Open a normal HTTP(S) webpage.
2. Double-tap the floating button to reload the page.
3. Press and hold the button, then drag it to a convenient position.
4. Open the extension's settings to customize its appearance and behavior.

See [usage and settings](docs/USAGE.md) for gestures, preferences and accessibility.

## Screenshots

These original Firefox Nightly Android captures show published version 0.1.2 on 6 December 2026, not the localized 0.1.2.1 development snapshot.

<p align="center">
  <a href="Screenshots/Screenshot_2026-12-06-17-54-32-050_org.mozilla.fenix.jpg"><img src="Screenshots/Screenshot_2026-12-06-17-54-32-050_org.mozilla.fenix.jpg" alt="Floating refresh button on Wikipedia" width="220"></a>
  <a href="Screenshots/Screenshot_2026-12-06-17-54-44-845_org.mozilla.fenix.jpg"><img src="Screenshots/Screenshot_2026-12-06-17-54-44-845_org.mozilla.fenix.jpg" alt="Firefox Nightly extension menu" width="220"></a>
  <a href="Screenshots/Screenshot_2026-12-06-18-13-11-669_org.mozilla.fenix.jpg"><img src="Screenshots/Screenshot_2026-12-06-18-13-11-669_org.mozilla.fenix.jpg" alt="Appearance settings and live preview" width="220"></a>
</p>

[View all five original Firefox Nightly Android screenshots](Screenshots/README.md).

## Compatibility

| Property | Value |
|---|---|
| **Version** | 0.1.2.1-testing |
| **Browsers** | Firefox 160+ (desktop and Android), Chromium 152+ |
| **Permissions** | `storage` only. Runs on `http://` and `https://` pages, top frame only. |
| **License** | [GPL-3.0-only](LICENSE.md) |

Chromium on Android requires a browser that supports loading extensions. Minimum versions are manifest requirements, not a guarantee that every browser fork is compatible.

See the [compatibility matrix](docs/TESTING.md#android-browser-testing) for maintainer-reported Android results, the scope of testing and outstanding checks.

## Privacy

The extension makes no runtime network requests and does not collect browsing history, analytics or account information. Preferences are stored locally through the browser's extension storage API. Diagnostic builds are separate and include an exportable local log.

Read the [privacy policy](docs/PRIVACY.md) and [debug-build guide](debug/README.md).

## Documentation

The [documentation index](docs/README.md) contains the complete user and developer guides.

| Guide | Description |
|---|---|
| [Installation](docs/INSTALL.md) | Downloads and browser-specific instructions |
| [Usage](docs/USAGE.md) | Gestures, language and settings |
| [FAQ](docs/FAQ.md) | Common questions and development background |
| [BUILDING.md](docs/BUILDING.md) | Local builds, dependencies and tests |
| [Development](docs/DEVELOPMENT.md) | Repository layout and development workflow |
| [Privacy](docs/PRIVACY.md) | Data and permissions |
| [Releases](docs/RELEASES.md) | Publication, signing and reproducibility |
| [Testing](docs/TESTING.md) | Test evidence and compatibility |
| [Specification](docs/SPEC.md) | Architecture and design |
| [Support](docs/SUPPORT.md) | Troubleshooting and bug reports |

## Contributing

Focused fixes and browser compatibility reports are welcome. Read the [contribution guide](docs/CONTRIBUTING.md) before submitting a pull request, or [open an issue][issues]. The frozen development snapshot is for verification; obtain maintainer approval before further changes.

## Changelog

See the [changelog](docs/CHANGELOG.md) for release history and development notes.

## License

Copyright (C) 2026 Sumon Kayal. Distributed under the [GNU General Public License v3.0 only](LICENSE.md). See the [license notice](docs/LICENSE-NOTICE.md).

[release-badge]: https://img.shields.io/github/v/release/Sumon-Kayal/double-tap-to-refresh?include_prereleases&style=flat
[license-badge]: https://img.shields.io/badge/license-GPL--3.0--only-blue?style=flat
[test-badge]: https://img.shields.io/github/actions/workflow/status/Sumon-Kayal/double-tap-to-refresh/test%20release.yml?branch=main&style=flat&label=test%20release
[build-badge]: https://img.shields.io/github/actions/workflow/status/Sumon-Kayal/double-tap-to-refresh/release.yml?branch=main&style=flat&label=release%20build
[amo-badge]: https://img.shields.io/badge/Add%20to%20Firefox-Mozilla%20Add--ons-FF7139?style=for-the-badge&logo=firefoxbrowser&logoColor=white
[download-badge]: https://img.shields.io/badge/Downloads-GitHub%20Releases-24292F?style=for-the-badge&logo=github&logoColor=white
[amo]: https://addons.mozilla.org/addon/double-tap-to-refresh/
[releases]: https://github.com/Sumon-Kayal/double-tap-to-refresh/releases
[current-release]: https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/tag/0.1.2-beta
[actions]: https://github.com/Sumon-Kayal/double-tap-to-refresh/actions
[test-workflow]: https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/workflows/test%20release.yml
[release-workflow]: https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/workflows/release.yml
[issues]: https://github.com/Sumon-Kayal/double-tap-to-refresh/issues
