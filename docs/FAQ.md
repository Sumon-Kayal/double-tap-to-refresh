# Frequently asked questions (FAQ)

[Documentation index](README.md) · [Project home](../README.md) · [Install from Mozilla Add-ons](https://addons.mozilla.org/en-US/firefox/addon/double-tap-to-refresh/)

I wrote this guide to answer common questions about Double Tap to Refresh. The public release is Firefox 0.1.2 (GitHub tag 0.1.2-beta). This branch contains 0.1.2.1-testing; features explicitly marked as testing features are not promises about the public build.

## About the extension

### 1. Why did I create Double Tap to Refresh?

I wanted a simple way to reload a webpage without having to reach for the browser toolbar every time. A movable floating button makes that action easier to reach, particularly on touchscreens.

### 2. Why is it useful on Android tablets?

On a larger screen, especially in landscape orientation, the browser toolbar may be far from where you hold the tablet. You can place the refresh button near your thumb or another comfortable spot. It is designed for this kind of use, although I have not established compatibility with every tablet model or orientation.

### 3. Why double-tap instead of single-tap?

A single pointer tap starts the timing ring but does not reload the page. A second tap within the configured interval triggers a refresh. I chose this gesture to reduce accidental reloads.

### 4. Is the extension free and open source?

Yes. I publish the source under the GNU General Public License, version 3 only (GPL-3.0-only). See the [full license](../LICENSE.md) and [license notice](LICENSE-NOTICE.md).

## Installation and compatibility

### 5. Where can I download it?

For ordinary Firefox use, I recommend the [official Mozilla Add-ons listing](https://addons.mozilla.org/en-US/firefox/addon/double-tap-to-refresh/). The [0.1.2-beta GitHub release](https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/tag/0.1.2-beta) contains seven assets, including the [Mozilla-distributed XPI](https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/download/0.1.2-beta/double_tap_to_refresh-0.1.2.xpi). See the [installation guide](INSTALL.md) for the correct package.

### 6. Which browsers are supported?

The current manifests require Firefox 160 or newer (Android and desktop) or Chromium 152 or newer. Chromium on Android also needs a browser that actually supports loading extensions. Firefox Focus does not support extensions. See [compatibility](INSTALL.md#compatibility) and [testing results](TESTING.md) for the supported targets and the limits of my testing.

### 7. Do I need root access, ADB or a developer account?

Not when installing the public extension through Mozilla Add-ons on a compatible Firefox installation. ADB and signing tools are development options, not requirements for ordinary users.

### 8. Can I install the Chromium version on Android?

Only if the Chromium-based Android browser supports extension installation and meets the manifest requirements. The GitHub Chromium ZIP is an unsigned package intended to be extracted and loaded unpacked. Not every Chromium browser on Android supports this. See the [Chromium installation instructions](INSTALL.md#chromium).

### 9. Which Firefox package should I choose?

Use the public Mozilla listing or the matching Mozilla-distributed signed XPI for ordinary installation. Unsigned and debug XPIs are intended for compatible development installations. Do not extract or modify a signed XPI before installing it.

### 10. Will I get updates automatically?

When you install through Mozilla Add-ons, Firefox manages updates according to its own update settings. GitHub downloads and manually loaded Chromium packages are separate distribution routes; check the release page and your browser's installation method for updates.

## Gestures and customization

### 11. How do I move the floating button?

On a touchscreen, press and hold the ball for about 0.4 seconds, then drag it and release it in a comfortable position. The extension saves the position locally. The desktop mouse can start dragging immediately.

### 12. Can I change its size, appearance and timing?

Yes. Open the extension settings to adjust size, transparency, appearance, double-tap timing and edge docking. Published 0.1.2 defaults to Dark, 44 px and 35% background transparency; the 0.1.2.1 testing build defaults to Light, 32 px and 85% background transparency. Both use 350 ms double-tap timing, docking off and an initial position at the right edge, 70% down. Vibration defaults to on where supported in 0.1.2; the newer build removes it from Firefox and keeps it for compatible Chromium devices. The newer language selector defaults to Follow browser; 0.1.2 uses English. Existing saved settings are retained until changed or reset. See [default settings by version](USAGE.md#default-settings-by-version) for the complete comparison.

### 13. What is edge docking?

Docking tucks the ball against the nearer edge and makes it less prominent when idle. Touching, hovering over or focusing it wakes it again. You can turn docking off if you prefer the ball to remain fully visible.

### 14. Can I reset the button without losing my other settings?

Yes. Reset position returns the ball to its starting location. Restore defaults resets the appearance and behavior preferences without clearing the saved position. In the 0.1.2.1 testing build, it also preserves the separate language preference.

### 15. Can I use it with a keyboard or accessibility tools?

You can focus the ball with Tab and press Enter or Space to reload immediately. I have not yet verified all screen-reader gestures or assistive-technology combinations, so please report accessibility problems with the browser and device details.

### 16. Why is vibration unavailable in Firefox?

Standard Firefox removed the Vibration API in version 129. In the 0.1.2.1 testing build, all Firefox-target packages deliberately omit the vibration setting and never activate vibration, including on forks exposing the API. Chromium retains optional vibration where the browser and device support it. Refreshing and dragging do not depend on vibration.

### 17. Can I change the extension's language?

The 0.1.2.1 testing build adds Follow browser and a manual Language menu, with 39 draft locale catalogs representing 38 languages, including all 22 scheduled Indian languages. It includes English fallback and right-to-left settings layouts. Translation completeness is not the same as linguistic accuracy; native-speaker review is still welcome. See [language coverage](USAGE.md#language).

## Privacy and troubleshooting

### 18. Does the extension collect my browsing data?

No. I do not include analytics, advertising, tracking, account registration or external runtime requests. Preferences and position are stored locally. The browser still makes its normal website requests when you refresh a page. See the [privacy policy](PRIVACY.md).

### 19. Why does the extension need permission to access webpages?

The manifests request only the explicit API permission for storage. Content scripts match ordinary HTTP and HTTPS pages so the floating control can appear and work there. This is not browsing-history access. The browser may show site-access warnings because of those content script matches.

### 20. Why does the floating button disappear on some pages?

Browsers restrict extensions on internal settings pages, their extension stores and built-in PDF viewers. Local file URLs are not matched either. Try an ordinary HTTP or HTTPS webpage and check that the extension is enabled and has site access. See [known limitations](SUPPORT.md#known-limitations).

### 21. Can I use it in private browsing?

If your browser supports extensions in private browsing, you must explicitly allow the extension there through the browser's add-on settings. The extension does not grant itself that access.

### 22. What is the difference between normal and debug builds?

Normal packages are for everyday use. The separate unsigned debug packages add a bounded local diagnostic log; the current debug implementation excludes URLs, page content, raw errors, tab IDs and settings values. Disable the normal copy before testing a debug variant to avoid overlapping buttons. See [debug builds](../debug/README.md).

## Development and contributions

### 23. Was Double Tap to Refresh developed using AI?

Yes. I came up with the idea, started working on it before 19 November 2026, and used AI-assisted development to turn it into a working extension. I direct the features, choose the changes, review and test builds, and manage the project and its releases. AI assistance does not replace testing, licensing obligations or my responsibility as maintainer.

### 24. Is the testing branch the same as the published release?

No. The public Firefox 0.1.2 and its seven-asset GitHub release were published on 8 December 2026. The newer 0.1.2.1-testing development snapshot is intended for verification before a future release. The published tag remains fixed; development changes do not change the already released package. The testing source is now integrated into `main`; the former integration branch has been deleted. Further development follows the maintainer-authorized branching workflow. See the [release guide](RELEASES.md) and [testing record](TESTING.md).

### 25. How can I report a bug, suggest a feature or contribute?

Use the [GitHub issues page](https://github.com/Sumon-Kayal/double-tap-to-refresh/issues). Include the browser, extension version, device, installation method and steps to reproduce a problem. Remove personal details before sharing logs or screenshots. I welcome constructive feedback, translation corrections and contributions that follow the [contribution guide](CONTRIBUTING.md).

For more detailed answers, see [usage](USAGE.md), [installation](INSTALL.md), [support](SUPPORT.md) and the [documentation index](README.md).
