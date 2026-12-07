'use strict';
// Checks scripts/build.sh, scripts/make-archive.sh and .gitignore in a scratch copy of the project.
// Needs bash, zip, unzip, git, GNU tar and Python 3; each test skips itself when one is missing. Run: node --test

const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const ROOT = path.join(__dirname, '..');
const probe = { bash: ['--version'], zip: ['-v'], unzip: ['-v'], git: ['--version'], tar: ['--version'], python3: ['--version'] };
const missing = Object.keys(probe).find((tool) => spawnSync(tool, probe[tool], { stdio: 'ignore' }).status !== 0);
const SKIP = missing ? `needs ${missing}` : false;
const RECOVERY_SKIP = SKIP || (spawnSync('bash', ['-c', 'command -v sha256sum >/dev/null || command -v shasum >/dev/null'],
  { stdio: 'ignore' }).status !== 0 ? 'needs sha256sum or shasum' : false);

const read = (file) => fs.readFileSync(file);
const sha = (file) => crypto.createHash('sha256').update(read(file)).digest('hex');
const json = (file) => JSON.parse(read(file).toString('utf8'));
const run = (cmd, args, cwd, env = process.env) => spawnSync(cmd, args, { cwd, encoding: 'utf8', env });
const GIT = ['-c', 'user.name=Test', '-c', 'user.email=test@example.invalid'];
const commit = (dir, message) => assert.equal(run('git', [...GIT, 'commit', '-q', '-a', '-m', message], dir).status, 0);

// A scratch project holding just what the scripts need.
function scratch(t, { git = false } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dtr-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  for (const name of ['src', 'manifests', 'scripts', 'debug', 'LICENSE.md', '.gitignore', 'source-date-epoch']) {
    fs.cpSync(path.join(ROOT, name), path.join(dir, name), { recursive: true });
  }
  if (git) {
    assert.equal(run('git', ['init', '-q'], dir).status, 0);
    assert.equal(run('git', ['add', '-A'], dir).status, 0);
    commit(dir, 'test');
  }
  return dir;
}

