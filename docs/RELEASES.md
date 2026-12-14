# Releases and automation

[Documentation index](README.md) · [Project home](../README.md)

## Releases and automation

I use four manual workflows in `.github/workflows/`. Open **Actions → workflow → Run workflow**, select the trusted branch, and provide inputs where required. All four full implementations are on the 0.1.2.1 testing branch. Main uses the six-asset Release workflow and two fail-closed signing registration placeholders. The public 0.1.2 is already published. The testing branch still needs fresh final verification; no new signing submission is implied. Each full workflow runs tests using Node.js 22; Release and the signing workflows install pinned web-ext for linting.

| Workflow | Purpose |
|---|---|
| **Test release** (`test release.yml`) | Test any branch; `test-release-bundle.tar.gz` kept 3 days, containing two normal unsigned packages, shared `source.tar.gz` and `SHA256SUMS` at the archive root, plus two unsigned debug packages in `debug/` |
| **Release** (`release.yml`) | Publish six unsigned/source assets to an existing release tag, with checksum summary and no Mozilla signing |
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

For signed testing without creating a GitHub Release, open **AMO unlisted test**, select a trusted branch under *Use workflow from*, and run it without inputs, just like Test release. I use a separate Gecko ID (`double-tap-to-refresh-amo-test@sumon-kayal`) and use the first three components of the Firefox version followed by the workflow run number as the fourth component (for example, `0.1.2.1` with run 42 produces `0.1.2.42`). This supports both three- and four-part source versions without generating an invalid fifth component. Native extension names receive an `[AMO Test]` suffix. Only the temporary derived source is changed; the production and debug IDs, version, runtime, and public listing are untouched. The derived normal Firefox package is linted, submitted only to the unlisted channel, and checked against that derived source. The workflow uses the existing Mozilla credentials used by Push Mozilla AMO. A separate signing job checks out the exact workflow commit, independently derives the isolated source, and verifies the downloaded unsigned directory before signing. The intermediate `AMO-Unlisted-Unsigned-Dir` artifact is retained for one day. This is a real unlisted submission, not a simulated signing operation.

Download `amo-unlisted-test.xpi` from the successful run's Artifacts section within 3 days. Disable the production and debug variants before testing to avoid overlapping balls. If approval is pending, re-run the **same** workflow run to recover the same test version; a new run allocates a new version. No tags, GitHub Release assets or public listing are created. GitHub requires a manually dispatched workflow to exist on the default branch before it can be launched in the Actions UI. If the default branch still contains only registration placeholders for AMO unlisted test and Push Mozilla AMO, choose a trusted, reviewed branch under *Use workflow from*; the placeholders deliberately fail closed without building or using signing credentials. The default branch Release workflow also publishes six unsigned/source assets without signing.

### Debug variants for browser testing

The Test release bundle includes `debug/double-tap-to-refresh-chromium-debug-unsigned.zip` and `debug/double-tap-to-refresh-firefox-debug-unsigned.xpi`. Release also publishes the two debug packages. They use local diagnostic events and a distinct Firefox ID, with no additional permissions. See [Debug builds](../debug/README.md). Build locally with `bash scripts/build.sh --debug` or `bash scripts/build.sh --with-debug`. Debug packages are never submitted to Mozilla.

### Unified release workflow

The name of this section is retained for existing links. The independent workflows require an existing published non-draft release and a **tag** pointing to a commit reachable from the selected branch. The retained Release workflow checks release existence and tag reachability; Push Mozilla AMO also explicitly rejects draft releases. Prefer pre-releases for beta versions, keep assets mutable, and never move an existing tag.

Run **Release** first. Its jobs, *Test, build and lint both extensions* and *Publish six unsigned and source assets*, test and build the exact tagged commit, lint Firefox, verify normal and isolated debug packages, and upload six unsigned/source assets without signing credentials:

| Release asset | Purpose |
|---|---|
| `chromium.zip` | Normal unsigned Chromium extension |
| `chromium-debug.zip` | Unsigned Chromium diagnostics |
| `firefox-unsigned.xpi` | Normal unsigned Firefox extension |
| `firefox-debug.xpi` | Unsigned Firefox diagnostics |
| `chromium-source.tar.gz` | Full tagged source and build epoch |
| `firefox-source.tar.gz` | Byte-identical copy of the same full source |
| `SHA256SUMS` | Test release bundle only; Release records digests in the Actions summary instead |
| `firefox-signed.xpi` (generic name; published [`double_tap_to_refresh-0.1.2.xpi`](https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/download/0.1.2-beta/double_tap_to_refresh-0.1.2.xpi)) | Added separately; the published 0.1.2 XPI was uploaded manually, while compatible future releases may use Push Mozilla AMO after approval |

Release creates one source archive and copies it to both filenames. It hands over `Unified-Unsigned-Files`, kept for one day. Before uploading, the publish job rechecks the tag and release existence and checks all six files are nonempty. Rerunning replaces only those six assets; the signed XPI is untouched, including the original `double_tap_to_refresh-0.1.2.xpi` filename in the published 0.1.2 release. The two source archives have identical digests. GitHub asset uploads are not atomic; do not edit the release or move the tag during publication. No tag movement or release creation is attempted.

### Release checklist (0.1.2-beta)

**Mozilla approval notification (reported by the maintainer on 14 December 2026, IST):** Firefox 0.1.2 passed automated screening and is tentatively approved for public distribution. Mozilla may conduct a human review later, request changes or remove the add-on. This notification is separate from independent signed-payload verification, which remains outstanding.

