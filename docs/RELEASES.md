# Releases and automation

[Documentation index](README.md) · [Project home](../README.md)

## Releases and automation

I use four manual workflows in `.github/workflows/`. Open **Actions → workflow → Run workflow**, choose the branch under *Use workflow from*, provide inputs where required, and click **Run workflow** when I am ready. Nothing runs on a push or pull request. Each full workflow runs `node --test` and builds with Node.js 22. Push Mozilla AMO and AMO unlisted test install pinned `web-ext` 10.9.0 for linting and signing. The four full implementations are on `updateh` (0.1.2.1 testing), now frozen for final verification after PR #14. The separately frozen `main` branch retains the older combined Release workflow and the two fail-closed AMO registration placeholders for the pending Firefox 0.1.2 approval. Choose `updateh` for manual Test release and approved isolated testing; do not change either branch without explicit maintainer approval or use the development payload for the pending submission. A fresh successful Test release of the frozen revision and real-browser checks are still required before declaring the 0.1.2.1 build stable. Branch names are a snapshot, not a restriction.

| Workflow | Purpose |
|---|---|
| **Test release** (`test release.yml`) | Test any branch; `test-release-bundle.tar.gz` kept 3 days, containing two normal unsigned packages, shared `source.tar.gz` and `SHA256SUMS` at the archive root, plus two unsigned debug packages in `debug/` |
| **Release** (`release.yml`) | Publish six unsigned/source payloads and `SHA256SUMS` to an existing release tag, without contacting Mozilla |
| **Push Mozilla AMO** (`push_mozilla_AMO.yml`) | Independently submit or recover the normal Firefox build, verify it against the tag and add only the signed XPI |
| **AMO unlisted test** (`amo-unlisted-test.yml`) | Sign an isolated Firefox test variant from the selected branch; signed `amo-unlisted-test.xpi` artifact kept 3 days, no release tag or publication |

### Test release bundle

The two normal packages, `source.tar.gz` and `SHA256SUMS` are at the root of `test-release-bundle.tar.gz`; the two debug packages are in `debug/`. For the current testing version:

```text
test-release-bundle.tar.gz
├── double-tap-to-refresh-chromium-0.1.2.1-testing-unsigned.zip
├── double-tap-to-refresh-firefox-0.1.2.1-unsigned.xpi
├── source.tar.gz
├── SHA256SUMS
└── debug/
    ├── double-tap-to-refresh-chromium-debug-unsigned.zip
    └── double-tap-to-refresh-firefox-debug-unsigned.xpi
```

Each payload has its own SHA-256 entry, generated from its final exported bytes and archive-relative path. After extracting the bundle, run `sha256sum -c SHA256SUMS` from the extraction directory. The workflow checks the manifest before archiving and records all five digests plus the outer tarball digest in the Actions summary. The manifest is not self-hashed; checksums detect corruption, not publisher authenticity. Local build filenames and published Release asset names do not change.

### AMO unlisted test

For signed testing without creating a GitHub Release, open **AMO unlisted test**, select a trusted branch under *Use workflow from*, and run it without inputs, just like Test release. I use a separate Gecko ID (`double-tap-to-refresh-amo-test@sumon-kayal`) and use the first three components of the Firefox version followed by the workflow run number as the fourth component (for example, `0.1.2.1` with run 42 produces `0.1.2.42`). This supports both three- and four-part source versions without generating an invalid fifth component. Native extension names receive an `[AMO Test]` suffix. Only the temporary derived source is changed; the production and debug IDs, version, runtime, and public listing are untouched. The derived normal Firefox package is linted, submitted only to the unlisted channel, and checked against that derived source. The workflow uses the same existing Mozilla credentials as the main branch Release workflow. A separate signing job checks out the exact workflow commit, independently derives the isolated source, and verifies the downloaded unsigned directory before signing. The intermediate `AMO-Unlisted-Unsigned-Dir` artifact is retained for one day. This is a real unlisted submission, not a simulated signing operation.

