# Installation guide

[Documentation index](README.md) · [Project home](../README.md)

## Quick start

Choose the package for your browser, then follow the matching installation instructions.

| Browser | Package | Installation |
|---|---|---|
| Chromium desktop or compatible Android fork | `chromium.zip` (unsigned, normal) | [Extract and load unpacked](#chromium) |
| Chromium debug (desktop or compatible Android fork) | `chromium-debug.zip` (unsigned, diagnostic) | [Extract separately and load unpacked](#chromium) |
| Firefox | `firefox-unsigned.xpi` (unsigned, normal build) | [Desktop testing](#firefox-desktop) / [compatible Android installations](#firefox-for-android) |
| Firefox debug | `firefox-debug.xpi` (unsigned, diagnostic build) | [Desktop testing](#firefox-desktop) / [compatible Android installations](#firefox-for-android) |
| Firefox signed | [`double_tap_to_refresh-0.1.2.xpi`](https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/download/0.1.2-beta/double_tap_to_refresh-0.1.2.xpi) (published 0.1.2); `firefox-signed.xpi` (future signed releases) | [Desktop](#firefox-desktop) / [Android](#firefox-for-android) |

The complete release contains five installable packages (two Chromium and three Firefox) plus two source archives. Future signed packages follow separate approval and verification. The published 0.1.2-beta already contains all seven assets. Both debug packages are unsigned and intended for diagnostics.

Get packages from [GitHub Releases][Releases-url] when available, or use [Test release](RELEASES.md#releases-and-automation) for unsigned development builds. Install the published 0.1.2 directly from [Mozilla Add-ons](https://addons.mozilla.org/en-US/firefox/addon/double-tap-to-refresh/) or [GitHub](https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/tag/0.1.2-beta); all seven assets are available. Open a normal HTTP(S) webpage and double-tap the floating ball. Press and hold (about 0.4 s) to move it.

## Compatibility

| Browser | Minimum | Build | Notes |
|---|---|---|---|
| Firefox for Android | 160 | `firefox/` | My primary target; see [installation](#firefox-for-android) and [device testing](TESTING.md#android-browser-testing). |
| Firefox desktop | 160 | `firefox/` | Same build. |
| Chromium desktop (Chrome, Edge, Brave, …) | 152 | `chromium/` | |
| Chromium on Android | 152 | `chromium/` | Requires a browser that can load Chrome extensions; see [device testing](TESTING.md#android-browser-testing). |
| Firefox Focus | — | — | Firefox Focus has no extension support. |

The minimums are `strict_min_version` in `manifests/firefox.json` and `minimum_chrome_version` in
`manifests/chromium.json`. Lowering these values alone does not establish compatibility with older browsers; test those builds separately.

## Install

Choose how to get the extension:

| Source | When to use it |
|---|---|
| [Mozilla Add-ons (AMO)](https://addons.mozilla.org/en-US/firefox/addon/double-tap-to-refresh/) | Recommended for public Firefox 0.1.2 |
| [0.1.2-beta GitHub release](https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/tag/0.1.2-beta) | All seven published assets |
| [GitHub Releases][Releases-url] | Published packages, when available |
| [GitHub Actions][Actions-url] | Development builds without a local build environment |
| [Build from source](DEVELOPMENT.md#building-and-testing) | Local development or reproducing a specific revision |

**Choose a unified Release asset**

| Asset | Use |
|---|---|
| `chromium.zip` | Extract and load unpacked in a compatible Chromium browser |
| `firefox-signed.xpi` | Install the Mozilla-signed Firefox package unchanged |
| `firefox-unsigned.xpi` | Temporary testing or compatible unsigned installations only |
| `chromium-source.tar.gz`, `firefox-source.tar.gz` | Identical full source archives for rebuilding either variant; not installable extensions |
| `chromium-debug.zip` | Unsigned diagnostic variant; extract separately for testing |
| `firefox-debug.xpi` | Unsigned diagnostic variant with a separate Gecko ID; compatible development installations only |
| `SHA256SUMS` | Included inside Test release bundles only; not a GitHub Release asset |

For published release assets, compare SHA-256 digests with the GitHub release metadata or Actions summary. For Test release bundles, verify the included checksum manifest after extraction.

The earlier manually published [0.1.1-beta release](https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/tag/0.1.1-beta) uses three different filenames: `c54f0ed0fec84b11a04b-0.1.1.xpi` (Mozilla-signed unlisted), `double-tap-to-refresh-chromium-0.1.1-beta.zip` (unsigned), and `double-tap-to-refresh-firefox-0.1.1-unsigned.xpi`. These are not the seven published 0.1.2-beta assets.

The published [0.1.2-beta release](https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/tag/0.1.2-beta) contains six unsigned/source assets and the manually uploaded [`double_tap_to_refresh-0.1.2.xpi`](https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/download/0.1.2-beta/double_tap_to_refresh-0.1.2.xpi). [Release #4](https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/runs/47999332843) passed. Independent signed-payload verification remains separate. Unsigned Firefox packages are for compatible development installations, not a substitute for a signed XPI on standard Firefox Release or Beta. See [Releases and automation](RELEASES.md#unified-release-workflow).

**Download a test build without a computer**

1. Sign in to GitHub and open the [Test release workflow][Test build-url].
2. Select a completed successful run for your chosen branch using the new checksum bundle format (with `SHA256SUMS` and `-unsigned` package filenames), or, if you have repository permissions, choose **Run workflow**, select a branch containing that workflow revision under *Use workflow from*, and launch it manually. Older runs may have the same bundle name but lack the checksum manifest and use different package filenames; do not apply the following verification instructions to those older bundles.
3. Open its **Artifacts** section and download `test-release-bundle.tar.gz` before it expires.
4. Extract the bundle. From the extracted directory, run `sha256sum -c SHA256SUMS` to verify all five payloads, or compare the individual SHA-256 digests using a checksum utility. Select the normal `-unsigned.zip` or `-unsigned.xpi` package for your browser. For diagnostics, choose the corresponding `-debug-unsigned.zip` or `-debug-unsigned.xpi` file in `debug/`. The shared `source.tar.gz` remains at the archive root for reproducible normal and debug builds.

For local diagnostic packages, see [local build options](BUILDING.md#local-build-options). Debug variants have a separate name and Firefox ID; disable the normal copy before testing so the two extensions do not display overlapping refresh balls.

For a signed Firefox development build, use the [AMO unlisted test workflow](RELEASES.md#amo-unlisted-test). Download `amo-unlisted-test.xpi` from a successful run within three days and install the XPI unchanged using the signed Firefox instructions below. It has a separate add-on ID and does not replace the production extension. Disable other variants before testing. No Mozilla developer account is needed to install the maintainer's signed artifact.

These are development builds, not store releases. The downloads badge counts GitHub release assets, not installations or workflow artifacts.

Chromium packages are unsigned ZIPs intended to be extracted and loaded unpacked. Firefox Release and Beta require a Mozilla-signed XPI; some Android forks permit unsigned local installation.

### Chromium

Choose `chromium.zip` for normal use or `chromium-debug.zip` for diagnostic testing. Both are unsigned ZIPs: extract the selected package into its own directory and load it unpacked. Disable or remove the normal installation before testing the debug variant to avoid duplicate refresh controls. See [Debug builds](../debug/README.md) for diagnostic features and limitations.

Open `chrome://extensions`, turn on **Developer mode**, choose **Load unpacked** and pick the `chromium/` folder
(or the folder you get by unzipping the `.zip` from `dist/`).

### Firefox desktop

For temporary testing, use the generated `firefox/` directory if you built from source. If you downloaded an unsigned XPI instead, extract it into a new, empty folder named `firefox`. The XPI is a ZIP archive; for example, run the following from the directory containing the downloaded test package:

```sh
mkdir firefox
unzip double-tap-to-refresh-firefox-0.1.2.1.xpi -d firefox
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

Prefer installing the published 0.1.2 from [Mozilla Add-ons](https://addons.mozilla.org/en-US/firefox/addon/double-tap-to-refresh/) or download its [signed XPI](https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/download/0.1.2-beta/double_tap_to_refresh-0.1.2.xpi). Otherwise, use the maintainer's `firefox-signed.xpi` from a successful GitHub Release and follow the device installation instructions in step 3 below. You do not need a Mozilla developer account or a new add-on ID for an already signed maintainer release.

Only if you need to sign your own independent build, follow steps 1 and 2 first:

1. The default add-on ID is `double-tap-to-refresh@sumon-kayal`. Use your own unique ID if you are signing an independent copy with your own Mozilla developer account; keep that ID for future updates.
   - From source: edit `browser_specific_settings.gecko.id` in `manifests/firefox.json`, then run `bash scripts/build.sh firefox`.
   - From a downloaded unsigned XPI: extract it into an empty `firefox/` folder as described in [Firefox desktop](#firefox-desktop), then edit `browser_specific_settings.gecko.id` in the extracted manifest at `firefox/manifest.json`. Editing the repository manifest does not alter a downloaded XPI.
2. On the development computer, install `web-ext` with Node.js 20 or newer and npm if it is not already installed. From the directory containing `firefox/`, run:

   ```sh
   npm install --global web-ext@10.9.0
   read -r -p 'Mozilla JWT issuer: ' WEB_EXT_API_KEY
   read -r -s -p 'Mozilla JWT secret: ' WEB_EXT_API_SECRET
   printf '\n'
   export WEB_EXT_API_KEY WEB_EXT_API_SECRET
   web-ext sign --channel=unlisted --source-dir=firefox --no-config-discovery
   unset WEB_EXT_API_KEY WEB_EXT_API_SECRET
   ```

   Enter the keys from your own addons.mozilla.org developer account when prompted in Bash. The secret is not echoed or included in command history. Unset both variables after signing (also after a failed run). This writes a signed `.xpi` to `web-ext-artifacts/`.
   The maintainer's [Push Mozilla AMO workflow](RELEASES.md#firefox-signing) instead defaults to automated **listed** submission, with an explicit **unlisted** option and signing keys stored as GitHub secrets.
3. On the phone: *Settings → About Firefox*, tap the Firefox logo five times to enable the debug menu, then go back to
   Settings, copy or download the XPI from your computer to your phone, and choose **Install extension from file**. (Mozilla's bug tracker says that option needs Android 10 or newer.)

> [!IMPORTANT]
> The `.xpi` from `build.sh` or Test release is **not signed**. Normal permanent installation in Release and Beta Firefox requires a Mozilla-signed XPI; use a signed file unchanged.

#### 3. Firefox Nightly

For unsigned testing in Firefox Nightly on Android, open `about:config` and set `xpinstall.signatures.required` to `false` before following the device installation steps in route 2 (without signing). Select the original unsigned `.xpi` from `dist/` or Test release; do not extract it for this route. See [Mozilla's signing guidance](https://support.mozilla.org/en-US/kb/add-on-signing-in-firefox).

> [!WARNING]
> This preference disables extension signature enforcement for the Nightly profile, not just this add-on. Use a dedicated testing profile or browser installation, install only trusted packages, and restore the preference to `true` after testing. Unsigned extensions may be disabled when enforcement is restored. Release and Beta require signing for normal permanent installation.

[Releases-url]: https://github.com/Sumon-Kayal/double-tap-to-refresh/releases
[Test build-url]: https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/workflows/test%20release.yml
[Actions-url]: https://github.com/Sumon-Kayal/double-tap-to-refresh/actions
