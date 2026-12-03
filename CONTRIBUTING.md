# Contributing to Double Tap to Refresh

I welcome contributions that make refreshing webpages simpler, more reliable and more accessible. The project is Android-first, but changes should account for both Firefox and Chromium.

## Before making changes

- Check [existing issues](https://github.com/Sumon-Kayal/double-tap-to-refresh/issues) and the [specification](SPEC.md).
- Open an issue before a large feature or architectural change so we can agree on the scope.
- Keep fixes focused. Avoid unrelated formatting changes, unnecessary dependencies and additional permissions.
- Work on the shared source, not the generated browser directories.

## Development setup

Fork the repository, then clone your fork and base your work on the current development branch, `updated`. See [BUILDING.md](BUILDING.md) for platform-specific dependencies.

```sh
git clone --branch updated https://github.com/Sumon-Kayal/double-tap-to-refresh.git
cd double-tap-to-refresh
git switch -c my-change
bash scripts/build.sh
node --test
python3 -m unittest discover -s tests -p 'test_*.py'
```

The clone example uses the upstream repository for local testing. Use your fork as the remote when you intend to push a contribution.

Edit `src/` for shared runtime changes and `manifests/` for browser-specific declarations. Never commit generated `chromium/`, `firefox/` or `dist/` output.

## Testing

For a behavior change, add or update the relevant regression tests. Run the unit and packaging checks above. The Python signing tests also run through the Node suite, so report them separately without double-counting coverage.

For browser behavior, use the [installation instructions](README.md#install) and the [manual Android regression checklist](README.md#manual-regression-checklist). The optional Playwright test is described in [BUILDING.md](BUILDING.md).

If you cannot test a browser or platform, say so in your pull request. A local build, automated test and physical-device test are different kinds of evidence.

## Submitting a pull request

- Target `updated` unless I specify a different branch.
- Describe the problem, the change and how you verified it.
- Include screenshots for visible UI changes where useful.
- Update the relevant documentation if behavior, settings, commands or release procedures change.
- Never include credentials, personal data, signing secrets or generated packages.

By contributing, you agree that your contribution can be distributed under the project's [GPL-3.0-only license](LICENSE.md).

Return to the [README](README.md).
