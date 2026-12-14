<p align="center">
  <img src="src/icons/icon128.png" alt="Double Tap to Refresh icon" width="96" height="96">
</p>

<h1 align="center">Double Tap to Refresh</h1>

<p align="center">
  A movable, double-tap refresh button for Firefox and Chromium.
</p>

<div align="center">

[![Release][release-badge]][releases]
[![License][license-badge]](LICENSE.md)
[![Test release][test-badge]][test-workflow]
[![Release build][build-badge]][release-workflow]

[![Add to Firefox][amo-badge]][amo]
[![GitHub releases][download-badge]][releases]

[Install](#install) · [Usage](#usage) · [Features](#features) · [Screenshots](#screenshots) · [Documentation](#documentation)

</div>

## About

Double Tap to Refresh is a free and open-source, Android-first browser extension inspired by Xiaomi's MIUI Quick Ball. It places a draggable refresh control on webpages, making it easier to reload without reaching for the browser toolbar. It also supports desktop browsers.

## Install

| Browser | Download and installation |
|---|---|
| Firefox desktop and Android | [Install from Mozilla Add-ons][amo] |
| Chromium desktop and compatible Android browsers | [Download from GitHub][current-release] and [load unpacked](docs/INSTALL.md#chromium) |

The published Firefox version is **0.1.2**. Its [0.1.2-beta GitHub release][current-release] includes seven assets: five installable packages (including diagnostic variants) and two source archives. Official Firefox Release and Beta require signed extensions for permanent installation.

> [!NOTE]
> Mozilla's approval notification, reported by the maintainer on 14 December 2026, confirms that Firefox 0.1.2 passed automated screening and is tentatively approved for public distribution. A subsequent human review may request changes or removal. Independent signed-payload verification remains outstanding.

For unsigned packages, compatible Android browsers and diagnostic builds, read the [installation guide](docs/INSTALL.md).

## Usage

1. Open a regular HTTP(S) webpage.
2. Double-tap the floating button to reload the current page.
3. Press and hold, then drag the button to move it.
4. Open the extension settings to change its appearance and behavior.

Keyboard users can focus the button with Tab and refresh with Enter or Space. See [usage and settings](docs/USAGE.md) for the complete gesture and preference reference.

## Features

- **Quick refresh:** double-tap with a finger, pen or mouse; a single tap shows a countdown ring.
- **Movable button:** remembers its position across reloads, rotation and window resizing.
- **Custom appearance:** adjustable size, transparency, Dark and Light themes, with Liquid Glass in the current development source.
- **Interactive settings:** a draggable preview for practicing gestures without refreshing the settings page.
- **Accessibility:** keyboard activation and optional edge docking.
- **Privacy:** local preferences, no runtime network requests or third-party runtime libraries.

### Current development version

The current source is **0.1.2.1-testing (Firefox 0.1.2.1)**, not the published 0.1.2 package. It adds:

- Automatic browser-language detection and manual language selection, covering 38 languages (39 locale catalogs), including all 22 scheduled Indian languages. Translations remain drafts pending native-speaker and device review.
- Liquid Glass styling; fresh installs and **Restore defaults** use Light, 32 px, 85% background transparency and 350 ms double-tap timing, with docking off.
- Optional vibration on supported Chromium devices, enabled by default where compatible. Firefox-target packages omit vibration and never activate it.
- Storage-race fixes and reduced redundant rendering.

The current per-page scripts total about 46 KB. See the [changelog](docs/CHANGELOG.md) and [testing results](docs/TESTING.md) for details and outstanding checks.

### Default settings by version

| Setting | Published 0.1.2 (0.1.2-beta) | Development 0.1.2.1 (0.1.2.1-testing) |
|---|---|---|
| Appearance | Dark | Light |
| Ball size | 44 px | 32 px |
| Background transparency | 35% | 85% |
| Double-tap timing | 350 ms | 350 ms |
| Edge docking | Off | Off |
| Vibration — Chromium | On where supported | On where supported |
| Vibration — Firefox | Stored preference on; control present but disabled if API unavailable | Control removed; no vibration, even on forks exposing the API |
| Interface language | English; no language selector | Follow browser (English fallback); manual selection available |
| Initial ball position | Right edge, 70% down | Right edge, 70% down |

These are fresh-install defaults. Restore defaults resets the six stored appearance and behavior settings without moving the ball; in 0.1.2.1 it also preserves the separate language selection. Existing saved preferences are retained on update. Reset position is a separate action.

See the [version-by-version settings reference](docs/USAGE.md#default-settings-by-version).

## Screenshots

<p align="center">
  <a href="Screenshots/Screenshot_2026-12-06-17-54-32-050_org.mozilla.fenix.jpg"><img src="Screenshots/Screenshot_2026-12-06-17-54-32-050_org.mozilla.fenix.jpg" alt="Floating refresh button on Wikipedia" width="220"></a>
  <a href="Screenshots/Screenshot_2026-12-06-17-54-44-845_org.mozilla.fenix.jpg"><img src="Screenshots/Screenshot_2026-12-06-17-54-44-845_org.mozilla.fenix.jpg" alt="Firefox Nightly extension menu" width="220"></a>
  <a href="Screenshots/Screenshot_2026-12-06-18-13-11-669_org.mozilla.fenix.jpg"><img src="Screenshots/Screenshot_2026-12-06-18-13-11-669_org.mozilla.fenix.jpg" alt="Appearance settings and live preview" width="220"></a>
</p>

These are original Firefox Nightly Android screenshots of version 0.1.2, captured on 6 December 2026. They do not depict the newer localized settings.

[View the full screenshot gallery](Screenshots/README.md).

## Compatibility

| Property | Value |
|---|---|
| **Version** | 0.1.2.1-testing |
| **Browsers** | Firefox 160+ (desktop and Android), Chromium 152+ |
| **Permissions** | `storage` only. Runs on `http://` and `https://` pages, top frame only. |
| **License** | [GPL-3.0-only](LICENSE.md) |

Chromium on Android requires a browser with extension support. Minimum versions are manifest requirements, not a guarantee of compatibility with every browser fork. Consult the [Android compatibility matrix](docs/TESTING.md#android-browser-testing).

## Build from source

Install the dependencies for your platform from [BUILDING.md](docs/BUILDING.md), then run:

```sh
git clone https://github.com/Sumon-Kayal/double-tap-to-refresh.git
cd double-tap-to-refresh
bash scripts/build.sh
```

The build produces unpacked `firefox/` and `chromium/` directories and unsigned packages in `dist/`. To reproduce the published release, check out the `0.1.2-beta` tag before building.

For prebuilt development packages, use [Test release][test-workflow]. For an isolated signed Firefox test package, use [AMO unlisted test](docs/RELEASES.md#amo-unlisted-test). Signing and release publication are separate manual workflows.

### Testing

With the documented test dependencies installed, run:

```sh
node --test
python3 -m unittest discover -s tests -p 'test_*.py'
```

The Python signing tests also run through the Node suite. See [testing and compatibility](docs/TESTING.md) for recorded results, device checks and remaining verification.

## Documentation

The [documentation index](docs/README.md) is the complete reference for the project.

| Users | Developers |
|---|---|
| [Installation](docs/INSTALL.md) | [Building](docs/BUILDING.md) |
| [Usage and settings](docs/USAGE.md) | [Development](docs/DEVELOPMENT.md) |
| [FAQ](docs/FAQ.md) | [Specification](docs/SPEC.md) |
| [Privacy policy](docs/PRIVACY.md) | [Releases and automation](docs/RELEASES.md) |
| [Support](docs/SUPPORT.md) | [Testing](docs/TESTING.md) |

## Privacy and security

The extension stores preferences locally and does not collect browsing history, analytics or account information. Diagnostic builds are separate and provide an exportable local log. Read the [privacy policy](docs/PRIVACY.md) and [debug-build guide](debug/README.md).

## Contributing

Focused fixes and compatibility reports are welcome. Review [CONTRIBUTING.md](docs/CONTRIBUTING.md) for the branching workflow and testing requirements. Confirm the active integration branch with the maintainer before opening a pull request.

For bugs, feature requests and support, [open an issue][issues].

## Changelog

See [CHANGELOG.md](docs/CHANGELOG.md) for development notes and release history, or browse [GitHub Releases][releases].

## License

Copyright (C) 2026 Sumon Kayal. Licensed under the [GNU General Public License v3.0 only](LICENSE.md). The full license is bundled with every package. See the [license notice](docs/LICENSE-NOTICE.md).

---

[release-badge]: https://img.shields.io/github/v/release/Sumon-Kayal/double-tap-to-refresh?include_prereleases&style=flat
[license-badge]: https://img.shields.io/badge/license-GPL--3.0--only-blue?style=flat
[test-badge]: https://img.shields.io/github/actions/workflow/status/Sumon-Kayal/double-tap-to-refresh/test%20release.yml?branch=main&style=flat&label=test%20release
[build-badge]: https://img.shields.io/github/actions/workflow/status/Sumon-Kayal/double-tap-to-refresh/release.yml?branch=main&style=flat&label=release%20build
[amo-badge]: https://img.shields.io/badge/Add%20to%20Firefox-Mozilla%20Add--ons-FF7139?style=for-the-badge&logo=firefoxbrowser&logoColor=white
[download-badge]: https://img.shields.io/badge/Downloads-GitHub%20Releases-24292F?style=for-the-badge&logo=github&logoColor=white
[amo]: https://addons.mozilla.org/addon/double-tap-to-refresh/
[releases]: https://github.com/Sumon-Kayal/double-tap-to-refresh/releases
[current-release]: https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/tag/0.1.2-beta
[test-workflow]: https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/workflows/test%20release.yml
[release-workflow]: https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/workflows/release.yml
[issues]: https://github.com/Sumon-Kayal/double-tap-to-refresh/issues
