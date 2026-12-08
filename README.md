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
[![Release build][Release build]][Release build-url]

[![Firefox][Firefox]][Firefox-url]
[![Chromium][Chromium]][Chromium-url]
[![Privacy][Privacy]][Privacy-url]

[![Add to Firefox][AMO button]][Firefox-url]
[![Download from GitHub][Download button]][Current-release-url]
[![Development builds][Actions button]][Actions-url]

[0.1.2-beta release][Current-release-url] · [Install](#install) · [Features](#features) · [Screenshots](#screenshots) · [Documentation](#documentation) · [Testing](docs/TESTING.md) · [Contributing](docs/CONTRIBUTING.md)

</div>

I built Double Tap to Refresh to make refreshing webpages easier, especially on Android. Inspired by MIUI Quick Ball, it puts a movable refresh control within easy reach.

> [!NOTE]
> **Current version: 0.1.2-beta (Firefox 0.1.2).** As of 8 December 2026 (IST), my first public [Mozilla Add-ons (AMO) listing][Firefox-url] is available. Firefox users can install directly from AMO. The [0.1.2-beta GitHub release][Current-release-url] is published. All seven release assets are available: the manually uploaded [Mozilla-distributed Firefox XPI][Signed-xpi-url] and six unsigned/source assets published by [Release #4](https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/runs/47999332843). Independent signed-payload verification remains separate. See [testing results](docs/TESTING.md) and [release automation](docs/RELEASES.md).

| Property | Value |
|---|---|
| **Version** | 0.1.2-beta |
| **Browsers** | Firefox 160+ (desktop and Android), Chromium 152+ |
| **Permissions** | `storage` only. Runs on `http://` and `https://` pages, top frame only. |
| **Network** | None at runtime. No analytics, accounts or browsing-history collection. Local builds may recover a missing license over HTTPS. |
| **License** | [GPL-3.0-only](LICENSE.md) |

## 0.1.2-beta highlights

This release improves distribution and testing without changing the production refresh behavior or permissions:

- Public AMO distribution and signed-package integrity checks, with GitHub release uploads independent of Mozilla signing.
- Four local unsigned build variants, including separate diagnostic packages with a bounded exportable local log.
- Seven published GitHub release assets: four unsigned packages, two source archives and the manually uploaded Mozilla-distributed Firefox XPI.
- Expanded Android compatibility records, screenshots and platform build instructions.

See the [changelog](docs/CHANGELOG.md) and [local regression audit](docs/TESTING.md#local-regression-audit-5-december-2026) for the recorded results and remaining checks.

## Install

Install directly from [Mozilla Add-ons (AMO)][Firefox-url] on Firefox desktop or Android, or get a package from the [0.1.2-beta GitHub release][Current-release-url]. See [all releases][Releases-url] or [development builds][Actions-url] for other builds.

| Browser | Package | Installation |
|---|---|---|
| Chromium | `chromium.zip` (unsigned, normal build) | [Extract and load unpacked](docs/INSTALL.md#chromium) |
| Chromium debug | `chromium-debug.zip` (unsigned, diagnostic build) | [Extract separately and load unpacked](docs/INSTALL.md#chromium) |
| Firefox | `firefox-unsigned.xpi` (unsigned, normal build) | [Desktop testing](docs/INSTALL.md#firefox-desktop) / [compatible Android installations](docs/INSTALL.md#firefox-for-android) |
| Firefox debug | `firefox-debug.xpi` (unsigned, diagnostic build) | [Desktop testing](docs/INSTALL.md#firefox-desktop) / [compatible Android installations](docs/INSTALL.md#firefox-for-android) |
| Firefox signed | [`double_tap_to_refresh-0.1.2.xpi`][Signed-xpi-url] (Mozilla-signed package; manually uploaded) | [Desktop](docs/INSTALL.md#firefox-desktop) / [Android](docs/INSTALL.md#firefox-for-android) |

The complete seven-asset release contains five installable packages (two Chromium and three Firefox), plus two source archives. The unified Release workflow publishes six verified unsigned/source assets; I upload the Mozilla-signed XPI separately, after checking its provenance and version. The current signed file is already available; independent payload verification has not been recorded. These are the GitHub release asset names; earlier releases and test bundles may use different filenames. Official Firefox Release and Beta require a signed XPI for permanent installation. The two source archives are buildable source, not installable extensions. See the [installation guide](docs/INSTALL.md) for details.

For browser compatibility testing, Test release includes separate unsigned debug packages with a local exportable event log. The unified Release workflow publishes six assets: four normal unsigned extension/source assets plus `chromium-debug.zip` and `firefox-debug.xpi` (both unsigned). Build them locally with `bash scripts/build.sh --debug`, or build normal and debug variants together with `bash scripts/build.sh --with-debug`. See [local build options](docs/BUILDING.md#local-build-options) and [Debug builds](debug/README.md). Normal release packages do not include the logger.

## Android compatibility testing

On 5 December 2026 (IST), I reported successful functionality tests on ten Android browsers using their latest installed versions: Waterfox, Cromite, Fennec F-Droid, Iceraven, Vivaldi, Titanium, Firefox, Edge Canary, Lemur Browser and Firefox Nightly. Opera was excluded. See the [compatibility matrix and test scope](docs/TESTING.md#android-browser-testing). The current development revision and debug variants still require package-specific verification.

The [0.1.1-beta testing release](https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/tag/0.1.1-beta) is available with three manually uploaded packages, including the Mozilla-signed unlisted XPI. For [0.1.2-beta][Current-release-url], I have published the release and manually uploaded the [Mozilla-distributed XPI][Signed-xpi-url]. [Release #4](https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/runs/47999332843) successfully published the other six assets without replacing it. See the [release checklist](docs/RELEASES.md#release-checklist-012-beta).

## Features

- **Quick refresh:** double-tap with a finger, pen or mouse; a single pointer tap only shows a countdown ring.
- **Movable control:** drag the ball to a convenient position, which is remembered across reloads, rotation and window resizing.
- **Personalized appearance:** adjust size, transparency and Dark, Light or Glass styling.
- **Interactive settings:** try gestures in a draggable live preview without refreshing the settings page.
- **Optional docking and vibration:** tuck the ball against the edge and receive tactile feedback on supported devices.
- **Keyboard access:** focus the ball with Tab and activate it with Enter or Space.
- **Lightweight and private:** about 35 KB of script per page, no runtime libraries or network requests.

See [Using it](docs/USAGE.md#using-it) for gestures and [Settings](docs/USAGE.md#settings) for configuration.

## Screenshots

I captured these five original screenshots on Firefox Nightly for Android on 6 December 2026 (17:54–18:13 IST), using Double Tap to Refresh 0.1.2. They show the floating refresh button on the Wikipedia homepage, its browser-menu entry and the settings interface, in capture order.

<p align="center">
  <a href="Screenshots/Screenshot_2026-12-06-17-54-32-050_org.mozilla.fenix.jpg"><img src="Screenshots/Screenshot_2026-12-06-17-54-32-050_org.mozilla.fenix.jpg" alt="Floating Double Tap to Refresh button on the Wikipedia homepage" width="240"></a>
  <a href="Screenshots/Screenshot_2026-12-06-17-54-44-845_org.mozilla.fenix.jpg"><img src="Screenshots/Screenshot_2026-12-06-17-54-44-845_org.mozilla.fenix.jpg" alt="Double Tap to Refresh in Firefox Nightly's extension menu" width="240"></a>
  <a href="Screenshots/Screenshot_2026-12-06-18-13-11-669_org.mozilla.fenix.jpg"><img src="Screenshots/Screenshot_2026-12-06-18-13-11-669_org.mozilla.fenix.jpg" alt="Appearance settings and live preview (version 0.1.2)" width="240"></a>
</p>

[View all five screenshots](Screenshots/README.md), including behavior settings, reset controls and the GPLv3 license notice.

## Documentation

[Browse the full documentation](docs/README.md).

| Guide | Contents |
|---|---|
| [Installation](docs/INSTALL.md) | Downloads, compatibility and browser-specific steps |
| [Usage and settings](docs/USAGE.md) | Gestures, preferences and privacy |
| [BUILDING.md](docs/BUILDING.md) | Local builds and platform setup |
| [Development](docs/DEVELOPMENT.md) | Project layout, tools and versioning |
| [Releases](docs/RELEASES.md) | CI, signing, packages and reproducibility |
| [Testing](docs/TESTING.md) | Verified results and regression checklist |
| [Support](docs/SUPPORT.md) | Limitations and reporting problems |
| [Specification](docs/SPEC.md) | Architecture and design |
| [Changelog](docs/CHANGELOG.md) | Release history |
| [Privacy policy](docs/PRIVACY.md) | Local data and permissions |

## Contributing

I welcome focused fixes and browser compatibility reports. See [CONTRIBUTING.md](docs/CONTRIBUTING.md) for the branching workflow and test requirements, or [open an issue][Issues-url].

## Changelog

See [CHANGELOG.md](docs/CHANGELOG.md) for release history and development notes.

## License

Copyright (C) 2026 Sumon Kayal. Released under [GPL-3.0-only](LICENSE.md). See the [license notice](docs/LICENSE-NOTICE.md); every package includes the full license offline.

---

<p align="center">
  Built by <a href="https://github.com/Sumon-Kayal">Sumon Kayal</a> · Free and open-source software
</p>

[Release]: https://img.shields.io/github/v/release/Sumon-Kayal/double-tap-to-refresh?include_prereleases&style=flat&logo=github
[Releases-url]: https://github.com/Sumon-Kayal/double-tap-to-refresh/releases
[Current-release-url]: https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/tag/0.1.2-beta
[Downloads]: https://img.shields.io/github/downloads/Sumon-Kayal/double-tap-to-refresh/total?style=flat&logo=github&label=release%20downloads
[License]: https://img.shields.io/badge/license-GPL--3.0--only-blue?style=flat
[License-url]: LICENSE.md
[Stars]: https://img.shields.io/github/stars/Sumon-Kayal/double-tap-to-refresh?style=flat&logo=github
[Stars-url]: https://github.com/Sumon-Kayal/double-tap-to-refresh/stargazers
[Forks]: https://img.shields.io/github/forks/Sumon-Kayal/double-tap-to-refresh?style=flat&logo=github
[Forks-url]: https://github.com/Sumon-Kayal/double-tap-to-refresh/forks
[Test build]: https://img.shields.io/github/actions/workflow/status/Sumon-Kayal/double-tap-to-refresh/test%20release.yml?branch=main&style=flat&label=test%20release
[Test build-url]: https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/workflows/test%20release.yml
[Release build]: https://img.shields.io/github/actions/workflow/status/Sumon-Kayal/double-tap-to-refresh/release.yml?branch=main&style=flat&label=Release%20build
[Release build-url]: https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/workflows/release.yml
[Firefox]: https://img.shields.io/badge/Firefox-160%2B-FF7139?style=flat&logo=firefoxbrowser&logoColor=white
[Firefox-url]: https://addons.mozilla.org/en-US/firefox/addon/double-tap-to-refresh/
[AMO button]: https://img.shields.io/badge/Add%20to%20Firefox-Mozilla%20Add--ons-FF7139?style=for-the-badge&logo=firefoxbrowser&logoColor=white
[Chromium]: https://img.shields.io/badge/Chromium-152%2B-4285F4?style=flat&logo=chromium&logoColor=white
[Chromium-url]: https://www.chromium.org/
[Privacy]: https://img.shields.io/badge/privacy-local%20only-2E7D32?style=flat
[Privacy-url]: docs/PRIVACY.md
[Download button]: https://img.shields.io/badge/Download-0.1.2--beta-24292F?style=for-the-badge&logo=github&logoColor=white
[Actions button]: https://img.shields.io/badge/Development%20builds-GitHub%20Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white
[Actions-url]: https://github.com/Sumon-Kayal/double-tap-to-refresh/actions
[Issues-url]: https://github.com/Sumon-Kayal/double-tap-to-refresh/issues
[Signed-xpi-url]: https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/download/0.1.2-beta/double_tap_to_refresh-0.1.2.xpi
