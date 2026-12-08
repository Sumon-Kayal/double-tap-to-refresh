# Building on Linux

Part of [BUILDING.md](../BUILDING.md). I've verified the build and test commands below in a fresh clone on Ubuntu. I haven't run the package
installation commands on a fresh install of each distribution, so tell me if a package name is wrong.

Pick your distribution, install the tools, then go to [Build and test](#build-and-test). `bash`, GNU `tar`, `gzip`, `find`,
`sed` and the other basics are already installed on all of them.

For Ubuntu, Debian and Linux Mint, the optional [tracked dependency installation and cleanup](../BUILDING.md#tracked-dependency-installation-and-cleanup) mode records missing packages installed by the build and supports safe cleanup. The following manual installation commands remain available.

## Ubuntu

```sh
sudo apt update
sudo apt install git zip unzip python3 nodejs
```

The tests require Node.js 18 or newer. Check with `node --version` after installing Ubuntu's `nodejs` package.
If it reports an older version, follow the [Node.js installation instructions](https://nodejs.org/en/download) for
Linux to install a current LTS release, then check `node --version` again before running the tests.

## Debian

```sh
sudo apt update
sudo apt install git zip unzip python3 nodejs
```

If `sudo` is not installed, become root with `su -` and run the same lines without `sudo`. Check `node --version`: Debian releases may package different Node versions. The tests require Node 18 or newer. If yours is older, follow the [Node.js installation instructions](https://nodejs.org/en/download) and check again before running tests.

## openSUSE

```sh
sudo zypper install git zip unzip python3 nodejs-default
```

If your release has no `nodejs-default`, run `zypper search nodejs` and install the highest `nodejsNN` package instead.

## Arch

```sh
sudo pacman -S --needed git zip unzip python nodejs
```

## Fedora

```sh
sudo dnf install git zip unzip python3 nodejs
```

## Build and test

The clone command below follows `main`. To build another branch, add `--branch BRANCH_NAME`, replacing `BRANCH_NAME` with the branch you want to test. See [Branching workflow](../CONTRIBUTING.md#branching-workflow) for the active integration cycle. To reproduce a published release, check out its release tag.

```sh
git clone https://github.com/Sumon-Kayal/double-tap-to-refresh.git
cd double-tap-to-refresh
bash scripts/build.sh
node --test
```

For the frozen 0.1.2.1 testing snapshot, use `git clone --branch updateh https://github.com/Sumon-Kayal/double-tap-to-refresh.git` in a directory without an existing checkout. In an existing clean checkout, use `git fetch origin`, `git switch updateh` and `git pull --ff-only` before building. Use `updateh` for final verification builds, not new development; do not commit or merge to it without explicit maintainer approval. The separate `main` branch remains frozen with the published Firefox 0.1.2 runtime and release records. Ask the maintainer which branch to use for subsequent development.

To build both diagnostic variants locally (Python 3 required), use `bash scripts/build.sh --debug`. To build both normal and debug variants together, use `bash scripts/build.sh --with-debug`. For one browser, for example `bash scripts/build.sh firefox --debug`. The debug packages go to `dist/debug/`; see [all local build options](../BUILDING.md#local-build-options).

The build creates `chromium/`, `firefox/` and `dist/`; The build guide explains what is in them. `node --test` takes no folder
argument.

For optional local license recovery, ensure `curl` or `wget` and `sha256sum` or `shasum` are installed.
With the bundled root license present, no download is needed. See [BUILDING.md](../BUILDING.md) for recovery behavior and troubleshooting.

For contributions, follow the fork-based setup in [CONTRIBUTING.md](../CONTRIBUTING.md). If you only need a ready-built package, see [Install](../INSTALL.md#install) for GitHub release and test-artifact downloads.


## Try it in a browser

- **Chromium, Chrome, Edge, Brave:** open `chrome://extensions`, turn on Developer mode, choose Load unpacked and pick the
  `chromium/` folder.
- **Firefox:** open `about:debugging#/runtime/this-firefox`, choose Load Temporary Add-on and pick `firefox/manifest.json`.


For diagnostic variants, follow [Load the debug packages](../BUILDING.md#load-the-debug-packages) instead of selecting the normal browser folders. Extract the Chromium debug ZIP or Firefox debug XPI into its own empty directory, and disable the normal extension before testing.

## Optional: web-ext

`web-ext` checks and runs the Firefox build. It needs Node 20 or newer and npm (Debian and Ubuntu: `sudo apt install npm`;
openSUSE: `npm-default`; Arch, Fedora: `npm`). If your Node is older than 20, install a newer one from <https://nodejs.org>
or with nvm first.

```sh
npx web-ext lint --source-dir firefox --warnings-as-errors
npx web-ext run --source-dir firefox
```
