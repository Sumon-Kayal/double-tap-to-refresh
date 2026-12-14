# Debug builds (development only)

[Release guide](../docs/RELEASES.md) · [Testing guide](../docs/TESTING.md)

I include two **unsigned** debug variants alongside the normal Test release packages, in the bundle's `debug/` directory, named `double-tap-to-refresh-chromium-debug-unsigned.zip` and `double-tap-to-refresh-firefox-debug-unsigned.xpi`. Verify them alongside the other three payloads using `sha256sum -c SHA256SUMS` after extraction. The unsigned Release workflow also uploads the same diagnostic variants to the GitHub release as `chromium-debug.zip` and `firefox-debug.xpi`, without Mozilla signing. Choose the debug package only when troubleshooting. The name ends in `[Debug]`; Firefox has a distinct Gecko ID so it does not replace the official add-on. Chromium may load both unpacked copies, so disable the normal extension when testing to prevent two balls.

Open the debug extension's settings and scroll to **Debug log**. Reproduce the problem, press **Refresh log**, then **Copy** or **Export JSON**. If the browser blocks export or clipboard access, select the JSON text and copy manually. **Clear log** resets the local event buffer. Record the exact browser/version, OS, installation method and reproduction steps separately.

The log retains at most 300 events (UTC timestamp and fixed event label), plus the extension version in the export. It records extension startup, mounting, taps, timing misses, dragging, docking, reload routes and failures, settings actions and vibration availability in Chromium only (Firefox-target builds have no vibration control). No raw errors, URLs, tab IDs, page content, settings values, credentials or remote transmission. Events can be lost during abrupt reloads or extension shutdown; a missing event is not proof that an action did not occur. The logger uses the existing storage permission only.

Build locally from a checkout or extracted full source archive with Python 3 installed:

```sh
bash scripts/build.sh --debug                 # both debug variants only
bash scripts/build.sh firefox --debug          # Firefox debug only
bash scripts/build.sh chromium --debug         # Chromium debug only
bash scripts/build.sh --with-debug             # normal and debug for both
```

Add a browser selector before `--with-debug` to build only that browser in both modes. The default command without flags still builds normal packages only. See [all local build options](../docs/BUILDING.md#local-build-options). Debug packages go to `dist/debug/`; follow [Load the debug packages](../docs/BUILDING.md#load-the-debug-packages) for separate unpacked Chromium and temporary Firefox installation. The lower-level builder remains available as `python3 debug/build.py . dist/debug --browser firefox` (omit `--browser` to build both). It resolves the build epoch from the original source tree. Debug-only mode preserves existing normal packages. Combined mode rebuilds the selected normal packages and then the selected debug packages. Neither mode publishes anything.

The builder derives a temporary instrumented source tree, fails if a hook no longer matches, builds through the existing build script, and verifies each debug payload against that derived tree. It does not change the production source or package. The ordinary verifier intentionally rejects debug packages when compared with production source. Debug components are included in full source archives but never injected into the normal packages or Mozilla signing directory. Release builds the diagnostic packages separately from the same tagged source and epoch. Do not submit these packages to AMO or distribute them as production builds. Official Firefox Release/Beta still enforce signatures; use compatible forks or a temporary development installation for unsigned testing.
