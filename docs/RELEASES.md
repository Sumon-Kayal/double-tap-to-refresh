# Releases and automation

[Documentation index](README.md) · [Project home](../README.md)

## Releases and automation

I use two full manual workflows and two development workflow registration placeholders in `.github/workflows/`. Open **Actions → workflow → Run workflow** to start one. Nothing runs on a push or pull request. Each full workflow runs `node --test` and builds with `scripts/build.sh` on Node.js 22, using `actions/setup-node` v7.2.0. Release pins `web-ext` 10.9.0 in both its build/lint and signing jobs.

| Workflow | Use it for | Result |
|---|---|---|
| **Test release** (`test release.yml`) | A quick test of any branch | One download on the run page, kept 3 days: `test-release-bundle.tar.gz` with the Chromium `.zip`, the **unsigned** Firefox `.xpi` and one shared source archive (`source.tar.gz`), plus two isolated unsigned packages in `debug/` |
| **Release** (`release.yml`) | Publish both variants together for an existing release tag | Seven release assets; see below |
| **AMO unlisted test** (`amo-unlisted-test.yml`) | Register development branch dispatch | Select `0.1.3-dev` or another branch with the full workflow |
| **Push Mozilla AMO** (`push_mozilla_AMO.yml`) | Register development branch dispatch | Select a branch with the full split signing workflow and compatible tag |

The two registration placeholders on `main` deliberately fail closed without building or using signing credentials. Select the development branch containing the full workflow under *Use workflow from*; the branch's workflow definition is used. The default branch retains its existing combined Release workflow until integration.

The branch always comes from *Use workflow from*. Select `main` for integrated source or the branch you want to test. The status badges track `main`; open the workflow run history for other branches. Test release needs no tag and never publishes a GitHub Release. Use it for development and unsigned testing.

### Debug variants for browser testing

The Test release bundle also contains `debug/double-tap-to-refresh-chromium-debug.zip` and `debug/double-tap-to-refresh-firefox-debug.xpi`. I use these optional test packages to collect local diagnostic events from the browser fleet; the regular packages are unchanged. Open the debug extension settings to refresh, copy, export or clear the bounded log. Reproduce these debug builds locally with `bash scripts/build.sh --debug`, or build normal and debug packages together using `bash scripts/build.sh --with-debug`. The local output is `dist/debug/`. See [Debug builds](../debug/README.md) for installation limitations, privacy and rebuilding. Release uploads the five normal extension/source assets plus the two unsigned debug packages as flat GitHub release assets `chromium-debug.zip` and `firefox-debug.xpi`. Debug packages are never submitted to Mozilla.

### Unified release workflow

I use [Release](https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/workflows/release.yml) to publish both browser variants together. Choose **Run workflow**, select a branch under *Use workflow from*, and enter the required **tag**. Choose **listed** (default) to submit to Mozilla Add-ons (AMO) automatically or recover a matching existing submission, or **unlisted** for self-distribution. GitHub's workflow form accepts the tag as text. Create the tag and its GitHub Release first; the tag must identify a commit reachable from the selected branch. The workflow builds that exact tagged commit, not the latest branch contents. To prevent legacy scripts from ignoring the selected Mozilla channel, the tag must contain the same signing recovery and package integrity helpers as the selected workflow branch revision. Release rejects missing or differing helpers before building or using signing credentials; choose a compatible tag and branch instead of moving an existing release tag.

The workflow runs tests once, builds both variants, lints the normal Firefox build and verifies both normal unsigned payloads against committed source. It builds both debug variants separately from the same committed source and epoch, verifies them against their isolated derived tree, and hands over six unsigned/source files. It creates the source archive once, then copies it to the two requested source filenames because both browsers share the complete repository. A separate signing job verifies the downloaded Firefox directory and signs or reuses a matching Mozilla submission. Only after both jobs succeed does the publish job upload these seven assets:

| Release asset | Purpose |
|---|---|
| `chromium.zip` | Unsigned Chromium extension; extract and load unpacked |
| `chromium-source.tar.gz` | Full tagged source, including the original build epoch |
| `firefox-signed.xpi` | Mozilla-signed Firefox extension from the selected channel |
| `firefox-unsigned.xpi` | Unsigned Firefox extension for compatible development installations |
| `firefox-source.tar.gz` | Same full tagged source as the Chromium archive |
| `chromium-debug.zip` | Unsigned Chromium diagnostic extension; extract separately |
| `firefox-debug.xpi` | Unsigned Firefox diagnostic extension with separate Gecko ID; not AMO-signed |

