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
[![Download from GitHub][Download button]][Stable-release-url]
[![Development builds][Actions button]][Actions-url]

[0.1.2-beta release][Stable-release-url] · [Install](#install) · [Features](#features) · [Screenshots](#screenshots) · [Documentation](#documentation) · [FAQ](docs/FAQ.md) · [Testing](docs/TESTING.md) · [Contributing](docs/CONTRIBUTING.md)

</div>

I built Double Tap to Refresh to make refreshing webpages easier, especially on Android. Inspired by MIUI Quick Ball, it puts a movable refresh control within easy reach.

> [!NOTE]
> **Development version: 0.1.2.1-testing (Firefox 0.1.2.1). Testing builds only.** The separate public Firefox 0.1.2 is available on [Mozilla Add-ons][Firefox-url] and [GitHub Releases][Stable-release-url]. All seven assets of 0.1.2-beta were published on 8 December 2026 (IST); the [Mozilla-distributed XPI][Stable-xpi-url] was manually uploaded and [Release #4](https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/runs/47999332843) published the other six. Independent signed-payload verification remains separate. The newer testing source is not the released 0.1.2 payload. See [testing results](docs/TESTING.md) and [release automation](docs/RELEASES.md).

| Property | Value |
|---|---|
| **Version** | 0.1.2.1-testing |
| **Browsers** | Firefox 160+ (desktop and Android), Chromium 152+ |
| **Permissions** | `storage` only. Runs on `http://` and `https://` pages, top frame only. |
| **Network** | None at runtime. No analytics, accounts or browsing-history collection. Local builds may recover a missing license over HTTPS. |
| **License** | [GPL-3.0-only](LICENSE.md) |

## 0.1.2.1-testing development highlights

This development version adds browser-driven localization and separates release publication from Mozilla signing, without changing the refresh gestures or permissions:

- Browser-language selection (default: Follow browser) with a manual language menu directly below the live preview and before Appearance, and draft translations across 38 languages (39 locale catalogs), including the 22 scheduled Indian languages. All 39 catalogs contain all 41 messages; the settings title follows the selected language and the browser-managed name follows supported browser UI locales; native-speaker review and device tests are pending. See [language coverage](docs/USAGE.md#language).
- Fresh installs and **Restore defaults** use Light, 32 px, 85% background transparency, 350 ms timing, vibration preference on for compatible Chromium devices (not available in Firefox) and docking off. Liquid Glass remains optional, with a neutral tint, edge highlights and adaptive blur. Existing saved looks remain compatible; language and position have separate controls.
- Final development for 0.1.2.1 is integrated into `updateh` through [PR #14](https://github.com/Sumon-Kayal/double-tap-to-refresh/pull/14). I freeze `updateh` for final verification; the temporary review branch has been removed. The published 0.1.2 tag remains fixed; `main` retains its released runtime and publication records. Neither branch receives further changes without my explicit approval. See [branching workflow](docs/CONTRIBUTING.md#branching-workflow).
- Four manual workflows: Test release, unsigned Release, Push Mozilla AMO and isolated AMO unlisted test. I select the branch and trigger time; no push or pull request automatically starts these workflows. See [release automation](docs/RELEASES.md#releases-and-automation).
- Four local unsigned build variants, including separate diagnostic packages with a bounded exportable local log.
- Seven GitHub release assets in two stages: six unsigned/source payloads first, followed by the separate Mozilla-signed Firefox XPI.
- Storage-race fixes, less redundant floating-ball rendering, opt-in Termux/Debian build-dependency tracking and cleanup, and expanded Android compatibility records. Unsupported Shahmukhi Punjabi falls back to English; Gurmukhi remains available.

See the [changelog](docs/CHANGELOG.md) and [local regression audit](docs/TESTING.md#local-regression-audit-5-december-2026) for the recorded results and remaining checks.

## Install

Download a package from [GitHub Releases][Releases-url] or [development builds][Actions-url]. For the published 0.1.2, install directly from [Mozilla Add-ons][Firefox-url] or download from the [0.1.2-beta release][Stable-release-url].

| Browser | Package | Installation |
|---|---|---|
| Chromium | `chromium.zip` (unsigned, normal build) | [Extract and load unpacked](docs/INSTALL.md#chromium) |
| Chromium debug | `chromium-debug.zip` (unsigned, diagnostic build) | [Extract separately and load unpacked](docs/INSTALL.md#chromium) |
| Firefox | `firefox-unsigned.xpi` (unsigned, normal build) | [Desktop testing](docs/INSTALL.md#firefox-desktop) / [compatible Android installations](docs/INSTALL.md#firefox-for-android) |
| Firefox debug | `firefox-debug.xpi` (unsigned, diagnostic build) | [Desktop testing](docs/INSTALL.md#firefox-desktop) / [compatible Android installations](docs/INSTALL.md#firefox-for-android) |
| Firefox signed | [`double_tap_to_refresh-0.1.2.xpi`][Stable-xpi-url] (published 0.1.2); `firefox-signed.xpi` (future signed releases) | [Desktop](docs/INSTALL.md#firefox-desktop) / [Android](docs/INSTALL.md#firefox-for-android) |

There are five installable packages (two Chromium and three Firefox) plus two source archives. Release uploads six unsigned/source files and the signed Firefox XPI is handled separately. Test release alone includes a downloadable checksum manifest. Official Firefox Release and Beta require a signed XPI for permanent installation. The source archives are buildable source, not installable extensions. See the [installation guide](docs/INSTALL.md).

For browser compatibility testing, Test release bundles four explicitly unsigned packages, with the two normal packages, shared source archive and `SHA256SUMS` at the archive root and the two diagnostic packages in `debug/`. Each of the five payloads has its own SHA-256 digest; debug packages include a local exportable event log. Release publishes six unsigned/source payloads, including `chromium-debug.zip` and `firefox-debug.xpi`, and records their SHA-256 digests in the Actions summary; Push Mozilla AMO independently adds the verified signed Firefox XPI. Build them locally with `bash scripts/build.sh --debug`, or build normal and debug variants together with `bash scripts/build.sh --with-debug`. See [local build options](docs/BUILDING.md#local-build-options) and [Debug builds](debug/README.md). Normal release packages do not include the logger. For a signed Firefox-only development build, I use the separate [AMO unlisted test workflow](docs/RELEASES.md#amo-unlisted-test), which produces an isolated signed test XPI without publishing a release.

## Android compatibility testing

On 5 December 2026 (IST), I reported successful functionality tests on ten Android browsers using their latest installed versions: Waterfox, Cromite, Fennec F-Droid, Iceraven, Vivaldi, Titanium, Firefox, Edge Canary, Lemur Browser and Firefox Nightly. Opera was excluded. See the [compatibility matrix and test scope](docs/TESTING.md#android-browser-testing). The current development revision and debug variants still require package-specific verification.

The [0.1.1-beta testing release](https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/tag/0.1.1-beta) remains available with three manually uploaded packages, including the Mozilla-signed unlisted XPI. The [0.1.2-beta release][Stable-release-url] has all seven assets, including the manually uploaded [Mozilla-distributed XPI][Stable-xpi-url]. [Release #4](https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/runs/47999332843) completed successfully. See the [release checklist](docs/RELEASES.md#release-checklist-012-beta).

## Features

- **Quick refresh:** double-tap with a finger, pen or mouse; a single pointer tap only shows a countdown ring.
- **Movable control:** drag the ball to a convenient position, which is remembered across reloads, rotation and window resizing.
- **Personalized appearance:** adjust size, transparency and Dark, Light or Liquid Glass styling. The 0.1.2.1 defaults are Light, 32 px and 85% transparency, with 350 ms double-tap timing.
- **Interactive settings:** try gestures in a draggable live preview without refreshing the settings page.
- **Optional docking and Chromium vibration:** tuck the ball against the edge in either browser family. Tactile feedback is a Chromium-only feature, subject to device and API support. Firefox packages do not activate vibration or display its setting, even on forks exposing `navigator.vibrate()`. Firefox removed the API in version 129; no additional manifest permission is needed.
- **Keyboard access:** focus the ball with Tab and activate it with Enter or Space.
- **Lightweight and private:** about 45 KB of script per page, no runtime libraries or network requests.

See [Using it](docs/USAGE.md#using-it) for gestures and [Settings](docs/USAGE.md#settings) for configuration.

## Screenshots

I captured these five original screenshots on Firefox Nightly for Android on 6 December 2026 (17:54–18:13 IST), using Double Tap to Refresh 0.1.2. They show the floating refresh button on the Wikipedia homepage, its browser-menu entry and the settings interface, in capture order. They are historical 0.1.2 captures, not screenshots of the localized 0.1.2.1 development build.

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
| [Frequently asked questions](docs/FAQ.md) | Tablet use, installation, privacy and development |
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
[Stable-release-url]: https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/tag/0.1.2-beta
[Stable-xpi-url]: https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/download/0.1.2-beta/double_tap_to_refresh-0.1.2.xpi
[AMO button]: https://img.shields.io/badge/Add%20to%20Firefox-Mozilla%20Add--ons-FF7139?style=for-the-badge&logo=firefoxbrowser&logoColor=white
[Chromium]: https://img.shields.io/badge/Chromium-152%2B-4285F4?style=flat&logo=chromium&logoColor=white
[Chromium-url]: https://www.chromium.org/
[Privacy]: https://img.shields.io/badge/privacy-local%20only-2E7D32?style=flat
[Privacy-url]: docs/PRIVACY.md
[Download button]: https://img.shields.io/badge/Download-GitHub%20Releases-24292F?style=for-the-badge&logo=github&logoColor=white
[Actions button]: https://img.shields.io/badge/Development%20builds-GitHub%20Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white
[Actions-url]: https://github.com/Sumon-Kayal/double-tap-to-refresh/actions
[Issues-url]: https://github.com/Sumon-Kayal/double-tap-to-refresh/issues
