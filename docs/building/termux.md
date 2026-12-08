# Building on Android with Termux

Part of [BUILDING.md](../BUILDING.md). **Maintainer-tested on Android (4 December 2026):** I successfully built the 0.1.1-beta development snapshot locally in Termux and tested the resulting unsigned Firefox XPI in Waterfox and the unpacked Chromium build in Cromite for Android. The extension worked in both browsers. No PC or hosted runner was needed. See [testing results](../TESTING.md#native-termux-build-and-waterfox-and-cromite-tests) for the scope of this verification.

Termux has the GNU `touch`, `tar` and `bash` the scripts want, so no extra setup is needed beyond the packages below.

## 1. Install the tools

To track packages installed specifically for this project, install only Git first if needed to clone, then use the optional [tracked dependency installation and cleanup](../BUILDING.md#tracked-dependency-installation-and-cleanup) mode instead of the manual package-install command below. Packages installed before the tracked build are preserved.

Use the Termux build from F-Droid or GitHub, and run:

```sh
pkg update
pkg install git zip unzip nodejs python
```

`bash`, `tar`, `gzip`, `find` and `sed` are part of Termux already. Check that `node --version` works; the tests pass on
Node 18 and newer.

## 2. Build and test

Work in the Termux home folder (`~`), not in shared storage such as `/sdcard` or `~/storage`: shared storage does not keep
Unix file modes.

The clone command below follows `main`. To build another branch, add `--branch BRANCH_NAME`, replacing `BRANCH_NAME` with the branch you want to test. See [Branching workflow](../CONTRIBUTING.md#branching-workflow) for the active integration cycle. To reproduce a published release, check out its release tag.

```sh
git clone https://github.com/Sumon-Kayal/double-tap-to-refresh.git
cd double-tap-to-refresh
bash scripts/build.sh
node --test
```

For the frozen 0.1.2.1 testing snapshot, use `git clone --branch updateh https://github.com/Sumon-Kayal/double-tap-to-refresh.git` in a directory without an existing checkout. In an existing clean checkout, use `git fetch origin`, `git switch updateh` and `git pull --ff-only` before building. Use `updateh` for final verification builds, not new development; do not commit or merge to it without explicit maintainer approval. The separate `main` branch retains the published Firefox 0.1.2 runtime. Ask the maintainer which branch to use for subsequent development.

To build both diagnostic variants locally (Python 3 required), use `bash scripts/build.sh --debug`. To build both normal and debug variants together, use `bash scripts/build.sh --with-debug`. For one browser, for example `bash scripts/build.sh firefox --debug`. The debug packages go to `dist/debug/`; see [all local build options](../BUILDING.md#local-build-options).

The build creates `chromium/`, `firefox/` and `dist/`; the build guide explains what is in them. `node --test` takes no folder
argument.

For optional local license recovery, ensure `curl` or `wget` and `sha256sum` or `shasum` are installed.
With the bundled root license present, no download is needed. See [BUILDING.md](../BUILDING.md) for recovery behavior and troubleshooting.

For contributions, follow the fork-based setup in [CONTRIBUTING.md](../CONTRIBUTING.md). If you only need a ready-built package, see [Install](../INSTALL.md#install) for GitHub release and test-artifact downloads.


## 3. Get the packages to the browser

Termux files are private to Termux, so copy the packages to your Downloads folder. Run `termux-setup-storage` once and allow
the permission, then:

For version 0.1.2.1, run only the command for each normal browser package you just built:

```sh
cp dist/double-tap-to-refresh-chromium-0.1.2.1-testing.zip ~/storage/downloads/
cp dist/double-tap-to-refresh-firefox-0.1.2.1.xpi ~/storage/downloads/
```

For a debug-only or combined build, create a separate download folder and run only the copy command for each debug variant you just built:

```sh
mkdir -p ~/storage/downloads/dtr-debug
cp dist/debug/double-tap-to-refresh-chromium-debug.zip ~/storage/downloads/dtr-debug/
cp dist/debug/double-tap-to-refresh-firefox-debug.xpi ~/storage/downloads/dtr-debug/
```

Use the filenames printed by your successful build if the version changes. Do not copy a package for an unselected browser or mode: previous files may still be present.

For Chromium, extract the ZIP and load the resulting directory using the browser’s extension manager. For Firefox forks that permit unsigned local installation, select the XPI using their extension manager. How to install it, and which browsers can, is in
the [installation guide](../INSTALL.md#install); in short, official release and Beta Firefox only run signed add-ons, and the `.xpi`
that `build.sh` makes is not signed. The maintainer's [Release workflow](../RELEASES.md#unified-release-workflow) publishes six unsigned/source assets. The signed XPI is obtained from Mozilla and uploaded separately; independent verification remains separate. For normal Firefox use, install from the [public AMO listing](https://addons.mozilla.org/en-US/firefox/addon/double-tap-to-refresh/) or install the [uploaded signed XPI](https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/download/0.1.2-beta/double_tap_to_refresh-0.1.2.xpi) unchanged from the [0.1.2-beta GitHub release](https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/tag/0.1.2-beta). Local unsigned testing does not require AMO submission. For compatible future releases, the separate [Push Mozilla AMO workflow](../RELEASES.md#firefox-signing) handles submission and recovery after explicit maintainer approval.

## Optional: redraw the icons

```sh
pkg install python-pillow
python3 scripts/make-icons.py
```

`pyoxipng` is optional. Without it the icons come out larger than the committed ones, with identical pixels.