Chromium distribution is an unsigned ZIP for unpacked installation. I do not plan Microsoft Edge Store publication or self-signed CRX generation; Edge compatibility testing remains supported where unpacked extensions can be loaded. The source archives are byte-identical and each can rebuild the four unsigned normal/debug packages with the same toolchain using `bash scripts/build.sh --with-debug`. The signed Firefox package is retrieved from Mozilla.

Intermediate artifacts `Unified-Unsigned-Files`, `Unified-Firefox-Unsigned-Dir` and `Unified-Firefox-Signed` are kept for one day. The publish job rechecks the tag against the build commit, checks all seven files exist and are nonempty, and uploads to the existing release. It replaces same-named assets when rerun; it does not create or publish a draft release. GitHub asset uploads are not atomic. Use an existing published (non-draft) GitHub Release, marked as a pre-release for beta versions. The build job has `contents: read` and cannot reliably see draft releases ([GitHub release API permissions](https://docs.github.com/en/rest/releases/releases#list-releases)). Review unsigned artifacts through Test release before publishing if needed. Test release remains available for independent unsigned development builds and tests; use Release for publishing both variants.

### Release checklist (0.1.2-beta)

**Current status (8 December 2026, IST):** My [public Mozilla Add-ons (AMO) listing](https://addons.mozilla.org/en-US/firefox/addon/double-tap-to-refresh/) is available for Firefox. The planned [0.1.2-beta GitHub pre-release](https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/tag/0.1.2-beta) and its seven assets remain a separate publication task (the release link works after publication), including verification of the Mozilla-signed Firefox XPI. Do not submit the same numeric version to the unlisted channel.

1. Confirm both manifests use `0.1.2` and Chromium's `version_name` is `0.1.2-beta`. Review [AMO metadata](../amo-metadata.json), including the release notes and reviewer instructions.
2. Create the unprefixed tag `0.1.2-beta` at the reviewed release revision if it does not already exist, and [create its published, non-draft GitHub Release](https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/new?tag=0.1.2-beta&target=main&prerelease=1) marked as a pre-release. Do not create a duplicate `v`-prefixed tag or move an existing tag. Keep release assets mutable so the signed XPI can be added later.
3. **Optional manual stage — if unsigned assets are needed before signed-payload verification:** build and verify the four unsigned packages and source archive from the exact tagged commit, using the same build epoch and toolchain. For example, run Test release from a branch pointing to that commit and confirm the run SHA equals the tag. Extract its bundle, rename the four packages to the asset names above, and copy the identical `source.tar.gz` to `chromium-source.tar.gz` and `firefox-source.tar.gz`. Manually upload these six assets to the GitHub pre-release. Clearly identify Firefox packages as unsigned and debug packages as diagnostic builds. The unified Release workflow cannot publish a partial set because its publish job depends on successful signing.
4. **Publish all seven assets — now that the AMO listing is public:** run **Release** from `main` (or a compatible branch containing the tag), enter `0.1.2-beta` and choose **listed** to retrieve and verify the matching Mozilla-signed XPI. The workflow uploads all seven assets, replacing same-named files. If approval is still pending, retry with the same tag and channel as described below; do not submit the same version unlisted or move the tag. If the approved payload differs from the tagged build, stop and investigate rather than bypass verification.
5. Confirm all seven uploaded assets on the [release page](https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/tag/0.1.2-beta) and verify the version and status separately in Developer Hub. Update the same release description to reflect completion; no new tag or version bump is needed solely because the listing became public.

### Firefox signing

Release has three jobs: *Test, build and lint both extensions* (no signing secrets), *Sign and verify Firefox* (the only job using Mozilla signing secrets) and *Publish all release assets* (the only job with repository write access). The build job hands over the built `firefox/` directory as a one-day artifact; the signing job checks out the same commit and verifies the downloaded directory before using the signing credentials. The default channel is listed: Release submits the Firefox build to AMO when that version is absent, using the existing Gecko ID, the listing metadata and version/reviewer notes in `amo-metadata.json`, and the tagged `firefox-source.tar.gz` as the source upload. No separate Test release run or manual XPI upload is required. Update `amo-metadata.json` for each release; listed submissions apply its listing fields as well as its version fields. Choose unlisted explicitly for self-distribution. Do not submit the same numeric version to both channels. Add two repository secrets (Settings, Secrets and variables, Actions): `WEB_EXT_API_KEY` and `WEB_EXT_API_SECRET`, the JWT issuer and JWT secret from
<https://addons.mozilla.org/developers/addon/api/key/>. Test release uses no Mozilla signing secrets.

Mozilla signs each version number only once. Before submitting, `scripts/resume-firefox-signing.py` asks Mozilla whether this
version already exists. If it does in the selected channel and its files match this build (known signature files and equivalent manifest JSON formatting aside), the run
reuses that submission and waits for approval if it is still pending, so an identical retry works. If the files differ, the run
stops and asks you to raise `version` in both manifests; do that whenever the contents change, development builds included. For a new version, `web-ext sign` submits without waiting for a download, then the recovery script waits for approval and downloads the matching signed XPI. Mozilla controls approval: if it takes longer than the 15-minute polling window, retry the failed jobs while the one-day handoff artifacts remain available, or rerun the entire workflow with the same tag and channel after they expire. Do not bump the version just because review is pending. If AMO requires an account agreement, listing corrections or a source-upload correction, resolve that in the Developer Hub before retrying. A timeout, rejection or payload mismatch prevents GitHub publication. Release runs are serialized so two active Release runs cannot submit the same version concurrently.

### AMO product-page images

The workflow supplies the text metadata and source archive; it does not upload the AMO product-page icon or screenshots. The manifest already bundles browser icons, including [`src/icons/icon128.png`](../src/icons/icon128.png). When Developer Hub exposes the product-page image controls, use the existing icon and fresh, unedited captures of the submitted version. The [documentation gallery](../Screenshots/README.md) contains five original Firefox Nightly Android captures of version 0.1.2 dated 6 December 2026, ordered by capture timestamp and starting with the floating refresh button on Wikipedia. They show the visible interface, not a complete regression test or independent evidence of store publication. The [public listing](https://addons.mozilla.org/en-US/firefox/addon/double-tap-to-refresh/) uses the slug `double-tap-to-refresh`; the existing Gecko ID is unchanged. Review the listing text in `amo-metadata.json` before future submissions so automatic metadata does not undo intentional product-page edits.

### Package integrity and reproducibility

Every action is pinned to a commit SHA. The workflow isolates Mozilla credentials in the signing step and repository write access in the release job. The typed tag goes through an environment
variable and is validated first. A source archive comes from `git archive`, so it holds exactly the committed files of that
revision. Before any archive is made, the scripts stop if a committed file's name looks like a key, a token, a credentials
file or an environment file (the list is `secret_like_files` in `scripts/lib.sh`); this is a filename heuristic, not a content-based secret scan. Both workflows check normal package payloads against committed source using `scripts/verify-package.py`; the debug builder verifies unsigned diagnostic payloads against the isolated instrumented tree derived from that same committed source. Only known Mozilla signature entries are permitted as additional files in signed Firefox packages. Signed Firefox archives may differ in JSON formatting, not manifest content; all other payload files and all unsigned payloads remain byte-checked; this is not cryptographic signature verification.
`node --test` checks these rules (`tests/workflows.test.js`, `tests/build.test.js`).

**Reproducible builds:** the same source, build epoch and toolchain give byte-identical unsigned packages because files are sorted and use fixed permissions and timestamps. Reproducing an archive also requires an identical input package; Mozilla signatures are not controlled by the local build.

- Each build records its epoch in `dist/.build-epoch-<browser>`.
- `make-archive.sh` uses that record unless you explicitly set `SOURCE_DATE_EPOCH`. For packages from another build, supply their original epoch.
- Both workflows use a shared epoch for the unsigned builds and committed source archives.
- The epoch is stored at the root of each workflow-generated source tarball in `.source-date-epoch`, allowing unsigned rebuilds with the same toolchain. The tracked `source-date-epoch` provides the fallback for a non-Git source tree without archived epoch metadata; see [build epoch precedence](BUILDING.md).

The optional local `make-archive.sh` remains available for packaging one browser with its source. It produces `chromium-<branch>-<mode>-<version>.tar.gz` or `firefox-<branch>-<mode>-<version>.tar.gz`, containing `extension/` and `source/` (with `source/.source-date-epoch`). This format is distinct from the two workflows' outputs. The branch is sanitized and truncated to 80 characters. To make a local archive, commit your changes (`make-archive.sh` refuses to run with uncommitted changes, so the
package payload is checked against the committed source), then run:

```sh
bash scripts/build.sh
bash scripts/make-archive.sh <chromium|firefox> <development|release> <branch> <package>
```
