# Contributing to Double Tap to Refresh

I welcome contributions that make refreshing webpages simpler, more reliable and more accessible. The project is Android-first, but changes should account for both Firefox and Chromium.

## Before making changes

- Check [existing issues](https://github.com/Sumon-Kayal/double-tap-to-refresh/issues) and the [specification](SPEC.md).
- Open an issue before a large feature or architectural change so we can agree on the scope. Use the [bug report](../.github/ISSUE_TEMPLATE/bug_report.md) or [feature request](../.github/ISSUE_TEMPLATE/feature_request.md) template as appropriate.
- Keep fixes focused. Avoid unrelated formatting changes, unnecessary dependencies and additional permissions.
- Work on the shared source, not the generated browser directories.

## Branching workflow

I use sequential alphabetical integration branches, independent of extension version numbers. `main` is the default branch for integrated changes. Each integration cycle has a branch named `update` followed, in later cycles, by an alphabetical suffix:

```text
update → updatea → updateb → … → updatez
       → updateaa → updateab → … → updateaz
       → updateba → … → updatezz → updateaaa → …
```

- Start each new integration cycle from the current `main`.
- Create feature, fix or experiment branches from the active integration branch. Their names can be chosen freely.
- Submit sub-branch pull requests to that same integration branch, not directly to `main`.
- Once the cycle is ready, review and test the integration branch, then merge it into `main` through its own pull request.
- Use the next alphabetical integration branch for the following cycle. Use release tags to reproduce published builds.

On 14 December 2026, the 0.1.2.1 testing changes reached `main` through [PR #15](https://github.com/Sumon-Kayal/double-tap-to-refresh/pull/15) and [PR #17](https://github.com/Sumon-Kayal/double-tap-to-refresh/pull/17). The former `updateh` integration branch was deleted. `main` now contains the integrated testing source, not the published 0.1.2 runtime; the `0.1.2-beta` release tag remains fixed. For verification of the integration baseline, use commit [`26eaab3`](https://github.com/Sumon-Kayal/double-tap-to-refresh/commit/26eaab396e4d4f5bb32e7e7fce5972041cc9c4ba). Full current-source verification is still required before a new release. Ask the maintainer which integration branch to target for subsequent development; do not assume a new integration cycle has begun. Maintainer-authorized documentation-only work may use an explicitly designated branch from `main`.

## Development setup

Fork the repository, replace `YOUR-USERNAME` with your GitHub username, and enter the active integration branch when prompted. Fetch it from upstream even if your fork contains only the default branch. See [BUILDING.md](BUILDING.md) for platform-specific dependencies.

```sh
git clone https://github.com/YOUR-USERNAME/double-tap-to-refresh.git
cd double-tap-to-refresh
git remote add upstream https://github.com/Sumon-Kayal/double-tap-to-refresh.git
read -r -p 'Active integration branch: ' integration_branch
git fetch upstream "refs/heads/$integration_branch" && git switch -c my-change FETCH_HEAD
bash scripts/build.sh
node --test
python3 -m unittest discover -s tests -p 'test_*.py'
```

For local testing without contributing, use the upstream clone instructions in [BUILDING.md](BUILDING.md#build).

Edit `src/` for shared runtime changes and `manifests/` for browser-specific declarations. Never commit generated `chromium/`, `firefox/` or `dist/` output.

## Testing

For a behavior change, add or update the relevant regression tests. Run the unit and packaging checks above. The Python signing tests also run through the Node suite, so report them separately without double-counting coverage.

For browser behavior, use the [installation instructions](INSTALL.md#install) and the [manual Android regression checklist](TESTING.md#manual-regression-checklist). The optional Playwright test is described in [BUILDING.md](BUILDING.md).

If you cannot test a browser or platform, say so in your pull request. A local build, automated test and physical-device test are different kinds of evidence.

## Submitting a pull request

- Push your contribution branch to your fork (`git push -u origin my-change`), then select the same upstream integration branch you fetched during setup as the PR base. Only the integration-cycle PR or a maintainer-authorized exception targets `main`.
- If the integration cycle has already merged, rebase or recreate your change on the next active integration branch and verify the diff before submitting.
- Use the [pull request template](../.github/pull_request_template.md) to describe the problem, the change and how you verified it.
- Include screenshots for visible UI changes where useful. Keep original documentation captures in `Screenshots/` with their device-generated filenames where practical; update the README and gallery links when replacing them. Disclose any edits and distinguish visual evidence from full device-test results. Prefer unedited captures of the submitted build for AMO.
- Update the relevant guides in the [documentation index](README.md) if behavior, settings, commands or release procedures change. Record noteworthy development changes in [CHANGELOG.md](CHANGELOG.md) and verified test results in [TESTING.md](TESTING.md). If data handling or permissions change, update [PRIVACY.md](PRIVACY.md) and the [specification](SPEC.md) as well.
- For a release-version change, update both manifests, the Chromium display label, the [AMO metadata](../amo-metadata.json) and the [release checklist](DEVELOPMENT.md#version-numbers) together. Keep independent forks' signing IDs separate from the maintainer ID.
- Never include credentials, personal data, signing secrets or generated packages.

By contributing, you agree that your contribution can be distributed under the project's [GPL-3.0-only license](../LICENSE.md).

Return to the [README](../README.md).
