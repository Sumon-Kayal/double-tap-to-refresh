# Building Double Tap to Refresh

I've put the build, test and packaging instructions for both extensions in this single guide. If you only want to use the extension, the
[installation guide](INSTALL.md) has the instructions for downloading and loading a package. The commands are the same everywhere; what differs is how you install the tools, so I've included a separate guide for each
system. For contributions, start with [CONTRIBUTING.md](CONTRIBUTING.md); for development packages without local tools, follow the [installation guide](INSTALL.md#install).

| System | Guide |
|---|---|
| Linux (Ubuntu, Debian, openSUSE, Arch, Fedora) | [docs/building/linux.md](building/linux.md) |
| macOS | [docs/building/macos.md](building/macos.md) |
| Windows (through WSL) | [docs/building/windows.md](building/windows.md) |
| Android (Termux) | [docs/building/termux.md](building/termux.md) |

## What the build does

`bash scripts/build.sh [chromium|firefox|all] [--debug|--with-debug]` (no argument builds both normal variants) takes `src/`, the browser's manifest from
`manifests/` and the root license (normally `LICENSE.md`), and writes:

| Output | What it is |
|---|---|
| `chromium/` | the unpacked Chromium extension: `src/`, `manifests/chromium.json` as `manifest.json`, and the license as `LICENSE.txt` |
| `firefox/` | the same for Firefox, with `manifests/firefox.json` |
| `dist/` | `double-tap-to-refresh-chromium-<label>.zip` and `double-tap-to-refresh-firefox-<label>.xpi` (the `.xpi` is not signed), plus per-browser `.build-epoch-<browser>` metadata |
| `dist/debug/` | Optional separate unsigned debug ZIP/XPI; normal builds do not write here |

The settings page displays a short GPL-3.0-only notice. Its **View full GPLv3 license** link opens the local `LICENSE.txt`,
which is copied unchanged from the complete root license. Never replace the root license with the short notice. Local builds first look for `LICENSE.md`, `LICENSE` or `LICENSE.txt`. If all are missing, the script warns and attempts to download the official GPLv3 plain text from GNU over HTTPS using `curl` (or `wget` if curl is unavailable). It verifies SHA-256 against the original repository license, saves it as `LICENSE.md`, and continues. A failed download (including no internet), missing downloader or checksum tool, or mismatched checksum aborts before packaging. If curl is installed but its download fails, the script aborts; wget is used only if curl is unavailable. An existing empty license fails rather than being overwritten. GitHub Actions still requires a local committed license and never uses this fallback. No network access is needed when a nonempty local license exists or to read the bundled license.

The three output directories are generated: never edit them by hand and never commit them (they are in `.gitignore`). The same source gives
byte-identical unsigned packages with the same build epoch and toolchain, because every file gets one fixed time and the zip is written in sorted order.

## What you need

| Tool | What for |
|---|---|
| `bash` 4 or newer | runs the scripts (macOS ships 3.2; see its guide) |
| GNU `touch` and `tar`, plus `find`, `sed`, `sort` and `gzip` | stamping files and packing archives (macOS and BusyBox systems ship other versions of `touch` and `tar`) |
| `zip` | `scripts/build.sh` |
| `curl` or `wget`, and `sha256sum` or `shasum` | optional local license recovery only |
| `unzip` | the build tests |
| `git` | `scripts/make-archive.sh` and the build tests |
| `node` 18 or newer | the tests (checked on Node 18, 20, 22 and 24; the GitHub workflows use 22); `web-ext` needs Node 20 or newer; Push Mozilla AMO uses `web-ext` 10.9.0 |
| `python3` | debug builds, package payload verification and the signing-script tests; with Pillow, `scripts/make-icons.py` |

To build only normal packages, `bash`, GNU `touch`, `find`, `sed`, `sort` and `zip` are enough. Debug builds also require `python3`. The rest is for the tests, source archives and signing. For recovery of a missing license, the optional downloader and checksum tools listed above are required.

## Build

The default clone below follows `main`. To build development source, add `--branch BRANCH_NAME` to the clone command, replacing `BRANCH_NAME` with the active integration branch or the sub-branch you want to test. See [Branching workflow](CONTRIBUTING.md#branching-workflow) for how integration branches rotate. To reproduce a published release, check out its release tag.

```sh
git clone https://github.com/Sumon-Kayal/double-tap-to-refresh.git
cd double-tap-to-refresh
bash scripts/build.sh
```

For the frozen 0.1.2.1 testing snapshot, use `git clone --branch updateh https://github.com/Sumon-Kayal/double-tap-to-refresh.git` in a directory without an existing checkout. In an existing clean checkout, use `git fetch origin`, `git switch updateh` and `git pull --ff-only` before building. Use `updateh` for final verification builds, not new development; do not commit or merge to it without explicit maintainer approval. The separate `main` branch retains the published Firefox 0.1.2 runtime. Ask the maintainer which branch to use for subsequent development.

Run the scripts with `bash`: a fresh clone may not have the executable bit set, and then `./scripts/build.sh` says
`Permission denied`. The build prints one line per browser, for example
`Built firefox 0.1.2.1 (version 0.1.2.1): firefox/ and dist/double-tap-to-refresh-firefox-0.1.2.1.xpi (… bytes)`.
Build one browser with `bash scripts/build.sh chromium` or `bash scripts/build.sh firefox`.

## Tracked dependency installation and cleanup

The default build never installs or removes system packages. On Termux and Debian-based Linux (including Ubuntu, Debian, Linux Mint and Ubuntu under WSL), I optionally use APT to install missing build and test tools while preserving a local package ledger. Run this before installing build tools manually if you want the new packages tracked. Bash, APT, dpkg-query and the basic system utilities must already work; Git is needed to clone the repository.

```sh
bash scripts/build.sh all --with-debug --install-deps
node --test
bash scripts/cleanup.sh
# Review the preview and then explicitly request removal:
bash scripts/cleanup.sh --apply
```

Append `--install-deps` after the browser/mode arguments. It installs missing Git, zip, unzip, Node.js, Python and standard GNU build utilities using APT, with its normal interactive confirmation. Node.js 18 or newer is required; an older installed executable is refused rather than upgraded automatically. Failed APT preflight checks retain the diagnostic ledger and allow retry; once installation starts, an incomplete ledger still requires manual review. Update package indexes beforehand if necessary; it never runs a system upgrade. The private, Git-ignored `.build-deps/` directory records the full pre-build installed-package snapshot, already-installed required packages, the simulated installation plan and the actual new packages and versions (including dependencies). A later ordinary build leaves that ledger intact. An active ledger must be cleaned before starting another tracked installation; completed ledgers are retained in ignored history directories when starting the next session.

Cleanup previews by default. It only considers packages installed during the recorded transaction, still at the recorded versions, and absent from the original package snapshot. It refuses ambiguous multi-architecture candidates or a removal plan that changes any additional package, and uses neither autoremove nor purge. APT still handles confirmation; forced yes, purge and held/essential-package removal overrides are disabled. An installed Termux Node.js LTS package is recognized without installing the competing Node.js package. If every build dependency was newly installed and nothing else needs it, all recorded new packages can be removed. Pre-existing packages, changed-version packages and unrelated packages are kept. Generated extension files are not deleted. Do not install/remove packages in another terminal during the tracked transaction or cleanup. An interrupted installation without a completed ledger requires manual review; cleanup refuses to guess. Keep the ledger on the same device and user account. macOS, Fedora, Arch and openSUSE retain their manual installation instructions; CI never uses this mode.

## Local build options

| Command | Output |
|---|---|
| `bash scripts/build.sh` | Both normal builds (default) |
| `bash scripts/build.sh chromium` | Normal Chromium only |
| `bash scripts/build.sh firefox` | Normal Firefox only |
| `bash scripts/build.sh --debug` | Both debug builds only |
| `bash scripts/build.sh chromium --debug` | Debug Chromium only |
| `bash scripts/build.sh firefox --debug` | Debug Firefox only |
| `bash scripts/build.sh --with-debug` | Both normal and both debug builds |
| `bash scripts/build.sh chromium --with-debug` | Normal and debug Chromium |
| `bash scripts/build.sh firefox --with-debug` | Normal and debug Firefox |
| `bash scripts/build.sh --help` | Display usage |

`all` may be supplied explicitly before either flag. Place the browser selector before the mode flag. Debug builds use Python 3 and the same source epoch as the normal build; they are derived in a temporary directory and payload-verified there. The debug filenames in `dist/debug/` are `double-tap-to-refresh-chromium-debug.zip` and `double-tap-to-refresh-firefox-debug.xpi`. Extract the debug Chromium ZIP to a separate empty directory for unpacked installation. Use the debug Firefox XPI only where unsigned installation is supported, or extract it for temporary testing. Do not submit debug builds to AMO.

Debug-only mode leaves existing normal packages and unpacked directories untouched. Normal builds leave previously generated debug files untouched; a single-browser build does not remove another browser's old package. Check timestamps/version before installing. See the [debug guide](../debug/README.md) for local logging and export. The Release workflow builds the normal packages and separately derives both unsigned debug packages from committed tagged source at the same build epoch. Only the normal Firefox package is submitted by Push Mozilla AMO. The separate [AMO unlisted test](RELEASES.md#amo-unlisted-test) signs an isolated normal Firefox test variant with its own identity and version; debug packages remain unsigned.

## Run the tests

```sh
node --test
```

Give it no folder argument: `node --test tests/` fails on Node 22 and newer. The tests cover the settings and position
maths, both manifests, the build and archive scripts, the workflow rules, the Mozilla signing script, the license headers,
and whether the README and the guides under `docs/` still match the code. A test that needs a missing tool (`bash`, `zip`, `unzip`, `git`,
`tar`, `python3`) skips itself; the license recovery test also requires either `sha256sum` or `shasum`. The signing tests need `python3`. `tests/e2e/run.js` is an optional browser test that needs
Playwright; see [Testing status](TESTING.md#testing-status) for the recorded verification results and [the manual regression checklist](TESTING.md#manual-regression-checklist) for physical-device checks. Follow [CONTRIBUTING.md](CONTRIBUTING.md#testing) when reporting test results for a contribution.

## Try the build in a browser

- **Chromium, Chrome, Edge, Brave:** open `chrome://extensions`, turn on Developer mode, choose Load unpacked and pick
  the `chromium/` folder.
- **Firefox on the desktop:** open `about:debugging#/runtime/this-firefox`, choose Load Temporary Add-on and pick
  `firefox/manifest.json`.
- **Android:** see [Install](INSTALL.md#install) in the installation guide. Official Release and Beta Firefox only run signed add-ons; unsigned installation in forks depends on their own policies.

### Load the debug packages

Build the selected diagnostic variants first with `bash scripts/build.sh --debug` or `bash scripts/build.sh --with-debug`. Use a new, empty directory for each extraction; if a previous test directory exists, choose a different empty directory instead of merging files.

```sh
mkdir dist/debug/chromium-unpacked
unzip dist/debug/double-tap-to-refresh-chromium-debug.zip -d dist/debug/chromium-unpacked

mkdir dist/debug/firefox-unpacked
unzip dist/debug/double-tap-to-refresh-firefox-debug.xpi -d dist/debug/firefox-unpacked
```

Run only the extraction commands for the browser you built. For Chromium, select `dist/debug/chromium-unpacked` with Load unpacked. For desktop Firefox, choose Load Temporary Add-on in `about:debugging#/runtime/this-firefox` and select `dist/debug/firefox-unpacked/manifest.json`. For Android forks that permit unsigned file installation, use the debug XPI itself rather than extracting it; see [Android installation](INSTALL.md#firefox-for-android). Disable the normal extension before enabling its debug counterpart to avoid overlapping balls. Debug-only builds do not generate the normal browser folders. If downloading from GitHub Release, substitute the release filenames `chromium-debug.zip` and `firefox-debug.xpi` in the commands. For a Test release bundle, use the `debug/double-tap-to-refresh-chromium-debug-unsigned.zip` and `debug/double-tap-to-refresh-firefox-debug-unsigned.xpi` instead.

## Source archives, signing and releases

`bash scripts/make-archive.sh <chromium|firefox> <development|release> <branch> <package>` packs a package together with
the committed source, after checking every payload file with `scripts/verify-package.py`. The package is stored in `extension/` as `chromium.zip`, `firefox-unsigned.xpi` (no Mozilla signature files), or `firefox-signed.xpi` (complete recognized Mozilla signature-file set). Incomplete signature sets are rejected; the input filename is not trusted. The signed filename indicates the presence of signature files, not cryptographic authentication. Obtain signed builds from Mozilla and verify installation through Firefox. The archive needs a git checkout with nothing uncommitted. The GitHub workflows build their own source archives and release bundles rather than invoking `make-archive.sh`; the separate Push Mozilla AMO workflow handles Mozilla signing. See [Releases and automation](RELEASES.md#releases-and-automation). For publishing both browsers together, use the [Release workflow](RELEASES.md#unified-release-workflow) for six unsigned/source payloads, followed independently by [Push Mozilla AMO](RELEASES.md#firefox-signing) for the signed XPI. A separate Test release run is optional. Approval is controlled by Mozilla.

If the script reports uncommitted changes, commit or stash them, then run `bash scripts/build.sh` from the final clean
checkout. Replace the old package with the rebuilt one (sign the rebuilt package again if signing is required), then
rerun `make-archive.sh` with the replacement package. Each successful build records its exact epoch in `dist/.build-epoch-<browser>`. The archive script reads that record unless an explicit `SOURCE_DATE_EPOCH` is supplied; when packaging a package from another build, provide its original epoch explicitly. Each workflow uses a consistent build epoch for their unsigned packages and source archives.

The manual **Test release** workflow produces `test-release-bundle.tar.gz` with four packages named with an `-unsigned` suffix: two normal packages, `source.tar.gz` and `SHA256SUMS` at the archive root, and two debug packages in `debug/`. After extraction, run `sha256sum -c SHA256SUMS` there to verify the five payload files individually. The outer bundle digest is in the Actions summary. The exported filenames differ from the local build filenames; local debug packages remain in `dist/debug/`. Download it from the successful run's Artifacts section before its three-day retention expires; see [Install](INSTALL.md#install). All source archives retain `.source-date-epoch` for unsigned rebuilds with the same toolchain. The verifier rejects missing, extra, duplicate or changed payload files; it permits known Mozilla signature files and equivalent manifest JSON formatting only for signed Firefox archives. Before the Firefox signing job uses Mozilla credentials, it also verifies the downloaded unsigned directory against the checked-out source. It does not validate signatures cryptographically. Workflow summaries report successful payload verification, including the full license. The filename check for committed secrets is a heuristic, not a content scan.

### Unified Release outputs

For a tagged GitHub Release, Release builds and publishes six unsigned/source payloads; Push Mozilla AMO separately verifies and adds the seventh asset, `firefox-signed.xpi`, after approval:

| Asset | Purpose |
|---|---|
| `chromium.zip` | Normal unsigned Chromium ZIP |
| `chromium-source.tar.gz` | Full tagged source archive |
| `firefox-signed.xpi` (generic name; published asset [`double_tap_to_refresh-0.1.2.xpi`](https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/download/0.1.2-beta/double_tap_to_refresh-0.1.2.xpi)) | Normal Firefox XPI signed by Mozilla, uploaded manually for 0.1.2; separate signing workflow for compatible future releases |
| `firefox-unsigned.xpi` | Normal unsigned Firefox XPI |
| `firefox-source.tar.gz` | Identical full tagged source archive |
| `chromium-debug.zip` | Unsigned Chromium diagnostic ZIP |
| `firefox-debug.xpi` | Unsigned Firefox diagnostic XPI, separate Gecko ID |
| `SHA256SUMS` | Test release bundle only; not a published Release asset |

Compare the six release payloads against the GitHub-recorded SHA-256 digests or the workflow summary. Test release bundles instead include their own checksum manifest. Both source archives contain the debug builder and original build epoch. Extract either archive, then run:

```sh
bash scripts/build.sh --with-debug
```

This reproduces the four unsigned packages (with local filenames and debug files in `dist/debug/`) when using the same toolchain. The signed XPI is obtained from Mozilla, not reproduced by a local unsigned build. For normal Firefox use, install from [Mozilla Add-ons](https://addons.mozilla.org/en-US/firefox/addon/double-tap-to-refresh/) or the [published 0.1.2 XPI](https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/download/0.1.2-beta/double_tap_to_refresh-0.1.2.xpi). The [0.1.2-beta release](https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/tag/0.1.2-beta) already has all seven assets; [Release #4](https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/runs/47999332843) successfully published the six unsigned/source files without replacing the manually uploaded signed XPI. Independent signed-payload verification remains separate. Debug payload verification happens in the isolated derived source tree; the ordinary production-source verifier rejects debug variants. The debug XPI is never submitted to AMO. See the [release guide](RELEASES.md#unified-release-workflow).

## Verify a local package

After building from the source archive, run:

```sh
python3 scripts/verify-package.py chromium . dist/double-tap-to-refresh-chromium-0.1.2.1-testing.zip --unsigned
python3 scripts/verify-package.py firefox . dist/double-tap-to-refresh-firefox-0.1.2.1.xpi --unsigned
```

Both commands compare every packaged file against local source, including the full license. The same verifier accepts an unpacked directory instead of a ZIP/XPI. `--unsigned` rejects Mozilla signature entries. This is payload verification, not signature authentication.

For byte-identical unsigned rebuilds, use the supplied `.source-date-epoch` in an extracted source archive and the same toolchain. `SOURCE_DATE_EPOCH` takes precedence, followed by the Git commit time (at the repository root), the archived `.source-date-epoch`, the tracked root `source-date-epoch` (for non-Git source trees), and the fixed last-resort epoch if both files are absent. A malformed selected epoch file aborts the build.

## Redraw the icons

`python3 scripts/make-icons.py` redraws `src/icons/` and needs Pillow (`pip install pillow`; on Debian and Ubuntu use
`sudo apt install python3-pil` or a virtual environment). With `pip install pyoxipng` the PNGs come out about 40% smaller,
which is what is committed.

## When something goes wrong

| What you see | Why | What to do |
|---|---|---|
| `Permission denied` for `./scripts/build.sh` | the script is not marked executable | run `bash scripts/build.sh` |
| `error: the license is missing` | GitHub Actions cannot find a local license | restore the committed license |
| `error: no local license and unable to download it` | local license missing and GNU download failed | connect to the internet or restore `LICENSE.md` |
| `error: the license is empty` | existing license has zero bytes | restore the complete GPLv3 text; recovery does not overwrite an existing file |
| `error: no local license and no downloader` | local license missing and neither curl nor wget installed | install a downloader or restore the license |
| `error: downloaded license does not match` | recovered bytes differ from the pinned SHA-256 | restore the original license manually |
| `error: license recovery requires sha256sum or shasum` | neither checksum utility is installed | install either utility or restore the complete original license |
| `zip: command not found` | `zip` is not installed | install it (see your system's guide) |
| `bad substitution` in `scripts/lib.sh` | `bash` is older than 4 | install a newer `bash` (macOS: see its guide) |
| `touch` or `tar` rejects `-d @…` or `--sort` | BSD or BusyBox tools instead of GNU ones | install GNU coreutils and tar (macOS: see its guide) |
| `node --test tests/` says `Cannot find module` | Node 22 and newer do not expand a folder | run `node --test` with no argument |
| `error: invalid build epoch` | the archive script received a nonnumeric epoch | unset an invalid `SOURCE_DATE_EPOCH`, rebuild the affected browser from clean source to regenerate its epoch record, then archive the rebuilt package; for an older or external package, supply its actual original epoch |
| `error: invalid fallback build epoch in source-date-epoch` | the tracked fallback file contains a nonnumeric or empty timestamp | restore the original `source-date-epoch` from the matching source revision or provide a valid explicit epoch |
| `error: invalid archived build epoch` | the extracted source has an invalid `.source-date-epoch` | re-extract a known-good source archive or supply its actual original `SOURCE_DATE_EPOCH` explicitly |
| `error: the working tree has uncommitted changes` | `make-archive.sh` packs the committed source | [follow the archive recovery steps](#source-archives-signing-and-releases) |
| `error: run this inside a git checkout that has at least one commit` | there is no git history | use a `git clone` |
| `error: these committed files look like secrets or build output` | a committed file has a name like a key or token file | remove it from git |
