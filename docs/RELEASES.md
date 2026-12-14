# Releases and automation

[Documentation index](README.md) · [Project home](../README.md)

## Releases and automation

I use two full manual workflows and two development workflow registration placeholders in `.github/workflows/`. Open **Actions → workflow → Run workflow** to start one. Nothing runs on a push or pull request. Each full workflow runs `node --test` and builds with `scripts/build.sh` on Node.js 22, using `actions/setup-node` v7.2.0. Release pins `web-ext` 10.9.0 for Firefox linting only.

| Workflow | Use it for | Result |
|---|---|---|
| **Test release** (`test release.yml`) | A quick test of any branch | One download on the run page, kept 3 days: `test-release-bundle.tar.gz` with the Chromium `.zip`, the **unsigned** Firefox `.xpi` and one shared source archive (`source.tar.gz`), plus two isolated unsigned packages in `debug/` |
| **Release** (`release.yml`) | Publish both variants together for an existing release tag | Six automated release assets; signed XPI uploaded manually |
| **AMO unlisted test** (`amo-unlisted-test.yml`) | Register development branch dispatch | Select `0.1.3-dev` or another branch with the full workflow |
| **Push Mozilla AMO** (`push_mozilla_AMO.yml`) | Register development branch dispatch | Select a branch with the full split signing workflow and compatible tag |

The two registration placeholders on `main` deliberately fail closed without building or using signing credentials. Select the development branch containing the full workflow under *Use workflow from*; the branch's workflow definition is used. The default branch Release workflow publishes unsigned packages and source archives only.

The branch always comes from *Use workflow from*. Select `main` for integrated source or the branch you want to test. The status badges track `main`; open the workflow run history for other branches. Test release needs no tag and never publishes a GitHub Release. Use it for development and unsigned testing.

### Debug variants for browser testing

The Test release bundle also contains `debug/double-tap-to-refresh-chromium-debug.zip` and `debug/double-tap-to-refresh-firefox-debug.xpi`. I use these optional test packages to collect local diagnostic events from the browser fleet; the regular packages are unchanged. Open the debug extension settings to refresh, copy, export or clear the bounded log. Reproduce these debug builds locally with `bash scripts/build.sh --debug`, or build normal and debug packages together using `bash scripts/build.sh --with-debug`. The local output is `dist/debug/`. See [Debug builds](../debug/README.md) for installation limitations, privacy and rebuilding. Release uploads the four normal unsigned extension/source assets plus the two unsigned debug packages as flat GitHub release assets `chromium-debug.zip` and `firefox-debug.xpi`. Debug packages are never submitted to Mozilla.

### Unified release workflow

I use [Release](https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/workflows/release.yml) to publish both browser variants together. Choose **Run workflow**, select a branch under *Use workflow from*, and enter the required **tag**. There is no Firefox channel selection or automated signing. GitHub's workflow form accepts the tag as text. Create the tag and its GitHub Release first; the tag must identify a commit reachable from the selected branch. The workflow builds that exact tagged commit, not the latest branch contents. The tag must remain unchanged through publication.

The workflow runs tests once, builds both variants, lints the normal Firefox build and verifies both normal unsigned payloads against committed source. It builds both debug variants separately from the same committed source and epoch, verifies them against their isolated derived tree, and hands over six unsigned/source files. It creates the source archive once, then copies it to the two requested source filenames because both browsers share the complete repository. After the build job succeeds, the publish job uploads six unsigned/source assets. A seventh, Mozilla-signed XPI is obtained and uploaded manually:

| Release asset | Purpose |
|---|---|
| `chromium.zip` | Unsigned Chromium extension; extract and load unpacked |
| `chromium-source.tar.gz` | Full tagged source, including the original build epoch |
| [`double_tap_to_refresh-0.1.2.xpi`](https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/download/0.1.2-beta/double_tap_to_refresh-0.1.2.xpi) | Current Mozilla-signed Firefox extension; manual upload only (generic name `firefox-signed.xpi`); not produced by Release |
| `firefox-unsigned.xpi` | Unsigned Firefox extension for compatible development installations |
| `firefox-source.tar.gz` | Same full tagged source as the Chromium archive |
| `chromium-debug.zip` | Unsigned Chromium diagnostic extension; extract separately |
| `firefox-debug.xpi` | Unsigned Firefox diagnostic extension with separate Gecko ID; not AMO-signed |

Chromium distribution is an unsigned ZIP for unpacked installation. I do not plan Microsoft Edge Store publication or self-signed CRX generation; Edge compatibility testing remains supported where unpacked extensions can be loaded. The source archives are byte-identical and each can rebuild the four unsigned normal/debug packages with the same toolchain using `bash scripts/build.sh --with-debug`. The signed Firefox package is retrieved from Mozilla.

