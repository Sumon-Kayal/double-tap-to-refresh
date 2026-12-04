# Releases and automation

[Documentation index](README.md) · [Project home](../README.md)

## Releases and automation

I use three manual workflows in `.github/workflows/`. Open **Actions → workflow → Run workflow** to start one. Nothing runs on a push or pull request. Each runs `node --test` and builds with `scripts/build.sh`.

| Workflow | Use it for | Result |
|---|---|---|
| **Test release** (`test release.yml`) | A quick test of any branch | One download on the run page, kept 3 days: `test-release-bundle.tar.gz` with the Chromium `.zip`, the **unsigned** Firefox `.xpi` and one shared source archive (`source.tar.gz`) |
| **Chromium build** (`chromium.yml`) | Development and release builds | `chromium-<branch>-<mode>-<version>.tar.gz` |
| **Firefox build** (`firefox.yml`) | Development and release builds, signed by Mozilla | `firefox-<branch>-<mode>-<version>.tar.gz` |

The branch always comes from *Use workflow from*. Select `main` for integrated source or the branch you want to test. The status badges track `main`; open the workflow run history for other branches. Chromium build and Firefox build take one optional input, **tag**:

- **Tag empty: development build.** Builds that branch. The archive is the artifact `Chromium-Development` or
  `Firefox-Development` and is deleted after 72 hours. No release is touched.
- **Tag filled: release build.** Builds exactly that tag, whichever branch you started from. The tag must exist and
  already have a published GitHub Release; the workflow adds the package and the archive to that release and never
  creates one or changes its release metadata (existing assets may be replaced). A tag that does not exist, a tag without a release, or a tag selected as the branch stops the run
  before anything is signed.

Each archive holds the package and the source it came from. `<mode>` is `development` or `release`, `<version>` comes from
the browser's manifest, and in `<branch>` any character other than a letter, digit, `.`, `_` or `-` becomes `-`:

```text
firefox-main-release-0.1.1.tar.gz
├── extension/   firefox-signed.xpi   (chromium.zip in the Chromium archive)
└── source/      the committed files of that exact revision, plus .source-date-epoch
```

### Firefox signing

Firefox build is three jobs: *Test, build and lint* (no secrets), *Sign and pack* (the only job that can read
the secrets) and, for a release, *Add to the GitHub Release* (the only job that can write to the repository). The first job
hands the built `firefox/` folder to the signing job as a one-day artifact, and the signing job checks out the same commit,
so a tag that moves in between cannot change what is signed. The downloaded directory is verified against that commit, including its complete license, before the signing credentials are used. Signing is as an unlisted add-on. Add two repository secrets
(Settings, Secrets and variables, Actions): `WEB_EXT_API_KEY` and `WEB_EXT_API_SECRET`, the JWT issuer and JWT secret from
<https://addons.mozilla.org/developers/addon/api/key/>. The Chromium workflow and Test release use no Mozilla signing secrets.

Mozilla signs each version number only once. Before submitting, `scripts/resume-firefox-signing.py` asks Mozilla whether this
version already exists. If it does and its files are identical to this build (Mozilla's own signature files aside), the run
reuses that submission and waits for approval if it is still pending, so an identical retry works. If the files differ, the run
stops and asks you to raise `version` in both manifests; do that whenever the contents change, development builds included.

### Package integrity and reproducibility

Every action is pinned to a commit SHA. The workflow isolates Mozilla credentials in the signing step and repository write access in the release job. The typed tag goes through an environment
variable and is validated first. A source archive comes from `git archive`, so it holds exactly the committed files of that
revision. Before any archive is made, the scripts stop if a committed file's name looks like a key, a token, a credentials
file or an environment file (the list is `secret_like_files` in `scripts/lib.sh`); this is a filename heuristic, not a content-based secret scan. All three workflows check package payloads against committed source using `scripts/verify-package.py`. Only known Mozilla signature entries are permitted as additional files in signed Firefox packages; this is not cryptographic signature verification.
`node --test` checks these rules (`tests/workflows.test.js`, `tests/build.test.js`).

**Reproducible builds:** the same source, build epoch and toolchain give byte-identical unsigned packages because files are sorted and use fixed permissions and timestamps. Reproducing an archive also requires an identical input package; Mozilla signatures are not controlled by the local build.

- Each build records its epoch in `dist/.build-epoch-<browser>`.
- `make-archive.sh` uses that record unless you explicitly set `SOURCE_DATE_EPOCH`. For packages from another build, supply their original epoch.
- The Firefox workflow passes the epoch to the signing job.
- Source archives retain the epoch in `source/.source-date-epoch` (at the root of `source.tar.gz` for Test release), allowing unsigned rebuilds with the same toolchain.

To make the same archive by hand, commit your changes (`make-archive.sh` refuses to run with uncommitted changes, so the
package payload is checked against the committed source), then run:

```sh
bash scripts/build.sh
bash scripts/make-archive.sh <chromium|firefox> <development|release> <branch> <package>
```
