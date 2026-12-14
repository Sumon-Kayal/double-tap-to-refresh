'use strict';
// Static checks on the GitHub Actions workflows: the deployment rules, written as tests.
// The files are plain enough to read line by line, so no YAML parser is needed. Run: node --test

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { execFileSync, spawnSync } = require('node:child_process');

const DIR = path.join(__dirname, '..', '.github', 'workflows');
const AMO = 'push_mozilla_AMO.yml';
const UNLISTED = 'amo-unlisted-test.yml';
const NAMES = ['test release.yml', 'release.yml', AMO, UNLISTED];
const text = (name) => fs.readFileSync(path.join(DIR, name), 'utf8');
const logicalLines = (name) => text(name).split('\n').filter((line) => !/^\s*#/.test(line)); // comment lines left out

// The text of every `run:` script, one string per step.
function runScripts(name) {
  const all = logicalLines(name);
  const scripts = [];
  for (let i = 0; i < all.length; i++) {
    const m = /^(\s*)(?:- )?run:\s*(.*)$/.exec(all[i]);
    if (!m) continue;
    if (/^[|>][+-]?$/.test(m[2])) {
      const body = [];
      for (i++; i < all.length && (all[i].trim() === '' || all[i].search(/\S/) > m[1].length); i++) body.push(all[i]);
      i--;
      scripts.push(body.join('\n'));
    } else {
      scripts.push(m[2]);
    }
  }
  return scripts;
}

test('the four workflows exist and nothing else is in the folder', () => {
  assert.deepEqual(fs.readdirSync(DIR).sort(), [...NAMES].sort());
});

test('every workflow is started by hand only', () => {
  for (const name of NAMES) {
    const t = text(name);
    assert.match(t, /^on:\n  workflow_dispatch:/m, `${name}: needs workflow_dispatch`);
    assert.doesNotMatch(
      t,
      /^ {2}(push|pull_request|pull_request_target|schedule|workflow_run|workflow_call|release|issues|issue_comment|repository_dispatch):/m,
      `${name}: must not start on anything but a manual run`,
    );
  }
});

test('every action is pinned to a full commit SHA with its version beside it', () => {
  for (const name of NAMES) {
    const uses = logicalLines(name).filter((l) => /^\s*(- )?uses:/.test(l));
    assert.ok(uses.length > 0, `${name}: expected at least one action`);
    for (const line of uses) {
      assert.match(line, /uses:\s*[\w.-]+\/[\w./-]+@[0-9a-f]{40}\s+#\s*v\d+\.\d+\.\d+\s*$/, `${name}: ${line.trim()}`);
    }
  }
});

test('permissions: read-only by default, and write access only in the publish job of a release build', () => {
  for (const name of NAMES) {
    assert.match(text(name), /^permissions:\n  contents: read\n/m, `${name}: top-level permissions`);
    const writes = logicalLines(name).filter((l) => /contents:\s*write/.test(l));
    if (name === 'test release.yml' || name === UNLISTED) {
      assert.equal(writes.length, 0, `${name}: never writes`);
      continue;
    }
    assert.equal(writes.length, 1, `${name}: exactly one job may write`);
    const [build, publish] = text(name).split(/^ {2}publish:$/m);
    assert.ok(publish && /contents:\s*write/.test(publish), `${name}: the write permission belongs to publish`);
    assert.doesNotMatch(build, /contents:\s*write/, `${name}: the build job cannot write`);
    assert.doesNotMatch(publish, /actions\/checkout|\bnpm\b/, `${name}: publish runs no checked-out or installed code`);
  }
});

test('Mozilla credentials exist only in the Firefox signing step', () => {
  for (const name of NAMES) {
    const secrets = logicalLines(name).filter((l) => l.includes('secrets.'));
    if (name !== AMO && name !== UNLISTED) {
      assert.deepEqual(secrets, [], `${name}: must not touch secrets`);
      assert.doesNotMatch(text(name), /WEB_EXT_|web-ext sign/, `${name}: no signing or Mozilla credentials`);
      if (name === 'test release.yml') assert.doesNotMatch(text(name), /web-ext (lint|build)|npm install/);
      continue;
    }
    assert.equal(secrets.length, 2);
    assert.deepEqual(secrets.map(line => line.trim()).sort(), [
      'WEB_EXT_API_KEY: ${{ secrets.AMO_SIGNING_API_KEY }}',
      'WEB_EXT_API_SECRET: ${{ secrets.AMO_SIGNING_API_SECRET }}',
    ], `${name}: each Mozilla credential must map to the matching environment secret exactly once`);
    const sign = text(name).split(/^ {6}- name: /m).find((step) => step.startsWith('Sign with Mozilla'));
    assert.ok(sign, 'the signing step exists');
    assert.equal((sign.match(/secrets\./g) || []).length, 2, 'both secrets sit inside that one step');
    assert.match(sign, /--channel "\$FIREFOX_CHANNEL" --approval-timeout 0/);
    const recover = 'python3 scripts/resume-firefox-signing.py --channel "$FIREFOX_CHANNEL"';
    assert.equal(sign.split(recover).length - 1, 2, 'recover before submission and after submission');
    assert.ok(sign.indexOf(recover) < sign.indexOf('web-ext sign'));
    assert.ok(sign.includes('cp -a firefox/. "$submit_dir/"'));
    assert.ok(sign.includes('web-ext sign --source-dir "$submit_dir"'));
    assert.ok(sign.indexOf('web-ext sign') < sign.lastIndexOf(recover));
    const guard = sign.indexOf('[ "$status" -eq 3 ] || exit "$status"');
    const submit = sign.indexOf('web-ext sign');
    assert.ok(guard >= 0 && submit >= 0 && guard < submit);
    if (name === UNLISTED) {
      assert.match(sign, /FIREFOX_CHANNEL: unlisted/);
      assert.doesNotMatch(sign, /--amo-metadata|--upload-source-code/);
      assert.match(text(name), /concurrency:\n  group: double-tap-to-refresh-amo\n  cancel-in-progress: false/);
      continue;
    }
    assert.match(sign, /if \[ "\$FIREFOX_CHANNEL" = listed \]; then/);
    assert.match(sign, /--amo-metadata amo-metadata\.json --upload-source-code dist\/firefox-source\.tar\.gz/);
    assert.match(sign, /recovery_args=\(--source-archive dist\/firefox-source\.tar\.gz\)/);
    assert.match(sign, /sha256sum -c -/);
    assert.equal((sign.match(/"\$\{recovery_args\[@\]\}"/g) || []).length, 2);
    assert.match(text(name), /default: listed/);
    assert.match(text(name), /concurrency:\n  group: double-tap-to-refresh-amo\n  cancel-in-progress: false/);
  }
});

test('typed or branch-controlled values reach scripts only through env, never through ${{ }} in a script', () => {
  for (const name of NAMES) {
    for (const script of runScripts(name)) {
      assert.doesNotMatch(script, /\$\{\{/, `${name}: an expression is interpolated into a script:\n${script}`);
    }
    for (const line of logicalLines(name).filter((l) => l.includes('inputs.tag'))) {
      assert.match(line, /^\s+TAG: \$\{\{ inputs\.tag \}\}$/, `${name}: inputs.tag may only fill the TAG variable`);
    }
  }
  assert.doesNotMatch(text('test release.yml'), /inputs\./, 'the test release takes no input');
});

test('release validates its tag and existing release before building', () => {
  const t = text('release.yml');
  assert.match(t, /REF_TYPE" != branch/);
  assert.match(t, /git check-ref-format "refs\/tags\/\$TAG"/);
  assert.match(t, /gh release view "\$TAG"/);
  assert.match(t, /echo "ref=refs\/tags\/\$TAG"/);
  assert.match(t, /rev-parse "refs\/tags\/\$TAG\^\{commit\}"/);
  assert.doesNotMatch(t, /gh release create|gh release edit|gh release delete/);
});

test('AMO rejects incompatible helpers except the exact frozen listed recovery verifier', (t) => {
  const workflow = text(AMO);
  const step = workflow.split(/^ {6}- name: /m).find((s) => s.startsWith('Confirm the tag belongs to the selected branch'));
  assert.ok(step);
  const guard = step.indexOf('git diff --quiet --no-ext-diff --no-textconv');
  const output = step.indexOf('echo "sha=$expected"');
  assert.ok(guard >= 0 && output > guard);
  assert.ok(workflow.indexOf('Confirm the tag belongs to the selected branch') < workflow.indexOf('Set up Node.js'));
  let script = step.split('        run: |\n')[1];
  assert.ok(script);
  assert.ok(script.includes('373c818e06bbe8c99dc5590862c1b73d3c9200d6'));
  assert.ok(script.includes('0fe5ac72a4fc971873be822621f95a74518a53f0'));
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'dtr-channel-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
  git('init', '-q');
  git('config', 'user.name', 'Test');
  git('config', 'user.email', 'test@example.test');
  git('config', 'commit.gpgsign', 'false');
  fs.mkdirSync(path.join(root, 'scripts'));
  const helper = path.join(root, 'scripts/resume-firefox-signing.py');
  const integrity = path.join(root, 'scripts/package_integrity.py');
  const verifier = path.join(root, 'scripts/verify-package.py');
  const commit = (tag) => {
    git('add', '.');
    git('commit', '-qm', tag);
    git('tag', tag);
  };
  fs.writeFileSync(helper, 'legacy helper without channel support');
  commit('legacy');
  fs.writeFileSync(helper, 'channel-aware helper');
  commit('missing-integrity');
  fs.writeFileSync(integrity, 'old integrity helper');
  commit('different-integrity');
  fs.writeFileSync(integrity, 'current integrity helper');
  commit('missing-verifier');
  fs.writeFileSync(verifier, 'legacy verifier');
  commit('different-verifier');
  fs.mkdirSync(path.join(root, 'manifests'));
  fs.writeFileSync(path.join(root, 'manifests/firefox.json'), '{"version":"0.1.2"}');
  commit('0.1.2-beta');
  // Substitute synthetic fixture blob IDs in the extracted guard only.
  script = script.replace('373c818e06bbe8c99dc5590862c1b73d3c9200d6', git('rev-parse', 'HEAD:scripts/verify-package.py'))
    .replace('0fe5ac72a4fc971873be822621f95a74518a53f0', git('rev-parse', 'HEAD:manifests/firefox.json'))
    .replace('2f9cf6fc59807ef9b624464bfba23f01aaf77d5e', git('rev-parse', 'HEAD:scripts/resume-firefox-signing.py'));
  fs.writeFileSync(verifier, 'current verifier with archive-name');
  commit('compatible');
  fs.writeFileSync(path.join(root, 'README.md'), 'unrelated change');
  commit('current');
  const sha = git('rev-parse', 'HEAD');
  const out = path.join(root, 'output');
  for (const [tag, allowed, channel = 'listed', legacy = false] of [['legacy', false], ['missing-integrity', false], ['different-integrity', false], ['missing-verifier', false], ['different-verifier', false], ['0.1.2-beta', true, 'listed', true], ['0.1.2-beta', false, 'unlisted'], ['compatible', true], ['current', true]]) {
    git('checkout', '-q', '--detach', tag);
    fs.writeFileSync(out, '');
    const result = spawnSync('bash', ['-c', script], {
      cwd: root, encoding: 'utf8', env: { ...process.env, TAG: tag, FIREFOX_CHANNEL: channel, GITHUB_SHA: sha, GITHUB_OUTPUT: out },
    });
    assert.equal(result.status, allowed ? 0 : 1, `${tag}: ${result.stdout} ${result.stderr}`);
    if (allowed) assert.equal(fs.readFileSync(out, 'utf8').trim(), `legacy_recovery=${legacy}\nsha=${git('rev-parse', 'HEAD')}`);
    else {
      assert.match(result.stdout, /different Firefox signing helpers/);
      assert.equal(fs.readFileSync(out, 'utf8'), '');
    }
  }
});

test('each workflow has independent one-day handoffs with matching artifact names', () => {
  for (const [workflow, names] of [['release.yml', ['Unified-Unsigned-Files']], [AMO, ['AMO-Firefox-Source', 'AMO-Firefox-Unsigned-Dir', 'AMO-Firefox-Signed']]]) {
    const t = text(workflow);
    const uploads = t.split(/^ {6}- name: /m).filter(step => step.includes('uses: actions/upload-artifact@'));
    const downloads = t.split(/^ {6}- name: /m).filter(step => step.includes('uses: actions/download-artifact@'));
    assert.equal(uploads.length, names.length);
    assert.equal(downloads.length, names.length);
    for (const name of names) {
      const upload = uploads.find(step => step.includes('name: ' + name + '\n'));
      assert.ok(upload, name);
      assert.match(upload, /retention-days: 1/);
      assert.match(upload, /if-no-files-found: error/);
      assert.ok(downloads.some(step => step.includes('name: ' + name + '\n')), name);
    }
  }
});

test('listed submissions use tracked metadata and the tagged source archive', () => {
  const t = text(AMO);
  const sign = t.split(/^  sign:$/m)[1].split(/^  publish:$/m)[0];
  const download = sign.split(/^ {6}- name: /m).find((step) => step.startsWith('Download the tagged source archive'));
  assert.ok(download);
  assert.match(download, /if: inputs\.firefox_channel == 'listed'/);
  assert.match(download, /name: AMO-Firefox-Source\n          path: dist/);
  assert.ok(sign.indexOf('Download the tagged source archive') < sign.indexOf('Sign with Mozilla'));
  const root = path.join(DIR, '..', '..');
  const metadata = JSON.parse(fs.readFileSync(path.join(root, 'amo-metadata.json'), 'utf8'));
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifests', 'firefox.json'), 'utf8'));
  const defaultMessages = JSON.parse(fs.readFileSync(path.join(root, 'src', '_locales', manifest.default_locale, 'messages.json'), 'utf8'));
  assert.equal(manifest.name, '__MSG_extensionName__');
  assert.equal(metadata.name['en-US'], defaultMessages.extensionName.message);
  assert.ok(metadata.summary['en-US']);
  assert.ok(metadata.description['en-US']);
  assert.deepEqual(metadata.categories, ['other']);
  assert.equal(metadata.version.license, 'GPL-3.0-only');
  assert.ok(metadata.version.release_notes['en-US'].includes(manifest.version));
  assert.ok(metadata.version.approval_notes.includes('bash scripts/build.sh firefox'));
  // Reviewer URLs must remain valid when an integration branch is deleted.
  const repository = 'https://github.com/Sumon-Kayal/double-tap-to-refresh';
  for (const guide of ['BUILDING.md', 'PRIVACY.md']) {
    assert.ok(metadata.version.approval_notes.includes(`${repository}/blob/main/docs/${guide}`), `AMO reviewer link: ${guide}`);
    assert.ok(fs.existsSync(path.join(root, 'docs', guide)), `AMO reviewer guide: ${guide}`);
  }
  assert.doesNotMatch(metadata.version.approval_notes, /\/blob\/update[a-z]*\//);
});

test('the test release packs both extensions and one epoch-preserving committed source archive', () => {
  const t = text('test release.yml');
  const lib = fs.readFileSync(path.join(DIR, '..', '..', 'scripts', 'lib.sh'), 'utf8');
  assert.match(t, /bash scripts\/build\.sh\n/);
  assert.match(t, /double-tap-to-refresh-chromium-\*\.zip/);
  assert.match(t, /double-tap-to-refresh-firefox-\*\.xpi/);
  assert.match(t, /source="dist\/source\.tar\.gz"/);
  assert.doesNotMatch(t, /source-chrome|source-firefox/);
  assert.match(t, /export SOURCE_DATE_EPOCH="\$epoch"/);
  assert.match(t, /stage_source "\$stage\/source" "\$epoch"/);
  assert.match(lib, /git archive --format=tar HEAD \| tar -x -C "\$destination"/);
  assert.match(lib, /\$destination\/\.source-date-epoch/);
  const stage = lib.split('stage_source() {')[1];
  const refusalIndex = stage.indexOf('refuse_secret_like_files');
  const archiveIndex = stage.indexOf('git archive');
  assert.ok(refusalIndex >= 0);
  assert.ok(archiveIndex >= 0);
  assert.ok(refusalIndex < archiveIndex);
  for (const browser of ['chromium', 'firefox']) {
    assert.ok(t.includes(`python3 scripts/verify-package.py ${browser} "$stage/source" "$${browser}" --unsigned`));
  }
  assert.ok(t.includes('chromium_name="$(basename "$chromium" .zip)-unsigned.zip"'));
  assert.ok(t.includes('firefox_name="$(basename "$firefox" .xpi)-unsigned.xpi"'));
  assert.ok(t.includes('python3 debug/build.py "$stage/source" dist/debug'));
  for (const [browser, ext, variable] of [['chromium', 'zip', 'chrome_debug'], ['firefox', 'xpi', 'firefox_debug']]) {
    assert.ok(t.includes(variable + '="debug/double-tap-to-refresh-' + browser + '-debug-unsigned.' + ext + '"'));
    assert.ok(t.includes('cp dist/debug/double-tap-to-refresh-' + browser + '-debug.' + ext + ' "$export_dir/$' + variable + '"'));
  }
  assert.ok(t.includes('mkdir -p "$export_dir/debug"'));
  assert.ok(t.includes('cp "$source" "$export_dir/source.tar.gz"'));
  assert.ok(t.includes('members=("$chromium_name" "$firefox_name" "$chrome_debug" "$firefox_debug" source.tar.gz)'));
  assert.ok(t.includes('sha256sum -- "${members[@]}" > SHA256SUMS'));
  assert.ok(t.includes('sha256sum --check --strict SHA256SUMS'));
  assert.ok(t.includes('-C "$export_dir" -cf - "${members[@]}" SHA256SUMS'));
  assert.ok(t.includes('cat "$export_dir/SHA256SUMS"'));
  assert.ok(t.includes('sha256sum "$bundle"'));
  assert.ok(text('release.yml').includes('python3 debug/build.py "$stage/source" dist/debug'));
  assert.equal((t.match(/upload-artifact@/g) || []).length, 1);
  const upload = t.split(/^ {6}- name: /m).find((step) => step.startsWith('Upload test release tarball'));
  assert.match(upload, /archive: false/);
  assert.match(upload, /retention-days: 3/);
  assert.doesNotMatch(upload, /^\s+name:/m);
});

test('local archive verifies payload before packaging for both browsers', () => {
  const script = fs.readFileSync(path.join(DIR, '..', '..', 'scripts', 'make-archive.sh'), 'utf8');
  assert.match(script, /stage_source "\$stage\/source" "\$epoch"/);
  assert.match(script, /python3 scripts\/verify-package\.py "\$browser" "\$stage\/source"/);
  assert.ok(script.indexOf('verify-package.py') < script.indexOf('tar --sort=name'));
});

test('Firefox signing uses the verified build commit, even if the release tag moves', () => {
  const t = text(AMO);
  assert.match(t, /sha: \$\{\{ steps\.revision\.outputs\.sha \}\}/);
  assert.match(t, /id: revision/);
  assert.match(t, /echo "sha=\$expected" >> "\$GITHUB_OUTPUT"/);
  const sign = t.split(/^  sign:$/m)[1].split(/^  publish:$/m)[0];
  assert.match(sign, /ref: \$\{\{ needs\.build\.outputs\.sha \}\}/);
  assert.match(sign, /EXPECTED_SHA: \$\{\{ needs\.build\.outputs\.sha \}\}/);
  assert.match(sign, /git rev-parse HEAD\)" != "\$EXPECTED_SHA"/);
  assert.doesNotMatch(sign, /refs\/tags/);
});


test('Firefox checks the downloaded unsigned payload before using signing secrets', () => {
  const sign = text(AMO).split(/^  sign:$/m)[1].split(/^  publish:$/m)[0];
  const verify = 'python3 scripts/verify-package.py firefox . firefox --unsigned';
  assert.ok(sign.indexOf(verify) > sign.indexOf('Download the built extension directory'));
  assert.ok(sign.indexOf(verify) < sign.indexOf('Sign with Mozilla'));
  for (const name of NAMES) {
    assert.match(text(name), name === UNLISTED
      ? /Verified extension payloads, including the bundled full GPLv3 license, against the isolated source derived from the committed revision\./
      : /Verified extension payloads, including the bundled full GPLv3 license, against committed source\./);
  }
});

test('unsigned Release and AMO publish disjoint assets from the selected tag', () => {
  const unsigned = text('release.yml');
  const amo = text(AMO);
  const assets = ['chromium.zip', 'chromium-source.tar.gz', 'firefox-unsigned.xpi', 'firefox-source.tar.gz', 'chromium-debug.zip', 'firefox-debug.xpi'];
  for (const t of [unsigned, amo]) {
    assert.ok(t.includes('git check-ref-format "refs/tags/$TAG"'));
    assert.ok(t.includes('git merge-base --is-ancestor "$expected" "$GITHUB_SHA"'));
    assert.ok(t.includes('git rev-parse "refs/tags/$TAG^{commit}"'));
    assert.ok(t.includes('gh api "repos/$REPO/git/ref/tags/$TAG"'));
    assert.ok(t.includes('"$sha" != "$EXPECTED_SHA"'));
    assert.ok(t.includes('stage_source "$stage/source" "$epoch"'));
    assert.doesNotMatch(t, /gh release create|gh release edit|gh release delete/);
  }
  assert.doesNotMatch(unsigned, /firefox_channel|^  sign:|WEB_EXT_|web-ext sign|firefox-signed\.xpi/m);
  const publishUnsigned = unsigned.split(/^  publish:$/m)[1];
  assert.match(publishUnsigned, /needs: build/);
  assert.deepEqual(/files=\(([^)]+)\)/.exec(publishUnsigned)[1].split(/\s+/).sort(), assets.map(a => 'release/' + a).sort());
  const upload = unsigned.split(/^ {6}- name: /m).find(step => step.startsWith('Hand over unsigned release files'));
  assert.deepEqual([...upload.matchAll(/^ {12}dist\/(\S+)$/gm)].map(m => m[1]).sort(), assets.sort());
  assert.doesNotMatch(unsigned, /SHA256SUMS/);
  assert.match(unsigned, /web-ext lint/);
  assert.doesNotMatch(amo, /SHA256SUMS/);
  assert.ok(unsigned.includes('cp dist/chromium-source.tar.gz dist/firefox-source.tar.gz'));
  assert.ok(unsigned.includes('python3 debug/build.py "$stage/source" dist/debug'));
  assert.ok(unsigned.includes('cp dist/debug/double-tap-to-refresh-chromium-debug.zip dist/chromium-debug.zip'));
  assert.ok(unsigned.includes('cp dist/debug/double-tap-to-refresh-firefox-debug.xpi dist/firefox-debug.xpi'));
  assert.ok(amo.includes('bash scripts/build.sh firefox'));
  assert.ok(amo.includes('python3 scripts/verify-package.py firefox . firefox --unsigned'));
  assert.ok(amo.includes('python3 "$verifier_dir/verify-package.py" firefox . dist/firefox-signed.xpi --archive-name'));
  assert.ok(amo.includes('git show "$GITHUB_SHA:scripts/verify-package.py"'));
  assert.ok(amo.includes('git show "$GITHUB_SHA:scripts/package_integrity.py"'));
  assert.ok(amo.includes('legacy_recovery: ${{ steps.revision.outputs.legacy_recovery }}'));
  const signStep = amo.split(/^ {6}- name: /m).find(step => step.startsWith('Sign with Mozilla'));
  assert.ok(signStep.includes('LEGACY_RECOVERY: ${{ needs.build.outputs.legacy_recovery }}'));
  assert.ok(signStep.indexOf('if [ "$LEGACY_RECOVERY" = true ]; then') < signStep.indexOf('web-ext sign'));
  assert.match(signStep, /if \[ "\$LEGACY_RECOVERY" = true \]; then[\s\S]*?exit 1\n\s+fi/);
  assert.ok(amo.includes('test "$name" = firefox-signed.xpi'));
  assert.doesNotMatch(amo, /debug\/build\.py|dist\/debug|chromium-debug\.zip|firefox-debug\.xpi|Unified-Unsigned-Files/);
  const publishAMO = amo.split(/^  publish:$/m)[1];
  assert.match(publishAMO, /needs:\n      - build\n      - sign/);
  assert.equal(/files=\(([^)]+)\)/.exec(publishAMO)[1], 'release/firefox-signed.xpi');
  assert.doesNotMatch(publishAMO, /--clobber/);
  assert.ok(publishAMO.includes('cmp -s "$existing/firefox-signed.xpi" release/firefox-signed.xpi'));
});


test('unlisted AMO test uses the same manual trigger, isolated identity and artifact-only publication', () => {
  const workflow = text(UNLISTED);
  const trigger = value => /^on:\n  workflow_dispatch:\n/m.exec(value)?.[0];
  assert.equal(trigger(workflow), trigger(text('test release.yml')));
  assert.doesNotMatch(workflow, /inputs\.|gh release|contents: write|refs\/tags|--amo-metadata|--upload-source-code/);
  assert.match(workflow, /stage_source "\$stage" "\$epoch"/);
  assert.match(workflow, /double-tap-to-refresh-amo-test@sumon-kayal/);
  assert.match(workflow, /GITHUB_RUN_NUMBER/);
  assert.ok(workflow.includes('base = ".".join(version.split(".")[:3])'));
  assert.match(workflow, /manifest\["version"\] = f"\{base\}\.\{run\}"/);
  assert.match(workflow, /\[AMO Test\]/);
  assert.match(workflow, /bash scripts\/build\.sh firefox/);
  assert.ok(workflow.indexOf('python3 scripts/verify-package.py firefox . firefox --unsigned') < workflow.indexOf('Sign with Mozilla'));
  assert.match(workflow, /web-ext lint --source-dir firefox --warnings-as-errors --no-config-discovery/);
  assert.match(workflow, /FIREFOX_CHANNEL: unlisted/);
  assert.match(workflow, /verify-package\.py firefox \. dist\/firefox-signed\.xpi --archive-name/);
  assert.match(workflow, /test "\$name" = firefox-signed\.xpi/);
  assert.match(workflow, /path: dist\/amo-unlisted-test\.xpi\n          archive: false\n          retention-days: 3/);
  assert.equal((workflow.match(/actions\/upload-artifact@/g) || []).length, 2);
});

test('AMO rejects drafts before building and before publication', () => {
  for (const name of [AMO]) {
    const workflow = text(name);
    const guard = 'if ! draft=$(gh release view "$TAG" --repo "$REPO" --json isDraft --jq .isDraft) || [ "$draft" != false ]; then';
    const [build, publish] = workflow.split(/^  publish:$/m);
    assert.equal(build.split(guard).length - 1, 1);
    assert.equal(publish.split(guard).length - 1, 1);
    assert.ok(build.indexOf(guard) < build.indexOf('Set up Node.js'));
    assert.ok(publish.indexOf(guard) < publish.indexOf('gh release upload'));
  }
});

test('Mozilla credentials are confined to separate environment signing jobs', () => {
  for (const name of [AMO, UNLISTED]) {
    const [build, sign] = text(name).split(/^  sign:$/m);
    assert.ok(sign);
    assert.doesNotMatch(build, /secrets\./);
    assert.match(sign, /needs: build/);
    assert.match(sign, /environment: amo-signing/);
    assert.match(sign, /secrets\.AMO_SIGNING_API_KEY/);
    assert.match(sign, /secrets\.AMO_SIGNING_API_SECRET/);
    assert.doesNotMatch(sign, /secrets\.WEB_EXT_API_/);
    assert.ok(sign.indexOf('Download the built extension directory') < sign.indexOf('Sign with Mozilla'));
    assert.ok(sign.indexOf('python3 scripts/verify-package.py firefox . firefox --unsigned') < sign.indexOf('Sign with Mozilla'));
  }
  const workflow = text(UNLISTED);
  const sign = workflow.split(/^  sign:$/m)[1];
  assert.match(sign, /ref: \$\{\{ github\.sha \}\}/);
  assert.match(sign, /test "\$\(git rev-parse HEAD\)" = "\$GITHUB_SHA"/);
  assert.doesNotMatch(sign, /bash scripts\/build\.sh|node --test/);
  assert.equal((workflow.match(/name: AMO-Unlisted-Unsigned-Dir/g) || []).length, 2);
});


test('isolated AMO test derives identical valid four-part versions from three- and four-part manifests', (t) => {
  const probe = spawnSync('python3', ['--version']);
  if (probe.error || probe.status !== 0) { t.skip('python3 unavailable'); return; }
  const blocks = [...text(UNLISTED).matchAll(/python3 - <<\'PY\'\n([\s\S]*?)\n          PY/g)].map(m => m[1].split('\n').map(line => line.replace(/^ {10}/, '')).join('\n'));
  assert.equal(blocks.length, 2);
  assert.equal(blocks[0], blocks[1], 'build and sign must derive identical source');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dtr-test-version-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.mkdirSync(path.join(dir, 'manifests'));
  const file = path.join(dir, 'manifests', 'firefox.json');
  for (const [version, run, expected] of [['0.1.2', '42', '0.1.2.42'], ['0.1.2.1', '42', '0.1.2.42'], ['0.1.2.1', '43', '0.1.2.43'], ['0.1.2.1.5', '42', null], ['0.1.2.1', '0', null], ['0.1.2.1', '1000000000', null]]) {
    fs.writeFileSync(file, JSON.stringify({version, browser_specific_settings: { gecko: { id: 'production@example.com' } }}));
    const result = spawnSync('python3', ['-c', blocks[0]], {cwd: dir, env: {...process.env, GITHUB_RUN_NUMBER: run}, encoding: 'utf8'});
    if (expected === null) { assert.notEqual(result.status, 0); continue; }
    assert.equal(result.status, 0, result.stderr);
    const manifest = JSON.parse(fs.readFileSync(file, 'utf8'));
    assert.equal(manifest.version, expected);
    assert.equal(manifest.browser_specific_settings.gecko.id, 'double-tap-to-refresh-amo-test@sumon-kayal');
  }
});
