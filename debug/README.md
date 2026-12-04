# Debug builds (development only)

[Release guide](../docs/RELEASES.md) · [Testing guide](../docs/TESTING.md)

I include two **unsigned** debug variants alongside the normal Test release packages, in the bundle's `debug/` directory. Choose the debug package only when troubleshooting. The name ends in `[Debug]`; Firefox has a distinct Gecko ID so it does not replace the official add-on. Chromium may load both unpacked copies, so disable the normal extension when testing to prevent two balls.

Open the debug extension's settings and scroll to **Debug log**. Reproduce the problem, press **Refresh log**, then **Copy** or **Export JSON**. If the browser blocks export or clipboard access, select the JSON text and copy manually. **Clear log** resets the local event buffer. Record the exact browser/version, OS, installation method and reproduction steps separately.

The log retains at most 300 events (UTC timestamp and fixed event label), plus the extension version in the export. It records extension startup, mounting, taps, timing misses, dragging, docking, reload routes and failures, settings actions and vibration availability. No raw errors, URLs, tab IDs, page content, settings values, credentials or remote transmission. Events can be lost during abrupt reloads or extension shutdown; a missing event is not proof that an action did not occur. The logger uses the existing storage permission only.

Rebuild from an extracted full source archive:

```sh
python3 debug/build.py . dist/debug
```

The builder derives a temporary instrumented source tree, fails if a hook no longer matches, builds through the existing build script, and verifies each debug payload against that derived tree. It does not change the production source or package. The ordinary verifier intentionally rejects debug packages when compared with production source. Debug components are included in full source archives but never injected by the normal build or Release workflow. Do not submit these packages to AMO or distribute them as production builds. Official Firefox Release/Beta still enforce signatures; use compatible forks or a temporary development installation for unsigned testing.