The intermediate files `Unified-Unsigned-Files` are kept for one day as a one-day artifact. The publish job rechecks the tag against the build commit, checks all six automated files exist and are nonempty, and uploads to the existing release. It replaces only the six same-named automated assets when rerun, preserving any separately uploaded signed XPI, including `double_tap_to_refresh-0.1.2.xpi` or `firefox-signed.xpi`; it does not create or publish a draft release. GitHub asset uploads are not atomic. Use an existing published (non-draft) GitHub Release, marked as a pre-release for beta versions. The build job has `contents: read` and cannot reliably see draft releases ([GitHub release API permissions](https://docs.github.com/en/rest/releases/releases#list-releases)). Review unsigned artifacts through Test release before publishing if needed. Test release remains available for independent unsigned development builds and tests; use Release for publishing both variants.

### Release checklist (0.1.2-beta)

**Mozilla approval notification (reported by the maintainer on 14 December 2026, IST):** Firefox 0.1.2 passed automated screening and is tentatively approved for public distribution. Mozilla may conduct a human review later, request changes or remove the add-on. This notification is separate from independent signed-payload verification, which remains outstanding.

**Current status (8 December 2026, IST):** My [public Mozilla Add-ons (AMO) listing](https://addons.mozilla.org/en-US/firefox/addon/double-tap-to-refresh/) is available for Firefox. The [0.1.2-beta GitHub release](https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/tag/0.1.2-beta) is published (GitHub currently marks it as a regular release, not a pre-release). The tag points to `ebe06be` and the manually uploaded [`double_tap_to_refresh-0.1.2.xpi`](https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/download/0.1.2-beta/double_tap_to_refresh-0.1.2.xpi) is present. All six automated assets were subsequently published by [Release #4](https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/runs/47999332843), and all seven assets are confirmed present. Independent signed-payload verification remains outstanding. Do not submit the same numeric version to the unlisted channel.

1. Confirm both manifests use `0.1.2` and Chromium's `version_name` is `0.1.2-beta`. Review [AMO metadata](../amo-metadata.json), including the release notes and reviewer instructions.
2. The unprefixed tag `0.1.2-beta` and its [published, non-draft GitHub release](https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/tag/0.1.2-beta) already exist. Keep the tag fixed and assets mutable. For future beta releases, prefer the pre-release flag.
3. Completed: [Release #4](https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/runs/47999332843) ran successfully from `main` using the fixed `0.1.2-beta` tag. Both jobs, the tests, package checks, Firefox lint and upload succeeded. No channel menu or Mozilla credentials were needed.
4. The Mozilla-distributed [`double_tap_to_refresh-0.1.2.xpi`](https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/download/0.1.2-beta/double_tap_to_refresh-0.1.2.xpi) is already manually uploaded. Keep the original filename and package unchanged. Verify its embedded version and payload against the tagged source; do not submit the same version to another channel.
5. Completed: all seven assets and their GitHub-recorded sizes and SHA-256 digests were confirmed on the [release page](https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/tag/0.1.2-beta). See [publication record](TESTING.md#github-publication-of-012-beta). Rerunning Release replaces only the six automated files.

### Firefox signing

Release has two jobs: *Test, build and lint both extensions* and *Publish six unsigned and source assets* (the only job with repository write access). Neither job signs or submits to AMO, uses Mozilla API credentials, or downloads the signed XPI. Existing signing tools and separate development workflow registrations remain available for their own purposes.

For the public listing, obtain the exact signed version from [Mozilla Add-ons](https://addons.mozilla.org/en-US/firefox/addon/double-tap-to-refresh/) or Developer Hub. The latest-download endpoint can change to a newer version; confirm the embedded version is the release version before uploading. From the exact tagged checkout, run `python3 scripts/verify-package.py firefox . /path/to/firefox-signed.xpi` to compare the signed payload. This is not independent cryptographic signature verification. If verification fails, investigate rather than uploading a mismatched package. Do not modify the signed XPI. The six automated assets can publish independently of this manual step.

### AMO product-page images

AMO listing metadata, source submission, product-page icons and screenshots are managed separately from Release. The manifest already bundles browser icons, including [`src/icons/icon128.png`](../src/icons/icon128.png). When Developer Hub exposes the product-page image controls, use the existing icon and fresh, unedited captures of the submitted version. The [documentation gallery](../Screenshots/README.md) contains five original Firefox Nightly Android captures of version 0.1.2 dated 6 December 2026, ordered by capture timestamp and starting with the floating refresh button on Wikipedia. They show the visible interface, not a complete regression test or independent evidence of store publication. The [public listing](https://addons.mozilla.org/en-US/firefox/addon/double-tap-to-refresh/) uses the slug `double-tap-to-refresh`; the existing Gecko ID is unchanged. Review the listing text in `amo-metadata.json` before future AMO submissions.

### Package integrity and reproducibility

Every action is pinned to a commit SHA. The workflow does not use Mozilla credentials and isolates repository write access in the publish job. The typed tag goes through an environment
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