Download `amo-unlisted-test.xpi` from the successful run's Artifacts section within 3 days. Disable the production and debug variants before testing to avoid overlapping balls. If approval is pending, re-run the **same** workflow run to recover the same test version; a new run allocates a new version. No tags, GitHub Release assets or public listing are created. GitHub requires a manually dispatched workflow to exist on the default branch before it can be launched in the Actions UI. If the default branch still contains only registration placeholders for AMO unlisted test and Push Mozilla AMO, choose a trusted branch containing the full workflow under *Use workflow from*; the placeholders deliberately fail closed without building or using signing credentials. Until the split workflows are integrated into the default branch, its existing combined Release workflow remains distinct from the development branch's unsigned Release workflow.

### Debug variants for browser testing

The Test release bundle includes `debug/double-tap-to-refresh-chromium-debug-unsigned.zip` and `debug/double-tap-to-refresh-firefox-debug-unsigned.xpi`. Release also publishes the two debug packages. They use local diagnostic events and a distinct Firefox ID, with no additional permissions. See [Debug builds](../debug/README.md). Build locally with `bash scripts/build.sh --debug` or `bash scripts/build.sh --with-debug`. Debug packages are never submitted to Mozilla.

### Unified release workflow

The name of this section is retained for existing links. I now publish using two independent workflows. Both explicitly check for an existing published, non-draft GitHub Release before building and again before publication, with a **tag** pointing to a commit reachable from the branch selected under *Use workflow from*. Mark beta releases as pre-releases, keep assets mutable, and never move a release tag.

Run **Release** first. Its jobs, *Test and build unsigned extensions* and *Publish unsigned release assets*, test and build the exact tagged commit, verify both normal unsigned packages and isolated debug packages, and upload six payloads plus their checksum manifest without signing credentials:

| Release asset | Purpose |
|---|---|
| `chromium.zip` | Normal unsigned Chromium extension |
| `chromium-debug.zip` | Unsigned Chromium diagnostics |
| `firefox-unsigned.xpi` | Normal unsigned Firefox extension |
| `firefox-debug.xpi` | Unsigned Firefox diagnostics |
| `chromium-source.tar.gz` | Full tagged source and build epoch |
| `firefox-source.tar.gz` | Byte-identical copy of the same full source |
| `SHA256SUMS` | Individual SHA-256 checksums for the six unsigned/source payloads |
| `firefox-signed.xpi` | Added separately by Push Mozilla AMO after approval |

Release creates the source archive once, copies it to both filenames, and hands over `Release-Unsigned-Files`, kept for one day. Publication rechecks the tag, checks each file is nonempty, regenerates the canonical six-entry checksum manifest from the downloaded payloads and refuses any mismatch before uploading seven assets (six payloads plus `SHA256SUMS`). Rerunning Release replaces those seven same-named assets but never the signed XPI. Download the six payloads and `SHA256SUMS` to the same directory and run `sha256sum -c SHA256SUMS`. The two identical source archives intentionally have the same digest, with separate filename entries. The manifest does not include itself or the separately signed Firefox XPI. GitHub asset uploads are not atomic. The draft and tag checks are best-effort immediately before publication; do not edit the release or move its tag while a publication run is active, because GitHub does not provide a conditional asset upload tied to those checks. No draft release creation, tag movement, Edge Store publication or self-signed CRX is attempted.

### Release checklist (0.1.2-beta)

