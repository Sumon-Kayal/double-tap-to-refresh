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
const NAMES = ['test release.yml', 'release.yml'];
const REGISTRATIONS = ['amo-unlisted-test.yml', 'push_mozilla_AMO.yml'];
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

test('the two full workflows and two dispatch registrations exist', () => {
  assert.deepEqual(fs.readdirSync(DIR).sort(), [...NAMES, ...REGISTRATIONS].sort());
});

test('default-branch registrations are manual, read-only and fail closed without signing', () => {
  for (const name of REGISTRATIONS) {
    const workflow = text(name);
    assert.match(workflow, /^on:\n  workflow_dispatch:/m);
    assert.match(workflow, /^permissions:\n  contents: read$/m);
    assert.match(workflow, /exit 1/);
    assert.doesNotMatch(workflow, /secrets\.|contents: write|uses:|web-ext|gh release|^ {2}(push|pull_request|schedule):/m);
  }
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
    if (name === 'test release.yml') {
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

test('release never signs, submits to AMO or uses Mozilla credentials', () => {
  for (const name of NAMES) {
    assert.doesNotMatch(text(name), /secrets\.|WEB_EXT_|web-ext sign|firefox_channel|^  sign:$/m);
  }
  assert.doesNotMatch(text('test release.yml'), /web-ext (lint|build)|npm install/);
  assert.match(text('release.yml'), /web-ext lint/);
  assert.match(text('release.yml'), /concurrency:\n  group: double-tap-to-refresh-release\n  cancel-in-progress: false/);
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

test('release rejects tags outside the selected branch and accepts reachable tags', (t) => {
  const workflow = text('release.yml');
  const step = workflow.split(/^ {6}- name: /m).find(s => s.startsWith('Confirm the tag belongs to the selected branch'));
  assert.ok(step);
  assert.ok(workflow.indexOf('Confirm the tag belongs to the selected branch') < workflow.indexOf('Set up Node.js'));
  const script = step.split('        run: |\n')[1];
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'dtr-tag-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
  git('init', '-q');
  git('config', 'user.name', 'Test');
  git('config', 'user.email', 'test@example.test');
  git('config', 'commit.gpgsign', 'false');
  const commit = tag => {
    fs.writeFileSync(path.join(root, 'README.md'), tag);
    git('add', '.');
    git('commit', '-qm', tag);
    git('tag', tag);
  };
  commit('base');
  commit('current');
  const sha = git('rev-parse', 'HEAD');
  git('checkout', '-q', '--detach', 'base');
  commit('unrelated');
  const out = path.join(root, 'output');
  for (const [tag, allowed] of [['base', true], ['current', true], ['unrelated', false]]) {
    git('checkout', '-q', '--detach', tag);
    fs.writeFileSync(out, '');
    const result = spawnSync('bash', ['-c', script], {
      cwd: root, encoding: 'utf8', env: { ...process.env, TAG: tag, GITHUB_SHA: sha, GITHUB_OUTPUT: out },
    });
    assert.equal(result.status, allowed ? 0 : 1, result.stdout + result.stderr);
    if (allowed) assert.equal(fs.readFileSync(out, 'utf8').trim(), 'sha=' + git('rev-parse', 'HEAD'));
    else assert.equal(fs.readFileSync(out, 'utf8'), '');
  }
});
test('release handoff artifacts have a one-day retention and matching download names', () => {
  const t = text('release.yml');
  const names = ['Unified-Unsigned-Files'];
  const uploads = t.split(/^ {6}- name: /m).filter((step) => step.includes('uses: actions/upload-artifact@'));
  const downloads = t.split(/^ {6}- name: /m).filter((step) => step.includes('uses: actions/download-artifact@'));
  assert.equal(uploads.length, names.length);
  assert.equal(downloads.length, names.length);
  for (const name of names) {
    const upload = uploads.find((step) => step.includes('name: ' + name + '\n'));
    assert.ok(upload, name);
    assert.match(upload, /retention-days: 1/);
    assert.match(upload, /if-no-files-found: error/);
    assert.ok(downloads.some((step) => step.includes('name: ' + name + '\n')), name);
  }
});

test('tracked AMO metadata remains consistent with the Firefox manifest', () => {
  const root = path.join(DIR, '..', '..');
  const metadata = JSON.parse(fs.readFileSync(path.join(root, 'amo-metadata.json'), 'utf8'));
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifests', 'firefox.json'), 'utf8'));
  assert.equal(metadata.name['en-US'], manifest.name);
  assert.ok(metadata.summary['en-US']);
  assert.ok(metadata.description['en-US']);
  assert.deepEqual(metadata.categories, ['other']);
  assert.equal(metadata.version.license, 'GPL-3.0-only');
  assert.ok(metadata.version.release_notes['en-US'].includes(manifest.version));
  assert.ok(metadata.version.approval_notes.includes('bash scripts/build.sh firefox'));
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
  for (const member of ['$chromium', '$firefox', '$source']) {
    assert.ok(t.includes(`"$(basename "${member}")"`), `${member} goes into the bundle`);
  }
  assert.ok(t.includes('python3 debug/build.py "$stage/source" dist/debug'));
  for (const name of ['debug/double-tap-to-refresh-chromium-debug.zip', 'debug/double-tap-to-refresh-firefox-debug.xpi']) assert.ok(t.includes(name));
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

test('publication uses the verified build commit and rechecks the tag', () => {
  const t = text('release.yml');
  assert.match(t, /sha: \$\{\{ steps\.revision\.outputs\.sha \}\}/);
  assert.match(t, /id: revision/);
  assert.match(t, /echo "sha=\$expected" >> "\$GITHUB_OUTPUT"/);
  const publish = t.split(/^  publish:$/m)[1];
  assert.match(publish, /EXPECTED_SHA: \$\{\{ needs\.build\.outputs\.sha \}\}/);
  assert.match(publish, /"\$sha" != "\$EXPECTED_SHA"/);
});
test('both workflows verify unsigned payloads against committed source', () => {
  for (const name of NAMES) {
    assert.match(text(name), /Verified extension payloads, including the bundled full GPLv3 license, against committed source\./);
  }
  assert.match(text('release.yml'), /python3 scripts\/verify-package\.py firefox "\$stage\/source" dist\/firefox-unsigned\.xpi --unsigned/);
});
test('unified release requires a tag on the selected branch and publishes only six unsigned/source assets', () => {
  const t = text('release.yml');
  assert.match(t, /tag:\n        description: Release tag[^\n]*\n        required: true/);
  assert.match(t, /git check-ref-format "refs\/tags\/\$TAG"/);
  assert.match(t, /git merge-base --is-ancestor "\$expected" "\$GITHUB_SHA"/);
  assert.match(t, /git rev-parse "refs\/tags\/\$TAG\^\{commit\}"/);
  assert.match(t, /cp dist\/chromium-source\.tar\.gz dist\/firefox-source\.tar\.gz/);
  assert.match(t, /stage_source "\$stage\/source" "\$epoch"/);
  const publish = t.split(/^  publish:$/m)[1];
  assert.match(publish, /needs: build/);
  assert.doesNotMatch(publish, /firefox-signed\.xpi|gh release delete-asset/);
  assert.match(publish, /gh api "repos\/\$REPO\/git\/ref\/tags\/\$TAG"/);
  assert.match(publish, /"\$sha" != "\$EXPECTED_SHA"/);
  const assets = ['chromium.zip', 'chromium-source.tar.gz', 'firefox-unsigned.xpi', 'firefox-source.tar.gz', 'chromium-debug.zip', 'firefox-debug.xpi'];
  assert.deepEqual(/files=\(([^)]+)\)/.exec(publish)[1].split(/\s+/).sort(), assets.map(a => 'release/' + a).sort());
  assert.match(publish, /for file in "\$\{files\[@\]\}"; do\n\s+test -s "\$file"/);
  const unsigned = t.split(/^ {6}- name: /m).find(step => step.startsWith('Hand over unsigned release files'));
  assert.ok(unsigned);
  assert.deepEqual([...unsigned.matchAll(/^ {12}dist\/(\S+)$/gm)].map(m => m[1]).sort(), assets.sort());
  const build = t.split(/^  publish:$/m)[0];
  const debug = build.indexOf('python3 debug/build.py "$stage/source" dist/debug');
  const staged = build.indexOf('stage_source "$stage/source" "$epoch"');
  assert.ok(staged >= 0 && debug > staged);
  assert.ok(build.includes('cp dist/debug/double-tap-to-refresh-chromium-debug.zip dist/chromium-debug.zip'));
  assert.ok(build.includes('cp dist/debug/double-tap-to-refresh-firefox-debug.xpi dist/firefox-debug.xpi'));
  assert.match(publish, /gh release upload "\$TAG" "\$\{files\[@\]\}" --repo "\$REPO" --clobber/);
  assert.doesNotMatch(t, /gh release create|gh release edit|gh release delete/);
});
