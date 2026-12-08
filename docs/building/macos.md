# Building on macOS

Part of [BUILDING.md](../BUILDING.md). **I haven't tested this on a Mac yet:** I've based this guide on what the scripts need, so tell me
if a step fails.

macOS ships `bash` 3.2 and the BSD versions of `touch` and `tar`. The scripts need `bash` 4 or newer, GNU `touch -d @…`
and GNU `tar --sort`, so install those with [Homebrew](https://brew.sh). `zip` and `unzip` come with macOS.

## 1. Install the tools

```sh
xcode-select --install
brew install bash coreutils gnu-tar node python
```

`xcode-select --install` gives you `git` and the other command line tools (skip it if you already have them, or run
`brew install git`).

## 2. Put the GNU tools first

Add this line to `~/.zprofile`, then open a new Terminal window:

```sh
export PATH="$(brew --prefix)/bin:$(brew --prefix coreutils)/libexec/gnubin:$(brew --prefix gnu-tar)/libexec/gnubin:$PATH"
```

Check that it worked: `bash --version` should say 5, `touch --version` and `tar --version` should say GNU. If `bash` still
says 3.2, the line is not in effect yet.

## 3. Build and test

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


## 4. Try it in a browser

- **Chromium, Chrome, Edge, Brave:** open `chrome://extensions`, turn on Developer mode, choose Load unpacked and pick the
  `chromium/` folder.
- **Firefox:** open `about:debugging#/runtime/this-firefox`, choose Load Temporary Add-on and pick `firefox/manifest.json`.
- **Safari** is not supported.


For diagnostic variants, follow [Load the debug packages](../BUILDING.md#load-the-debug-packages) instead of selecting the normal browser folders. Extract the Chromium debug ZIP or Firefox debug XPI into its own empty directory, and disable the normal extension before testing.

## Optional: web-ext

```sh
npx web-ext lint --source-dir firefox --warnings-as-errors
npx web-ext run --source-dir firefox
```

`web-ext` needs Node 20 or newer, which `brew install node` gives you.