**Current status (8 December 2026, IST):** My [public Mozilla Add-ons (AMO) listing](https://addons.mozilla.org/en-US/firefox/addon/double-tap-to-refresh/) is available for Firefox. The [0.1.2-beta GitHub release](https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/tag/0.1.2-beta) is published (GitHub currently marks it as a regular release, not a pre-release). The tag points to `ebe06be` and the manually uploaded [`double_tap_to_refresh-0.1.2.xpi`](https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/download/0.1.2-beta/double_tap_to_refresh-0.1.2.xpi) is present. All six automated assets were subsequently published by [Release #4](https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/runs/47999332843), and all seven assets are confirmed present. Independent signed-payload verification remains outstanding. Do not submit the same numeric version to the unlisted channel.

1. In the exact tagged 0.1.2-beta checkout, confirm both manifests use `0.1.2` and Chromium's `version_name` is `0.1.2-beta`. Review [the tagged AMO metadata](https://github.com/Sumon-Kayal/double-tap-to-refresh/blob/0.1.2-beta/amo-metadata.json), including the release notes and reviewer instructions.
2. The unprefixed tag `0.1.2-beta` and its [published, non-draft GitHub release](https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/tag/0.1.2-beta) already exist. Keep the tag fixed and assets mutable. For future beta releases, prefer the pre-release flag.
3. Completed: [Release #4](https://github.com/Sumon-Kayal/double-tap-to-refresh/actions/runs/47999332843) ran successfully from `main` using the fixed `0.1.2-beta` tag. Both jobs, the tests, package checks, Firefox lint and upload succeeded. No channel menu or Mozilla credentials were needed.
4. The Mozilla-distributed [`double_tap_to_refresh-0.1.2.xpi`](https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/download/0.1.2-beta/double_tap_to_refresh-0.1.2.xpi) is already manually uploaded. Keep the original filename and package unchanged. Verify its embedded version and payload against the tagged source; do not submit the same version to another channel.
5. Completed: all seven assets and their GitHub-recorded sizes and SHA-256 digests were confirmed on the [release page](https://github.com/Sumon-Kayal/double-tap-to-refresh/releases/tag/0.1.2-beta). See [publication record](TESTING.md#github-publication-of-012-beta). Rerunning Release replaces only the six automated files.

The newer `0.1.2.1-testing` source remains for testing only. For a future compatible release, use Release for the six unsigned/source files and Push Mozilla AMO independently for signing. The legacy recovery exception is recovery-only, not a reason to replace the existing signed asset. Do not resubmit the released 0.1.2.

### Firefox signing

Before dispatching either signing workflow, configure the GitHub environment `amo-signing` with environment-only secrets `AMO_SIGNING_API_KEY` and `AMO_SIGNING_API_SECRET`; remove all repository/organization-level copies, including the old `WEB_EXT_API_KEY` and `WEB_EXT_API_SECRET` names. Rotate credentials if exposure is suspected. On 14 December 2026 the maintainer reported migrating both secrets, disabling administrator bypass and keeping unrestricted branch selection, no required reviewers and no wait timer for solo development and testing. These settings are maintainer-reported, not independently verified. Unrestricted deployment permits a write-authorized contributor to alter a workflow on a selectable branch and access the credentials; the environment alone does not mitigate this risk. The maintainer accepts this residual risk. Restrict deployments to reviewed refs and require trusted approval to reduce it; do not store copies of either credential at repository/organization scope. Dispatch signing only from a trusted, reviewed revision. The workflows map the environment secrets to web-ext's `WEB_EXT_API_KEY` and `WEB_EXT_API_SECRET` variables. Unsigned Test release remains available independently.


Run **Push Mozilla AMO** using the same existing release tag. Its jobs are *Test, build and lint Firefox*, *Sign and verify Firefox*, and *Publish signed Firefox asset*. It rebuilds only the normal Firefox package and the full tagged source independently of Release; it never downloads unsigned-release artifacts from another run. `AMO-Firefox-Source`, `AMO-Firefox-Unsigned-Dir` and `AMO-Firefox-Signed` are kept for one day. The signing job checks out the verified commit and verifies the downloaded unsigned directory from its one-day artifact before exposing credentials. It rejects tags with different recovery, integrity or package-verification helpers, except the narrowly scoped frozen 0.1.2 listed recovery path described above. It defaults to listed submission using the tag's `amo-metadata.json` and source archive, and allows unlisted only explicitly for compatible releases. Final signed-package verification uses the verifier and integrity module from the exact selected workflow commit, extracted to a temporary directory, so the tagged source stays unchanged and the newer signature-file classification applies to the frozen package too. Both signing workflows use the environment secrets `AMO_SIGNING_API_KEY` and `AMO_SIGNING_API_SECRET` from <https://addons.mozilla.org/developers/addon/api/key/>; neither Release nor Test release accesses them.

The recovery helper compares the existing submission's version, distribution channel and payload against the tagged source. For compatible new releases, if absent it submits once, then polls for approval for up to 15 minutes. For new listed versions, recovery verifies the source archive digest against the build output, checks the authenticated version's source attachment and uploads it only if missing and editable, after verifying the existing extension payload. If Mozilla does not confirm the attachment, recovery stops. Existing attachments and legacy recovery are left unchanged. For the frozen legacy recovery path, a missing submission instead stops with an error; verify it in Developer Hub rather than creating a replacement. If pending, retry Push Mozilla AMO using the same tag and channel; no version bump is needed solely because approval is delayed. Never switch a pending listed version to unlisted. A timeout, rejection or payload mismatch blocks only the signed asset. Unsigned/source assets remain available. After approval the workflow verifies the payload again, requires the complete recognized signature-file set (not cryptographic authentication), and publishes only `firefox-signed.xpi`. It leaves the six unsigned/source assets untouched; an existing identical signed asset is accepted, and a differing signed asset is rejected rather than overwritten. This is payload comparison, not independent cryptographic signature verification.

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