Firefox 0.1.2 is awaiting official AMO review as reported on 6 December 2026. The current development manifests use `0.1.2.1` (Chromium label `0.1.2.1-testing`) for testing only; this does not change the pending 0.1.2 submission. On 7 December, GitHub listed only the published `0.1.1-beta` release, and the `0.1.2-beta` ref could not be resolved. I must identify the exact previously reviewed 0.1.2 source before creating its tag and release; do not tag the testing snapshot as 0.1.2. For any release, create the published non-draft GitHub pre-release at the reviewed tag, run Release for the initial seven assets (six payloads plus `SHA256SUMS`), then run Push Mozilla AMO with the same tag and appropriate channel. An already-submitted 0.1.2 must be recovered using the matching listed channel, not resubmitted with changed runtime files. For the frozen 0.1.2 release, select `updateh` and the existing `0.1.2-beta` tag with `listed` only after independently confirming the exact submitted source. The legacy recovery exception accepts only the known frozen verifier and manifest blobs with matching recovery and integrity helpers; it never creates a replacement Mozilla submission. Other incompatible tags remain rejected. Tests executed from an older tag apply to that tag's source. Confirm all eight assets and the public listing separately.

### Firefox signing

I reuse the existing repository secrets `WEB_EXT_API_KEY` and `WEB_EXT_API_SECRET`, matching the main branch Release workflow. I intentionally retain manual dispatch from any branch containing the full workflow, without an environment restriction, for my development and release workflow. I decide when to trigger each run and which branch to select. The two CodeAnt credential findings in PR #13 were accepted as residual risk, not dismissed as false positives. This flexibility is a maintainer decision, not a security mitigation. Dispatch signing only from a trusted, reviewed branch. Separate jobs and step-scoped credentials reduce accidental exposure but cannot protect repository secrets from a malicious workflow or signing helper on a branch with write access. For a stronger boundary, migrate the same secret names to a protected GitHub environment restricted to reviewed branches, configure both signing workflows (and any remaining legacy signing workflow) to use that environment, and remove the repository/organization-level copies. No secret renaming is required.


Run **Push Mozilla AMO** using the same existing release tag. Its jobs are *Test, build and lint Firefox*, *Sign and verify Firefox*, and *Publish signed Firefox asset*. It rebuilds only the normal Firefox package and the full tagged source independently of Release; it never downloads unsigned-release artifacts from another run. `AMO-Firefox-Source`, `AMO-Firefox-Unsigned-Dir` and `AMO-Firefox-Signed` are kept for one day. The signing job checks out the verified commit and verifies the downloaded unsigned directory from its one-day artifact before exposing credentials. It rejects tags with different recovery, integrity or package-verification helpers, except the narrowly scoped frozen 0.1.2 listed recovery path described above. It defaults to listed submission using the tag's `amo-metadata.json` and source archive, and allows unlisted only explicitly for compatible releases. Final signed-package verification uses the verifier and integrity module from the exact selected workflow commit, extracted to a temporary directory, so the tagged source stays unchanged and the newer signature-file classification applies to the frozen package too. Both signing workflows use the existing repository secrets `WEB_EXT_API_KEY` and `WEB_EXT_API_SECRET` from <https://addons.mozilla.org/developers/addon/api/key/>; neither Release nor Test release accesses them.

The recovery helper compares the existing submission's version, distribution channel and payload against the tagged source. For compatible new releases, if absent it submits once, then polls for approval for up to 15 minutes. For the frozen legacy recovery path, a missing submission instead stops with an error; verify it in Developer Hub rather than creating a replacement. If pending, retry Push Mozilla AMO using the same tag and channel; no version bump is needed solely because approval is delayed. Never switch a pending listed version to unlisted. A timeout, rejection or payload mismatch blocks only the signed asset. Unsigned/source assets remain available. After approval the workflow verifies the payload again, requires the complete recognized signature-file set (not cryptographic authentication), and publishes only `firefox-signed.xpi`. It leaves the six unsigned/source payloads and their `SHA256SUMS` untouched; an existing identical signed asset is accepted, and a differing signed asset is rejected rather than overwritten. This is payload comparison, not independent cryptographic signature verification.

### AMO product-page images

