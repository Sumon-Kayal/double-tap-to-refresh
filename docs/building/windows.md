# Building on Windows

Part of [BUILDING.md](../BUILDING.md). **I haven't tested this on Windows yet:** I've based this guide on what the scripts need, so tell
me if a step fails.

The scripts are written for `bash` and GNU tools, which Windows does not have, so build inside WSL (Windows Subsystem for
Linux). PowerShell, `cmd` and Git Bash are not supported: Git Bash does not ship `zip` by default, and the Python signing
tests look for `python3`.

## 1. Install WSL with Ubuntu

In PowerShell, run:

```powershell
wsl --install -d Ubuntu
```

Restart if Windows asks, then open **Ubuntu** from the Start menu and create a user name and password.

## 2. Install the tools and build

For optional package tracking and cleanup inside Ubuntu WSL, see [tracked dependency installation and cleanup](../BUILDING.md#tracked-dependency-installation-and-cleanup).

Inside the Ubuntu window, follow the [Ubuntu section of the Linux guide](linux.md#ubuntu) and then
[Build and test](linux.md#build-and-test). In short:

The clone command below follows `main`. To build another branch, add `--branch BRANCH_NAME`, replacing `BRANCH_NAME` with the branch you want to test. See [Branching workflow](../CONTRIBUTING.md#branching-workflow) for the active integration cycle. To reproduce a published release, check out its release tag.

```sh
sudo apt update
sudo apt install git zip unzip python3 nodejs
git clone https://github.com/Sumon-Kayal/double-tap-to-refresh.git
cd double-tap-to-refresh
bash scripts/build.sh
node --test
```

For the frozen 0.1.2.1 testing snapshot, use `git clone --branch updateh https://github.com/Sumon-Kayal/double-tap-to-refresh.git` in a directory without an existing checkout. In an existing clean checkout, use `git fetch origin`, `git switch updateh` and `git pull --ff-only` before building. Use `updateh` for final verification builds, not new development; do not commit or merge to it without explicit maintainer approval. The separate `main` branch remains frozen with the published Firefox 0.1.2 runtime and release records. Ask the maintainer which branch to use for subsequent development.

To build both diagnostic variants locally (Python 3 required), use `bash scripts/build.sh --debug`. To build both normal and debug variants together, use `bash scripts/build.sh --with-debug`. For one browser, for example `bash scripts/build.sh firefox --debug`. The debug packages go to `dist/debug/`; see [all local build options](../BUILDING.md#local-build-options).

Clone into your Linux home folder (as above), not under `/mnt/c`: the Windows drive is slow from WSL and does not keep Unix
file modes.



For optional local license recovery, ensure `curl` or `wget` and `sha256sum` or `shasum` are installed.
With the bundled root license present, no download is needed. See [BUILDING.md](../BUILDING.md) for recovery behavior and troubleshooting.

For contributions, follow the fork-based setup in [CONTRIBUTING.md](../CONTRIBUTING.md). If you only need a ready-built package, see [Install](../INSTALL.md#install) for GitHub release and test-artifact downloads.

## 3. Try it in a Windows browser

From Windows, the Linux folders are reachable at `\\wsl.localhost\Ubuntu\home\<your user name>\double-tap-to-refresh`.

- **Chrome, Edge, Brave:** open `chrome://extensions`, turn on Developer mode, choose Load unpacked and pick the `chromium`
  folder at that path.
- **Firefox:** open `about:debugging#/runtime/this-firefox`, choose Load Temporary Add-on and pick `firefox\manifest.json` at
  that path.

For diagnostic variants, follow [Load the debug packages](../BUILDING.md#load-the-debug-packages) in WSL to extract the packages into separate directories under the project. From Windows, select `dist\debug\chromium-unpacked` for Chromium or `dist\debug\firefox-unpacked\manifest.json` for a temporary Firefox installation at the WSL path above. Disable the normal extension before loading a debug variant.