const build = (dir, ...args) => run('bash', ['scripts/build.sh', ...args], dir);
const files = (dir) => {
  const out = [];
  const walk = (rel) => {
    for (const entry of fs.readdirSync(path.join(dir, rel), { withFileTypes: true })) {
      const next = path.join(rel, entry.name);
      if (entry.isDirectory()) walk(next);
      else out.push(next.split(path.sep).join('/'));
    }
  };
  walk('.');
  return out.map((f) => f.replace(/^\.\//, '')).sort();
};
// Match the junk filenames removed by scripts/build.sh without filtering actual build output.
const sourceFiles = (dir) => files(dir).filter((file) => {
  const name = path.posix.basename(file);
  return name !== '.DS_Store' && name !== 'Thumbs.db' && !name.endsWith('~');
});
const zipList = (file) => run('unzip', ['-Z1', file]).stdout.trim().split('\n').sort();
const tarList = (file) => run('tar', ['-tzf', file]).stdout.trim().split('\n');
const label = (manifest) => manifest.version_name ?? manifest.version;

test('build.sh makes both folders from src, the manifest and the license saved as LICENSE.txt', { skip: SKIP }, (t) => {
  const dir = scratch(t);
  const junk = ['.DS_Store', 'icons/Thumbs.db', 'shared.js~'];
  for (const file of junk) fs.writeFileSync(path.join(dir, 'src', file), 'ignored build junk');
  const expected = sourceFiles(path.join(dir, 'src'));
  const result = build(dir);
  assert.equal(result.status, 0, result.stderr);

  for (const browser of ['chromium', 'firefox']) {
    const manifest = json(path.join(dir, 'manifests', `${browser}.json`));
    const out = path.join(dir, browser);
    assert.deepEqual(read(path.join(out, 'manifest.json')), read(path.join(dir, 'manifests', `${browser}.json`)));
    assert.deepEqual(read(path.join(out, 'LICENSE.txt')), read(path.join(dir, 'LICENSE.md')), 'LICENSE.txt is the license, unchanged');
    assert.ok(!fs.existsSync(path.join(out, 'LICENSE.md')), 'only LICENSE.txt travels with a build');
    for (const file of expected) {
      assert.deepEqual(read(path.join(out, file)), read(path.join(dir, 'src', file)), `${file} is copied unchanged`);
    }
    assert.deepEqual(files(out), [...expected, 'LICENSE.txt', 'manifest.json'].sort(), `${browser}/ holds nothing else`);
    const extension = browser === 'chromium' ? 'zip' : 'xpi';
    const pkg = path.join(dir, 'dist', `double-tap-to-refresh-${browser}-${label(manifest)}.${extension}`);
    const listed = zipList(pkg);
    for (const file of junk) {
      assert.ok(!fs.existsSync(path.join(out, file)), `${browser}/${file} is excluded`);
      assert.ok(!listed.includes(file), `${file} is not packaged in ${browser}`);
    }

    const referenced = [
      ...Object.values(manifest.icons),
      ...Object.values(manifest.action.default_icon),
      ...manifest.content_scripts.flatMap((cs) => cs.js),
      manifest.options_ui.page,
      manifest.background.service_worker ?? manifest.background.scripts[0],
    ];
    for (const file of referenced) assert.ok(fs.existsSync(path.join(out, file)), `${browser}/${file} is missing`);
  }
});

test('build.sh zips each folder: manifest at the root, same files, no folder entries, named after the label', { skip: SKIP }, (t) => {
  const dir = scratch(t);
  assert.equal(build(dir).status, 0);
  const cases = [['chromium', 'zip'], ['firefox', 'xpi']];
  for (const [browser, extension] of cases) {
    const manifest = json(path.join(dir, 'manifests', `${browser}.json`));
    const pkg = path.join(dir, 'dist', `double-tap-to-refresh-${browser}-${label(manifest)}.${extension}`);
    assert.ok(fs.existsSync(pkg), `${pkg} was not made`);
    const listed = zipList(pkg);
    assert.deepEqual(listed, files(path.join(dir, browser)));
    assert.ok(listed.includes('manifest.json'), 'manifest.json sits at the root of the package');
    assert.ok(listed.every((name) => !name.endsWith('/')), 'no folder entries');
  }
  assert.equal(fs.readdirSync(path.join(dir, 'dist')).length, 4);
  for (const browser of ['chromium', 'firefox']) {
    assert.match(read(path.join(dir, 'dist', `.build-epoch-${browser}`)).toString(), /^\d+\n$/);
  }
});

test('the same source gives byte-identical packages, even after the files were touched', { skip: SKIP }, (t) => {
  const dir = scratch(t);
  assert.equal(build(dir).status, 0);
  const names = fs.readdirSync(path.join(dir, 'dist')).sort();
  const before = names.map((n) => sha(path.join(dir, 'dist', n)));

  const later = new Date('2031-05-05T05:05:05Z');
  for (const file of files(path.join(dir, 'src'))) fs.utimesSync(path.join(dir, 'src', file), later, later);
  fs.utimesSync(path.join(dir, 'LICENSE.md'), later, later);
  assert.equal(build(dir).status, 0);
  assert.deepEqual(fs.readdirSync(path.join(dir, 'dist')).sort(), names);
  assert.deepEqual(names.map((n) => sha(path.join(dir, 'dist', n))), before);
});

test('build.sh builds one browser on request and rejects anything else', { skip: SKIP }, (t) => {
  const dir = scratch(t);
  assert.equal(build(dir, 'firefox').status, 0);
  assert.ok(fs.existsSync(path.join(dir, 'firefox', 'manifest.json')));
  assert.ok(!fs.existsSync(path.join(dir, 'chromium')), 'chromium/ was not asked for');

  const wrong = build(dir, 'safari');
  assert.equal(wrong.status, 2);
  assert.match(wrong.stderr, /usage/);
  assert.equal(build(dir, 'firefox', 'chromium').status, 2);
});

test('local debug options select browsers, keep normal outputs separate and share the source epoch', { skip: SKIP }, (t) => {
  const dir = scratch(t, { git: true });
  const debugDir = path.join(dir, 'dist', 'debug');
  const chromeDebug = 'double-tap-to-refresh-chromium-debug.zip';
  const firefoxDebug = 'double-tap-to-refresh-firefox-debug.xpi';
  const help = build(dir, '--help');
  assert.equal(help.status, 0);
  assert.match(help.stdout, /--debug\|--with-debug/);
  for (const args of [['--wrong'], ['firefox', '--wrong'], ['firefox', '--debug', '--with-debug'], ['--debug', 'firefox']]) {
    assert.equal(build(dir, ...args).status, 2, args.join(' '));
  }
  const single = build(dir, 'firefox', '--debug');
  assert.equal(single.status, 0, single.stderr);
  assert.deepEqual(fs.readdirSync(debugDir), [firefoxDebug]);
  assert.ok(!fs.existsSync(path.join(dir, 'firefox')));
  assert.ok(!fs.existsSync(path.join(dir, 'chromium')));
  const firefoxHash = sha(path.join(debugDir, firefoxDebug));
  const direct = run('python3', ['debug/build.py', '.', 'dist/direct', '--browser', 'firefox'], dir);
  assert.equal(direct.status, 0, direct.stderr);
  assert.equal(sha(path.join(dir, 'dist', 'direct', firefoxDebug)), firefoxHash);
  const chromium = build(dir, 'chromium', '--with-debug');
  assert.equal(chromium.status, 0, chromium.stderr);
  assert.ok(fs.existsSync(path.join(dir, 'chromium', 'manifest.json')));
  assert.ok(!fs.existsSync(path.join(dir, 'firefox')));
  assert.ok(!zipList(path.join(dir, 'dist', 'double-tap-to-refresh-chromium-' + label(json(path.join(dir, 'manifests', 'chromium.json'))) + '.zip')).some(n => n.startsWith('debug/')));
  assert.equal(sha(path.join(debugDir, firefoxDebug)), firefoxHash, 'unselected debug package is unchanged');
  const combined = build(dir, 'all', '--with-debug');
  assert.equal(combined.status, 0, combined.stderr);
  assert.deepEqual(fs.readdirSync(debugDir).sort(), [chromeDebug, firefoxDebug]);
  assert.equal(sha(path.join(debugDir, firefoxDebug)), firefoxHash);
  const normalPackages = fs.readdirSync(path.join(dir, 'dist')).filter(n => n.endsWith('.zip') || n.endsWith('.xpi'));
  const normalHashes = normalPackages.map(n => sha(path.join(dir, 'dist', n)));
  assert.equal(build(dir, '--debug').status, 0);
  assert.deepEqual(normalPackages.map(n => sha(path.join(dir, 'dist', n))), normalHashes);
  assert.equal(build(dir).status, 0);
  assert.deepEqual(normalPackages.map(n => sha(path.join(dir, 'dist', n))), normalHashes);
});

test('build.sh needs a license: LICENSE.md, or LICENSE as a fallback', { skip: SKIP }, (t) => {
  const none = scratch(t);
  fs.rmSync(path.join(none, 'LICENSE.md'));
  const failed = spawnSync('bash', ['scripts/build.sh'], {
    cwd: none, encoding: 'utf8', env: { ...process.env, GITHUB_ACTIONS: 'true' },
  });
  assert.notEqual(failed.status, 0);
  assert.match(failed.stderr, /license is missing/);
  assert.doesNotMatch(failed.stderr, /Attempting to download/);

  const empty = scratch(t);
  fs.writeFileSync(path.join(empty, 'LICENSE.md'), '');
  const rejected = build(empty);
  assert.notEqual(rejected.status, 0);
  assert.match(rejected.stderr, /license is empty/);

  const plain = scratch(t);
  fs.renameSync(path.join(plain, 'LICENSE.md'), path.join(plain, 'LICENSE'));
  assert.equal(build(plain).status, 0);
  assert.deepEqual(read(path.join(plain, 'firefox', 'LICENSE.txt')), read(path.join(plain, 'LICENSE')));
});

test('local license recovery verifies the original bytes and aborts safely on failed or invalid downloads', { skip: RECOVERY_SKIP }, (t) => {
  for (const mode of ['success', 'offline', 'invalid', 'local']) {
    const dir = scratch(t);
    const bin = path.join(dir, 'mock-bin');
    fs.mkdirSync(bin);
    if (mode !== 'local') fs.rmSync(path.join(dir, 'LICENSE.md'));
    fs.writeFileSync(path.join(bin, 'curl'), `#!/usr/bin/env bash
set -eu
printf 'called' > download-called
while [ "$1" != --output ]; do shift; done
case "$RECOVERY_MODE" in
  success) cp "$LICENSE_FIXTURE" "$2" ;;
  offline) printf 'partial' > "$2"; exit 6 ;;
  invalid) printf '<html>error</html>' > "$2" ;;
  *) exit 99 ;;
esac
`, { mode: 0o755 });
    const result = spawnSync('bash', ['scripts/build.sh', 'chromium'], {
      cwd: dir, encoding: 'utf8', env: { ...process.env, GITHUB_ACTIONS: 'false',
        PATH: `${bin}${path.delimiter}${process.env.PATH}`, RECOVERY_MODE: mode,
        LICENSE_FIXTURE: path.join(ROOT, 'LICENSE.md') },
    });
    assert.equal(fs.existsSync(path.join(dir, 'download-called')), mode !== 'local');
    assert.ok(!fs.readdirSync(dir).some((name) => name.startsWith('.license-download.')));
    if (mode === 'success' || mode === 'local') {
      assert.equal(result.status, 0, result.stderr);
      assert.deepEqual(read(path.join(dir, 'LICENSE.md')), read(path.join(ROOT, 'LICENSE.md')));
      assert.deepEqual(read(path.join(dir, 'chromium', 'LICENSE.txt')), read(path.join(ROOT, 'LICENSE.md')));
    } else {
      assert.notEqual(result.status, 0);
      assert.match(result.stderr, mode === 'offline' ? /no local license.*no internet/ : /does not match/);
      assert.ok(!fs.existsSync(path.join(dir, 'LICENSE.md')));
      assert.ok(!fs.existsSync(path.join(dir, 'dist')));
    }
  }
});

test('make-archive.sh packs extension/ and source/ under <browser>-<branch>-<mode>-<version>.tar.gz', { skip: SKIP }, (t) => {
  const dir = scratch(t, { git: true });
  assert.equal(build(dir).status, 0);
  const version = json(path.join(dir, 'manifests', 'firefox.json')).version;
  const pkg = fs.readdirSync(path.join(dir, 'dist')).find((n) => n.endsWith('.xpi'));
  fs.copyFileSync(path.join(dir, 'dist', pkg), path.join(dir, 'dist', 'firefox-signed.xpi'));

  const made = run('bash', ['scripts/make-archive.sh', 'firefox', 'development', 'feature/x y', 'dist/firefox-signed.xpi'], dir);
  assert.equal(made.status, 0, made.stderr);
  assert.equal(made.stdout.trim(), `dist/firefox-feature-x-y-development-${version}.tar.gz`, 'the path is the only thing on stdout');

  const archive = path.join(dir, made.stdout.trim());
  const listed = tarList(archive);
  for (const entry of ['extension/firefox-unsigned.xpi', 'source/manifests/firefox.json', 'source/manifests/chromium.json',
    'source/scripts/build.sh', 'source/LICENSE.md', 'source/src/shared.js', 'source/.gitignore', 'source/source-date-epoch']) {
    assert.ok(listed.includes(entry), `${entry} is missing`);
  }
  assert.ok(listed.every((e) => /^(extension|source)(\/|$)/.test(e)), 'only extension/ and source/ at the top');
  assert.ok(!listed.some((e) => /^source\/(chromium|firefox|dist)\//.test(e)), 'build output is not source');
  assert.ok(!listed.includes('extension/firefox-signed.xpi'), 'an unsigned XPI is never labeled signed, even when its input name says so');
  const inside = spawnSync('tar', ['-xzOf', archive, 'extension/firefox-unsigned.xpi']).stdout;
  assert.deepEqual(inside, read(path.join(dir, 'dist', 'firefox-signed.xpi')), 'the package is stored unchanged');

  const again = run('bash', ['scripts/make-archive.sh', 'firefox', 'development', 'feature/x y', 'dist/firefox-signed.xpi'], dir);
  assert.equal(sha(path.join(dir, again.stdout.trim())), sha(archive), 'the same input gives the same archive');
});

test('local Firefox archive names follow signature entries, not the input filename', { skip: SKIP }, (t) => {
  const dir = scratch(t, { git: true });
  assert.equal(build(dir, 'firefox').status, 0);
  const pkg = fs.readdirSync(path.join(dir, 'dist')).find((n) => n.endsWith('.xpi'));
  const input = 'dist/firefox-unsigned.xpi';
  fs.copyFileSync(path.join(dir, 'dist', pkg), path.join(dir, input));
  const pack = () => run('bash', ['scripts/make-archive.sh', 'firefox', 'development', 'main', input], dir);
  const add = (...names) => {
    const result = run('python3', ['-c',
      'import sys, zipfile\nwith zipfile.ZipFile(sys.argv[1], "a") as z:\n for name in sys.argv[2:]: z.writestr(name, b"fixture, not an authenticated signature")',
      input, ...names], dir);
    assert.equal(result.status, 0, result.stderr);
  };
  add('META-INF/mozilla.rsa');
  const partial = pack();
  assert.notEqual(partial.status, 0);
  assert.match(partial.stderr, /incomplete Mozilla signature files/);
  add('META-INF/manifest.mf', 'META-INF/mozilla.sf');
  const signed = pack();
  assert.equal(signed.status, 0, signed.stderr);
  const archive = path.join(dir, signed.stdout.trim());
  assert.ok(tarList(archive).includes('extension/firefox-signed.xpi'));
  assert.ok(!tarList(archive).includes('extension/firefox-unsigned.xpi'));
  assert.deepEqual(spawnSync('tar', ['-xzOf', archive, 'extension/firefox-signed.xpi']).stdout,
    read(path.join(dir, input)));
  add('META-INF/cose.sig');
  assert.match(pack().stderr, /incomplete Mozilla signature files/);
});


test('make-archive.sh names Chromium archives and release builds correctly', { skip: SKIP }, (t) => {
  const dir = scratch(t, { git: true });
  assert.equal(build(dir, 'chromium').status, 0);
  const version = json(path.join(dir, 'manifests', 'chromium.json')).version;
  const pkg = fs.readdirSync(path.join(dir, 'dist')).find((n) => n.endsWith('.zip'));
  fs.copyFileSync(path.join(dir, 'dist', pkg), path.join(dir, 'dist', 'chromium.zip'));

  const made = run('bash', ['scripts/make-archive.sh', 'chromium', 'release', 'main', 'dist/chromium.zip'], dir);
  assert.equal(made.status, 0, made.stderr);
  assert.equal(made.stdout.trim(), `dist/chromium-main-release-${version}.tar.gz`);
  assert.ok(tarList(path.join(dir, made.stdout.trim())).includes('extension/chromium.zip'));
});

test('make-archive.sh refuses bad input and tracked files that look like secrets', { skip: SKIP }, (t) => {
  const dir = scratch(t, { git: true });
  assert.equal(build(dir, 'chromium').status, 0);
  const pkg = fs.readdirSync(path.join(dir, 'dist')).find((n) => n.endsWith('.zip'));
  fs.copyFileSync(path.join(dir, 'dist', pkg), path.join(dir, 'dist', 'chromium.zip'));
  const pack = (...args) => run('bash', ['scripts/make-archive.sh', ...args], dir);

  assert.equal(pack('chromium', 'staging', 'main', 'dist/chromium.zip').status, 2, 'unknown mode');
  assert.equal(pack('opera', 'release', 'main', 'dist/chromium.zip').status, 2, 'unknown browser');
  assert.notEqual(pack('chromium', 'release', 'main', 'dist/nope.zip').status, 0, 'missing package');

  fs.writeFileSync(path.join(dir, '.env'), 'TOKEN=not-a-real-secret\n');
  fs.writeFileSync(path.join(dir, 'signing.pem'), 'not a real key\n');
  assert.equal(run('git', ['add', '-f', '.env', 'signing.pem'], dir).status, 0);
  commit(dir, 'oops');
  const refused = pack('chromium', 'release', 'main', 'dist/chromium.zip');
  assert.notEqual(refused.status, 0);
  assert.match(refused.stderr, /\.env/);
  assert.match(refused.stderr, /signing\.pem/);
  assert.equal(refused.stdout, '', 'no archive path is printed');
  assert.ok(!fs.readdirSync(path.join(dir, 'dist')).some((n) => n.endsWith('.tar.gz')), 'no archive was left behind');
});

test('.gitignore keeps the generated folders, signing leftovers and secrets out of git', { skip: SKIP }, (t) => {
  const dir = scratch(t, { git: true });
  for (const ignored of ['chromium/manifest.json', 'chrome/manifest.json', 'firefox/manifest.json', 'dist/x.zip',
    'web-ext-artifacts/x.xpi', 'node_modules/x/index.js', '.env', '.env.local', 'key.pem']) {
    assert.equal(run('git', ['check-ignore', '-q', ignored], dir).status, 0, `${ignored} should be ignored`);
  }
  for (const tracked of ['src/shared.js', 'manifests/chromium.json', 'tests/build.test.js', '.github/workflows/release.yml', 'scripts/build.sh']) {
    assert.equal(run('git', ['check-ignore', '-q', tracked], dir).status, 1, `${tracked} must not be ignored`);
  }
});

test('source_epoch honors the tracked fallback without overriding the environment, Git or archive epoch', { skip: SKIP }, (t) => {
  const dir = scratch(t);
  const env = { ...process.env };
  delete env.SOURCE_DATE_EPOCH;
  const epoch = (overrides = env) => run('bash', ['-c', 'set -euo pipefail; . scripts/lib.sh; source_epoch'], dir, overrides);
  const fallback = read(path.join(dir, 'source-date-epoch')).toString().trim();
  assert.match(fallback, /^\d+$/);
  assert.equal(epoch().stdout.trim(), fallback);
  const built = run('bash', ['scripts/build.sh'], dir, env);
  assert.equal(built.status, 0, built.stderr);
  for (const browser of ['chromium', 'firefox']) {
    assert.equal(read(path.join(dir, 'dist', `.build-epoch-${browser}`)).toString().trim(), fallback);
  }
  fs.writeFileSync(path.join(dir, '.source-date-epoch'), '1800000000\n');
  assert.equal(epoch().stdout.trim(), '1800000000', 'archive epoch takes precedence over tracked fallback');
  assert.equal(run('git', ['init', '-q'], dir).status, 0);
  assert.equal(run('git', ['add', '-A'], dir).status, 0);
  commit(dir, 'epoch precedence');
  assert.equal(epoch().stdout.trim(), run('git', ['log', '-1', '--format=%ct'], dir).stdout.trim());
  assert.equal(epoch({ ...env, SOURCE_DATE_EPOCH: '1700000000' }).stdout.trim(), '1700000000');
  fs.rmSync(path.join(dir, '.git'), { recursive: true, force: true });
  fs.rmSync(path.join(dir, '.source-date-epoch'));
  fs.writeFileSync(path.join(dir, 'source-date-epoch'), 'invalid\n');
  const invalid = epoch();
  assert.notEqual(invalid.status, 0);
  assert.match(invalid.stderr, /invalid fallback build epoch in source-date-epoch/);
  fs.rmSync(path.join(dir, 'source-date-epoch'));
  assert.equal(epoch().stdout.trim(), '1767225600', 'last-resort fallback remains available');
});

// An archive has no .git; it must retain the exact timestamp selected at packaging time.
test('source archive rebuilds reproduce the original packages without Git or epoch overrides', { skip: SKIP }, (t) => {
  const dir = scratch(t, { git: true });
  const env = { ...process.env };
  delete env.SOURCE_DATE_EPOCH;
  const runWithoutEpoch = (cmd, args, cwd) => run(cmd, args, cwd, env);
  fs.writeFileSync(path.join(dir, '.source-date-epoch'), '1800000000\n');
  assert.equal(runWithoutEpoch('bash', ['scripts/build.sh'], dir).status, 0);
  const pkg = fs.readdirSync(path.join(dir, 'dist')).find((name) => name.endsWith('.zip'));
  const original = sha(path.join(dir, 'dist', pkg));
  const made = runWithoutEpoch('bash', ['scripts/make-archive.sh', 'chromium', 'release', 'main', `dist/${pkg}`], dir);
  assert.equal(made.status, 0, made.stderr);
  const extracted = path.join(dir, 'extracted');
  fs.mkdirSync(extracted);
  assert.equal(runWithoutEpoch('tar', ['-xzf', path.join(dir, made.stdout.trim()), '-C', extracted], dir).status, 0);
  const source = path.join(extracted, 'source');
  const gitEpoch = runWithoutEpoch('git', ['log', '-1', '--format=%ct'], dir).stdout.trim();
  assert.equal(fs.readFileSync(path.join(source, '.source-date-epoch'), 'utf8').trim(), gitEpoch,
    'ordinary checkout uses Git even if an archived epoch exists');
  assert.equal(runWithoutEpoch('bash', ['scripts/build.sh', 'chromium'], source).status, 0);
  assert.equal(sha(path.join(source, 'dist', pkg)), original);
});

test('archive preserves separate command-scoped build epochs for both browsers', { skip: SKIP }, (t) => {
  const dir = scratch(t, { git: true });
  const env = { ...process.env };
  delete env.SOURCE_DATE_EPOCH;
  for (const [browser, epoch] of [['chromium', '1800000001'], ['firefox', '1800000103']]) {
    const built = spawnSync('bash', ['scripts/build.sh', browser], {
      cwd: dir, encoding: 'utf8', env: { ...env, SOURCE_DATE_EPOCH: epoch },
    });
    assert.equal(built.status, 0, built.stderr);
  }
  for (const [browser, epoch, ext, renamed] of [
    ['chromium', '1800000001', '.zip', 'chromium.zip'],
    ['firefox', '1800000103', '.xpi', 'firefox-unsigned.xpi'],
  ]) {
    const pkg = fs.readdirSync(path.join(dir, 'dist')).find((name) => name.startsWith(`double-tap-to-refresh-${browser}-`) && name.endsWith(ext));
    fs.copyFileSync(path.join(dir, 'dist', pkg), path.join(dir, 'dist', renamed));
    const made = spawnSync('bash', ['scripts/make-archive.sh', browser, 'development', 'main', `dist/${renamed}`], {
      cwd: dir, encoding: 'utf8', env,
    });
    assert.equal(made.status, 0, made.stderr);
    const extracted = path.join(dir, 'dist', `extracted-${browser}`);
    fs.mkdirSync(extracted);
    assert.equal(run('tar', ['-xzf', path.join(dir, made.stdout.trim()), '-C', extracted], dir).status, 0);
    const source = path.join(extracted, 'source');
    assert.equal(read(path.join(source, '.source-date-epoch')).toString().trim(), epoch);
    const rebuilt = spawnSync('bash', ['scripts/build.sh', browser], { cwd: source, encoding: 'utf8', env });
    assert.equal(rebuilt.status, 0, rebuilt.stderr);
    assert.equal(sha(path.join(source, 'dist', pkg)), sha(path.join(dir, 'dist', pkg)));
  }
});

// A package built from the working tree must travel with the source it was built from.
function packer(dir, browser = 'chromium') {
  assert.equal(build(dir, browser).status, 0);
  const extension = browser === 'chromium' ? '.zip' : '.xpi';
  const packaged = browser === 'chromium' ? 'chromium.zip' : 'firefox-unsigned.xpi';
  const pkg = fs.readdirSync(path.join(dir, 'dist'))
    .find((n) => n.startsWith(`double-tap-to-refresh-${browser}-`) && n.endsWith(extension));
  fs.copyFileSync(path.join(dir, 'dist', pkg), path.join(dir, 'dist', packaged));
  return () => run('bash', ['scripts/make-archive.sh', browser, 'development', 'main', `dist/${packaged}`], dir);
}

test('make-archive.sh refuses uncommitted changes and accepts a package rebuilt after commit', { skip: SKIP }, (t) => {
  const dir = scratch(t, { git: true });
  let pack = packer(dir);
  assert.equal(pack().status, 0, 'a clean tree is fine: build output is ignored by git');

  fs.appendFileSync(path.join(dir, 'src', 'shared.js'), '// edited\n');
  const edited = pack();
  assert.notEqual(edited.status, 0);
  assert.match(edited.stderr, /uncommitted changes/);
  commit(dir, 'edit');
  pack = packer(dir);
  const rebuilt = run('unzip', ['-p', 'dist/chromium.zip', 'shared.js'], dir);
  assert.equal(rebuilt.status, 0, rebuilt.stderr);
  assert.equal(rebuilt.stdout, run('git', ['show', 'HEAD:src/shared.js'], dir).stdout);
  assert.equal(pack().status, 0, 'the rebuilt package can be archived with the committed edit');

  fs.writeFileSync(path.join(dir, 'src', 'new.js'), '// git does not know this file yet\n');
  assert.match(pack().stderr, /uncommitted changes/, 'a new file counts too');
  fs.rmSync(path.join(dir, 'src', 'new.js'));

  fs.chmodSync(path.join(dir, 'scripts', 'build.sh'), 0o644);
  assert.equal(pack().status, 0, 'a mode change alone is not a change of content');
});

test('the secret check also catches token, secret and credential file names in any letter case', { skip: SKIP }, (t) => {
  const dir = scratch(t, { git: true });
  const pack = packer(dir);
  const names = ['api-token.txt', 'credentials.json', 'Secrets.yml', 'deploy.PEM', 'config/.env.production'];
  for (const name of names) {
    fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    fs.writeFileSync(path.join(dir, name), 'not a real secret\n');
  }
  assert.equal(run('git', ['add', '-f', ...names], dir).status, 0);
  commit(dir, 'names');

  const refused = pack();
  assert.notEqual(refused.status, 0);
  for (const name of names) assert.ok(refused.stderr.includes(name), `${name} should be named in the refusal`);
  assert.ok(!fs.readdirSync(path.join(dir, 'dist')).some((n) => n.endsWith('.tar.gz')), 'no archive was made');
});

test('refuse_secret_like_files, which the test release also runs, fails on a committed .env and passes on a clean repo', { skip: SKIP }, (t) => {
  const dir = scratch(t, { git: true });
  const check = () => run('bash', ['-c', '. scripts/lib.sh; refuse_secret_like_files'], dir);
  assert.equal(check().status, 0, check().stderr);

  fs.writeFileSync(path.join(dir, '.env'), 'X=1\n');
  assert.equal(run('git', ['add', '-f', '.env'], dir).status, 0);
  commit(dir, 'env');
  const refused = check();
  assert.notEqual(refused.status, 0);
  assert.match(refused.stderr, /\.env/);
});

// A clean Git checkout alone does not prove that a prebuilt package is current.
test('archive rejects stale packages after a source change is committed', { skip: SKIP }, (t) => {
  const dir = scratch(t, { git: true });
  const pack = packer(dir);
  fs.appendFileSync(path.join(dir, 'src', 'shared.js'), '// new committed content\n');
  commit(dir, 'update runtime');
  const refused = pack();
  assert.notEqual(refused.status, 0);
  assert.match(refused.stderr, /package differs from archived source.*shared.js/);
  assert.equal(refused.stdout, '');
  assert.ok(!fs.readdirSync(path.join(dir, 'dist')).some((n) => n.endsWith('.tar.gz')));
});

test('payload verification rejects missing, extra, changed and duplicate files, permits only known Firefox signatures', { skip: SKIP }, (t) => {
  const dir = scratch(t);
  assert.equal(build(dir).status, 0);
  const verify = (browser, ...args) => run('python3', ['scripts/verify-package.py', browser, '.', 'modified.zip', ...args], dir);
  const modify = (browser, mode) => {
    const script = `import json, sys, zipfile, warnings
from pathlib import Path
browser, mode = sys.argv[1:]
pkg = next(Path('dist').glob(f'double-tap-to-refresh-{browser}-*'))
with zipfile.ZipFile(pkg) as original, zipfile.ZipFile('modified.zip', 'w') as changed:
    for name in original.namelist():
        if (mode, name) in [('missing', 'shared.js'), ('missing-license', 'LICENSE.txt')]: continue
        data = original.read(name)
        if name == 'manifest.json' and mode == 'format': data = json.dumps(json.loads(data), sort_keys=True).encode()
        if name == 'manifest.json' and mode == 'permissions':
            manifest = json.loads(data)
            manifest['permissions'].append('tabs')
            data = json.dumps(manifest).encode()
        changed.writestr(name, b'changed' if (mode, name) in [('changed', 'shared.js'), ('changed-license', 'LICENSE.txt'), ('changed-notice', 'options.html')] else data)
    if mode == 'extra': changed.writestr('META-INF/extra.js', b'extra')
    if mode == 'signature': changed.writestr('META-INF/mozilla.rsa', b'fixture, not a real signature')
    if mode == 'duplicate':
        warnings.simplefilter('ignore', UserWarning)
        changed.writestr('shared.js', b'duplicate')
`;
    const result = run('python3', ['-c', script, browser, mode], dir);
    assert.equal(result.status, 0, result.stderr);
  };
  for (const browser of ['chromium', 'firefox']) {
    for (const mode of ['missing', 'extra', 'changed', 'duplicate', 'missing-license', 'changed-license', 'changed-notice']) {
      modify(browser, mode);
      const result = verify(browser);
      assert.notEqual(result.status, 0, `${browser} ${mode}`);
      assert.match(result.stderr, /package differs|duplicate ZIP entries/);
    }
    modify(browser, 'format');
    assert.notEqual(verify(browser, '--unsigned').status, 0);
    assert.equal(verify(browser).status, browser === 'firefox' ? 0 : 1);
    modify(browser, 'permissions');
    assert.notEqual(verify(browser).status, 0);
    modify(browser, 'signature');
    assert.notEqual(verify(browser, '--unsigned').status, 0);
    assert.equal(verify(browser).status, browser === 'firefox' ? 0 : 1);
  }
});

test('the unsigned Firefox signing directory must contain the unchanged license and notice', { skip: SKIP }, (t) => {
  const dir = scratch(t);
  assert.equal(build(dir, 'firefox').status, 0);
  const verify = () => run('python3', ['scripts/verify-package.py', 'firefox', '.', 'firefox', '--unsigned'], dir);
  assert.equal(verify().status, 0, verify().stderr);
  const license = path.join(dir, 'firefox', 'LICENSE.txt');
  fs.rmSync(license);
  assert.match(verify().stderr, /missing=.*LICENSE.txt/);
  fs.writeFileSync(license, 'short notice only');
  assert.match(verify().stderr, /changed=.*LICENSE.txt/);
  fs.copyFileSync(path.join(dir, 'LICENSE.md'), license);
  fs.appendFileSync(path.join(dir, 'firefox', 'options.html'), '<!-- modified notice -->');
  assert.match(verify().stderr, /changed=.*options.html/);
  fs.copyFileSync(path.join(dir, 'src', 'options.html'), path.join(dir, 'firefox', 'options.html'));
  assert.equal(verify().status, 0);
  fs.writeFileSync(path.join(dir, 'LICENSE.md'), '');
  assert.match(verify().stderr, /empty license in source/);
});

test('test release workflow exports five payloads with debug packages in debug/ with individual checksums and reproducible packages', { skip: SKIP || (spawnSync('sha256sum', ['--version'], { stdio: 'ignore' }).status !== 0 ? 'needs sha256sum' : false) }, (t) => {
  const dir = scratch(t, { git: true });
  const workflow = fs.readFileSync(path.join(ROOT, '.github', 'workflows', 'test release.yml'), 'utf8');
  const body = workflow.split('id: build\n        run: |\n')[1].split('\n      # archive:')[0];
  assert.ok(body);
  const script = body.replace(/^ {10}/gm, '');
  const result = spawnSync('bash', ['-c', script], { cwd: dir, encoding: 'utf8', env: {
    ...process.env, SOURCE_DATE_EPOCH: '1800000000', GITHUB_OUTPUT: path.join(dir, 'dist', 'output'), GITHUB_STEP_SUMMARY: path.join(dir, 'dist', 'summary'),
  } });
  assert.equal(result.status, 0, result.stderr);
  const bundle = path.join(dir, 'dist', 'test-release-bundle.tar.gz');
  const names = tarList(bundle);
  const chromeName = 'double-tap-to-refresh-chromium-' + label(json(path.join(dir, 'manifests', 'chromium.json'))) + '.zip';
  const firefoxName = 'double-tap-to-refresh-firefox-' + label(json(path.join(dir, 'manifests', 'firefox.json'))) + '.xpi';
  const exports = new Map([
    [chromeName.replace(/\.zip$/, '-unsigned.zip'), chromeName],
    [firefoxName.replace(/\.xpi$/, '-unsigned.xpi'), firefoxName],
    ['debug/double-tap-to-refresh-chromium-debug-unsigned.zip', 'debug/double-tap-to-refresh-chromium-debug.zip'],
    ['debug/double-tap-to-refresh-firefox-debug-unsigned.xpi', 'debug/double-tap-to-refresh-firefox-debug.xpi'],
    ['source.tar.gz', 'source.tar.gz'],
  ]);
  assert.deepEqual(names.sort(), [...exports.keys(), 'SHA256SUMS'].sort());
  const extracted = path.join(dir, 'dist', 'bundle-extracted');
  fs.mkdirSync(extracted);
  assert.equal(run('tar', ['-xzf', bundle, '-C', extracted], dir).status, 0);
  const checksums = read(path.join(extracted, 'SHA256SUMS')).toString('utf8').trim().split('\n');
  assert.equal(checksums.length, 5);
  const expected = [...exports].map(([name, local]) => {
    const digest = sha(path.join(extracted, name));
    assert.equal(digest, sha(path.join(dir, 'dist', local)), name + ' matches local payload');
    return digest + '  ' + name;
  });
  assert.deepEqual(checksums.sort(), expected.sort());
  assert.equal(run('sha256sum', ['--check', '--strict', 'SHA256SUMS'], extracted).status, 0);
  const summary = read(path.join(dir, 'dist', 'summary')).toString('utf8');
  for (const line of checksums) assert.ok(summary.includes(line), line);
  assert.ok(summary.includes(sha(bundle) + '  dist/test-release-bundle.tar.gz'));
  for (const name of exports.keys()) {
    const file = path.join(extracted, name);
    const original = read(file);
    fs.appendFileSync(file, 'tampered');
    assert.notEqual(run('sha256sum', ['--check', '--strict', 'SHA256SUMS'], extracted).status, 0, name);
    fs.writeFileSync(file, original);
  }
  assert.equal(run('sha256sum', ['--check', '--strict', 'SHA256SUMS'], extracted).status, 0);
  const source = path.join(dir, 'dist', 'extracted');
  fs.mkdirSync(source);
  assert.equal(run('tar', ['-xzf', path.join(dir, 'dist', 'source.tar.gz'), '-C', source], dir).status, 0);
  assert.equal(read(path.join(source, '.source-date-epoch')).toString().trim(), '1800000000');
  const env = { ...process.env };
  delete env.SOURCE_DATE_EPOCH;
  const rebuilt = run('bash', ['scripts/build.sh'], source, env);
  assert.equal(rebuilt.status, 0, rebuilt.stderr);
  const debug = run('python3', ['debug/build.py', '.', 'dist/debug'], source, env);
  assert.equal(debug.status, 0, debug.stderr);
  for (const [name, local] of exports) {
    if (name === 'source.tar.gz') continue;
    assert.equal(sha(path.join(source, 'dist', local)), sha(path.join(extracted, name)), name);
  }
  for (const [browser, ext] of [['chromium', 'zip'], ['firefox', 'xpi']]) {
    const pkg = 'dist/debug/double-tap-to-refresh-' + browser + '-debug.' + ext;
    assert.notEqual(run('python3', ['scripts/verify-package.py', browser, '.', pkg, '--unsigned'], dir).status, 0);
    const manifest = JSON.parse(run('unzip', ['-p', pkg, 'manifest.json'], dir).stdout);
    assert.equal(manifest.name, '__MSG_extensionName__');
    assert.equal(manifest.action.default_title, manifest.name);
    assert.equal(manifest.default_locale, 'en');
    const localeDir = path.join(dir, 'src', '_locales');
    const localeFiles = fs.readdirSync(localeDir).map(tag => '_locales/' + tag + '/messages.json').sort();
    assert.ok(localeFiles.includes('_locales/en/messages.json'));
    assert.deepEqual(zipList(path.join(dir, pkg)).filter(name => name.startsWith('_locales/')), localeFiles);
    const normal = 'dist/double-tap-to-refresh-' + browser + '-' + label(json(path.join(dir, 'manifests', browser + '.json'))) + '.' + ext;
    for (const name of localeFiles) {
      const original = json(path.join(dir, 'src', name));
      const normalCatalog = JSON.parse(run('unzip', ['-p', normal, name], dir).stdout);
      const debugCatalog = JSON.parse(run('unzip', ['-p', pkg, name], dir).stdout);
      assert.deepEqual(normalCatalog, original, browser + ': ' + name + ' normal');
      assert.deepEqual(debugCatalog, {
        ...original, extensionName: { ...original.extensionName, message: original.extensionName.message + ' [Debug]' },
      }, browser + ': ' + name + ' debug');
    }
  }
  const first = sha(bundle);
  assert.equal(spawnSync('bash', ['-c', script], { cwd: dir, encoding: 'utf8', env: {
    ...process.env, SOURCE_DATE_EPOCH: '1800000000', GITHUB_OUTPUT: path.join(dir, 'dist', 'output'), GITHUB_STEP_SUMMARY: path.join(dir, 'dist', 'summary'),
  } }).status, 0);
  assert.equal(sha(bundle), first, 'test bundle is also reproducible');
});

test('Release builds six unsigned payloads and a verified checksum manifest with reproducible isolated debug packages', { skip: SKIP || (spawnSync('sha256sum', ['--version'], { stdio: 'ignore' }).status !== 0 ? 'needs sha256sum' : false) }, (t) => {
  const dir = scratch(t, { git: true });
  const workflow = fs.readFileSync(path.join(ROOT, '.github', 'workflows', 'release.yml'), 'utf8');
  const step = workflow.split(/^ {6}- name: /m).find(s => s.startsWith('Build and verify unsigned packages and source archives'));
  assert.ok(step);
  const script = step.split('        run: |\n')[1].replace(/^ {10}/gm, '');
  const env = { ...process.env, SOURCE_DATE_EPOCH: '1800000000', GITHUB_STEP_SUMMARY: path.join(dir, 'dist', 'summary') };
  const result = run('bash', ['-c', script], dir, env);
  assert.equal(result.status, 0, result.stderr);
  const dist = path.join(dir, 'dist');
  const assets = ['chromium.zip', 'firefox-unsigned.xpi', 'chromium-source.tar.gz', 'firefox-source.tar.gz', 'chromium-debug.zip', 'firefox-debug.xpi'];
  for (const asset of assets) assert.ok(fs.statSync(path.join(dist, asset)).size > 0, asset);
  const manifestPath = path.join(dist, 'SHA256SUMS');
  const expected = assets.map(asset => sha(path.join(dist, asset)) + '  ' + asset).join('\n') + '\n';
  assert.equal(read(manifestPath).toString('utf8'), expected);
  const publish = workflow.split(/^  publish:$/m)[1];
  const guard = publish.split('          # Compare the complete canonical manifest')[1].split('          if ! draft=')[0].split('          (\n')[1].split('          )')[0].replace(/^ {12}/gm, '');
  const verify = () => run('bash', ['-euo', 'pipefail', '-c', guard.replace(/^cd release\n/m, '')], dist);
  assert.equal(verify().status, 0, 'publication checksum guard accepts exact payloads');
  for (const asset of assets) {
    const file = path.join(dist, asset);
    const original = read(file);
    fs.appendFileSync(file, 'tampered');
    assert.notEqual(verify().status, 0, asset);
    fs.writeFileSync(file, original);
  }
  for (const invalid of [expected.split('\n').slice(1).join('\n'), expected + expected, expected + '0'.repeat(64) + '  unexpected.zip\n']) {
    fs.writeFileSync(manifestPath, invalid);
    assert.notEqual(verify().status, 0, 'invalid checksum manifest must be rejected');
  }
  fs.writeFileSync(manifestPath, expected);
  assert.equal(verify().status, 0);
  assert.ok(read(path.join(dist, 'summary')).toString('utf8').includes(expected));
  assert.equal(sha(path.join(dist, assets[2])), sha(path.join(dist, assets[3])));
  const source = path.join(dist, 'rebuild');
  fs.mkdirSync(source);
  assert.equal(run('tar', ['-xzf', path.join(dist, assets[2]), '-C', source], dir).status, 0);
  const localEnv = { ...process.env };
  delete localEnv.SOURCE_DATE_EPOCH;
  const rebuild = run('bash', ['scripts/build.sh', '--with-debug'], source, localEnv);
  assert.equal(rebuild.status, 0, rebuild.stderr);
  for (const [browser, extension, production] of [['chromium', 'zip', 'chromium.zip'], ['firefox', 'xpi', 'firefox-unsigned.xpi']]) {
    const manifest = json(path.join(source, 'manifests', browser + '.json'));
    const debug = browser + '-debug.' + extension;
    const rebuiltNormal = path.join(source, 'dist', 'double-tap-to-refresh-' + browser + '-' + label(manifest) + '.' + extension);
    const rebuiltDebug = path.join(source, 'dist', 'debug', 'double-tap-to-refresh-' + debug);
    assert.equal(sha(path.join(dist, production)), sha(rebuiltNormal));
    assert.equal(sha(path.join(dist, debug)), sha(rebuiltDebug));
    assert.ok(!zipList(path.join(dist, production)).some(n => n.startsWith('debug/')));
    assert.ok(zipList(path.join(dist, debug)).includes('debug/logger.js'));
    assert.ok(!zipList(path.join(dist, debug)).some(n => n.startsWith('META-INF/')));
    assert.notEqual(run('python3', ['scripts/verify-package.py', browser, '.', 'dist/' + debug, '--unsigned'], dir).status, 0);
  }
  assert.ok(!fs.existsSync(path.join(dist, 'firefox-signed.xpi')), 'build job must not sign anything');
});