The workflow supplies the text metadata and source archive; it does not upload the AMO product-page icon or screenshots. The manifest already bundles browser icons, including [`src/icons/icon128.png`](../src/icons/icon128.png). When Developer Hub exposes the product-page image controls, use the existing icon and fresh, unedited captures of the submitted version. The [documentation gallery](../Screenshots/README.md) contains five original Firefox Nightly Android captures of version 0.1.2 dated 6 December 2026, ordered by capture timestamp and starting with the floating refresh button on Wikipedia. They show the visible interface, not a complete regression test or proof of a live listing. The planned public listing slug is `double-tap-to-refresh` (subject to availability); the existing Gecko ID is unchanged. Review the listing text in `amo-metadata.json` before future submissions so automatic metadata does not undo intentional product-page edits.

### Package integrity and reproducibility

Every action is pinned to a commit SHA. The workflow isolates Mozilla credentials in the signing step and repository write access in the release job. The typed tag goes through an environment
variable and is validated first. A source archive comes from `git archive`, so it holds exactly the committed files of that
revision. Before any archive is made, the scripts stop if a committed file's name looks like a key, a token, a credentials
file or an environment file (the list is `secret_like_files` in `scripts/lib.sh`); this is a filename heuristic, not a content-based secret scan. The three release workflows check normal package payloads against committed source using `scripts/verify-package.py`; the debug builder verifies unsigned diagnostic payloads against the isolated instrumented tree derived from that same committed source. Only known Mozilla signature entries are permitted as additional files in signed Firefox packages. Signed Firefox archives may differ in JSON formatting, not manifest content; all other payload files and all unsigned payloads remain byte-checked; this is not cryptographic signature verification.
`node --test` checks these rules (`tests/workflows.test.js`, `tests/build.test.js`).

**Reproducible builds:** the same source, build epoch and toolchain give byte-identical unsigned packages because files are sorted and use fixed permissions and timestamps. Reproducing an archive also requires an identical input package; Mozilla signatures are not controlled by the local build.

- Each build records its epoch in `dist/.build-epoch-<browser>`.
- `make-archive.sh` uses that record unless you explicitly set `SOURCE_DATE_EPOCH`. For packages from another build, supply their original epoch.
- Each workflow uses a consistent epoch for the unsigned builds and committed source archives.
- The epoch is stored at the root of each workflow-generated source tarball in `.source-date-epoch`, allowing unsigned rebuilds with the same toolchain. The tracked `source-date-epoch` provides the fallback for a non-Git source tree without archived epoch metadata; see [build epoch precedence](BUILDING.md).

The optional local `make-archive.sh` remains available for packaging one browser with its source. It produces `chromium-<branch>-<mode>-<version>.tar.gz` or `firefox-<branch>-<mode>-<version>.tar.gz`, containing `extension/` and `source/` (with `source/.source-date-epoch`). This format is distinct from the workflows' outputs. The package inside `extension/` is named `chromium.zip`, `firefox-unsigned.xpi` or `firefox-signed.xpi` based on verified payload and signature-file presence, not the input filename. Incomplete signature sets are rejected; this is not cryptographic signature verification. The branch is sanitized and truncated to 80 characters. To make a local archive, commit your changes (`make-archive.sh` refuses to run with uncommitted changes, so the
package payload is checked against the committed source), then run:

The command syntax is `bash scripts/make-archive.sh <chromium|firefox> <development|release> <branch> <package>`. For example, from a clean `updateh` checkout, run:

```sh
bash scripts/build.sh
bash scripts/make-archive.sh chromium development updateh dist/double-tap-to-refresh-chromium-0.1.2.1-testing.zip
bash scripts/make-archive.sh firefox development updateh dist/double-tap-to-refresh-firefox-0.1.2.1.xpi
```

For a different revision, use its branch label and the actual filenames printed by the build. The branch argument labels the archive; it does not check out a branch. To archive a Mozilla-signed package, supply its actual XPI and matching committed source/build epoch instead.
