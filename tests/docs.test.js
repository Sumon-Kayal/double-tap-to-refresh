'use strict';
// The docs (README.md and docs/) say things about the code, the manifests, the scripts and
// the workflows. Each test here takes one of those claims and checks it against the thing it describes, so a change that
// the other side does not follow fails. Nothing here starts a browser, and the historical changelog is only read for the links and headings
// that the docs link to.
// Run: node --test

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const read = (...parts) => fs.readFileSync(path.join(ROOT, ...parts), 'utf8');
const README = read('README.md');
const SPEC = read('docs', 'SPEC.md');
const INSTALL = read('docs', 'INSTALL.md');
const USAGE = read('docs', 'USAGE.md');
const DEVELOPMENT = read('docs', 'DEVELOPMENT.md');
const RELEASES = read('docs', 'RELEASES.md');
const TESTING = read('docs', 'TESTING.md');
const INDEX = read('docs', 'README.md');
const SHARED = read('src', 'shared.js');
const SOURCES = fs.readdirSync(path.join(ROOT, 'src')).filter((f) => f.endsWith('.js')).map((f) => read('src', f)).join('\n');
const chromium = JSON.parse(read('manifests', 'chromium.json'));
const firefox = JSON.parse(read('manifests', 'firefox.json'));
const gecko = firefox.browser_specific_settings.gecko;
const geckoAndroid = firefox.browser_specific_settings.gecko_android;
const WORKFLOWS = fs.readdirSync(path.join(ROOT, '.github', 'workflows')).filter((f) => f.endsWith('.yml')).sort();
const workflow = (file) => read('.github', 'workflows', file);
const BUILDING = read('docs', 'BUILDING.md');
const GUIDES = fs.readdirSync(path.join(ROOT, 'docs', 'building')).filter((f) => f.endsWith('.md')).sort();
const DOC_FILES = ['README.md', 'debug/README.md', 'Screenshots/README.md', ...fs.readdirSync(path.join(ROOT, 'docs')).filter((f) => f.endsWith('.md')).sort().map((f) => `docs/${f}`), ...GUIDES.map((f) => `docs/building/${f}`)];
const docText = (file) => read(...file.split('/'));

const context = vm.createContext({ chrome: {} });
vm.runInContext(SHARED, context, { filename: 'shared.js' });
const { DEFAULTS, LIMITS, DEFAULT_POSITION } = JSON.parse(JSON.stringify(context.DTR)); // plain data only
const constant = (name) => Number(new RegExp(`const ${name} = (\\d+)`).exec(SHARED)[1]);
const percent = (fraction) => Math.round(fraction * 100);
const label = (manifest) => manifest.version_name ?? manifest.version;
const startsWith = (text, prefix) => text.split('\n').find((l) => l.startsWith(prefix));

test('Usage and installation guides and SPEC give the settings, limits and defaults that the code has', () => {
  const transparency = `${percent(LIMITS.transparency.min)}–${percent(LIMITS.transparency.max)} %`;
  const rows = [
    ['Transparency', transparency, `${percent(DEFAULTS.transparency)} %`],
    ['Size', `${LIMITS.size.min}–${LIMITS.size.max} px`, `${DEFAULTS.size} px`],
    ['Double-tap timing', `${LIMITS.doubleTapMs.min}–${LIMITS.doubleTapMs.max} ms`, `${DEFAULTS.doubleTapMs} ms`],
  ];
  for (const [name, range, fallback] of rows) {
    const readme = startsWith(USAGE, `| ${name}`);
    assert.ok(readme?.endsWith(`| ${range} | ${fallback} |`), `Usage and installation guides ${name}: expected ... | ${range} | ${fallback} |, found: ${readme}`);
    assert.equal(startsWith(SPEC, `| ${name} |`), `| ${name} | ${fallback} | ${range} |`, `SPEC appendix A, ${name}`);
  }

  const lookNames = { dark: 'Dark', light: 'Light', glass: 'Liquid Glass' };
  const lookRange = [...context.DTR.LOOKS].map(look => lookNames[look]).join(' / ');
  const defaultLook = lookNames[DEFAULTS.look];
  assert.equal(startsWith(USAGE, '| Look |'), `| Look | ${lookRange} | ${defaultLook} |`);
  assert.equal(startsWith(SPEC, '| Look |'), `| Look | ${defaultLook} | ${lookRange} |`);
  assert.ok(README.includes(`**Restore defaults** use ${defaultLook},`));
  assert.ok(JSON.parse(read('amo-metadata.json')).version.release_notes['en-US'].includes(`Restore defaults use ${defaultLook},`));

  const hold = constant('HOLD_MS');
  const slop = constant('SLOP_PX');
  const gap = constant('EDGE_GAP');
  assert.equal(startsWith(SPEC, '| Hold before drag'), `| Hold before drag | ${hold} ms | fixed |`);
  assert.equal(startsWith(SPEC, '| Movement tolerance'), `| Movement tolerance | ${slop} px | fixed |`);
  assert.equal(startsWith(SPEC, '| Gap to viewport edge'), `| Gap to viewport edge | ${gap} px | fixed |`);
  for (const phrase of [
    `${DEFAULTS.size} px by default`,
    `The default is ${DEFAULTS.doubleTapMs} ms`,
    `Movement up to ${slop} px may still count as a tap`,
    `A press becomes a drag after ${hold} ms without moving more than ${slop} px`,
    `${gap} px gap on every side`,
    `(${transparency}, default ${percent(DEFAULTS.transparency)} %)`,
    `size (${LIMITS.size.min}–${LIMITS.size.max} px)`,
  ]) {
    assert.ok(SPEC.includes(phrase), `SPEC should say: ${phrase}`);
  }

  assert.equal(DEFAULT_POSITION.x, 1, 'the docs say "right edge"');
  const start = `right edge, ${percent(DEFAULT_POSITION.y)} % down`;
  assert.ok(USAGE.includes(start), `Usage and installation guides should say: ${start}`);
  assert.ok(SPEC.includes(start), `SPEC should say: ${start}`);
  const seconds = (hold / 1000).toFixed(1);
  assert.ok(INSTALL.includes(`about ${seconds} s`) && USAGE.includes(`~${seconds} s`), `Usage and installation guides should give the hold as ${seconds} s`);
});

test('README, installation and development guides and SPEC match the manifests', () => {
  const chrome = Number(chromium.minimum_chrome_version);
  const desktop = Number.parseInt(gecko.strict_min_version, 10);
  assert.equal(desktop, Number.parseInt(geckoAndroid.strict_min_version, 10), 'the docs give one Firefox number for desktop and Android');
  assert.ok(README.includes(`| **Browsers** | Firefox ${desktop}+ (desktop and Android), Chromium ${chrome}+ |`));
  assert.ok(SPEC.includes(`Chromium ${chrome}+ and Firefox ${desktop}+`));
  for (const key of [
    `minimum_chrome_version: "${chromium.minimum_chrome_version}"`,
    `gecko.strict_min_version: "${gecko.strict_min_version}"`,
    `gecko_android.strict_min_version: "${geckoAndroid.strict_min_version}"`,
  ]) {
    assert.ok(SPEC.includes(key), `SPEC section 6.3 should show ${key}`);
  }

  assert.ok(README.includes(`| **Version** | ${label(chromium)} |`));
  assert.ok(DEVELOPMENT.includes(`Chromium shows the version as \`${label(chromium)}\`; Firefox shows \`${firefox.version}\``));
  assert.ok(DEVELOPMENT.includes(`double-tap-to-refresh-chromium-${label(chromium)}.zip`));
  assert.ok(DEVELOPMENT.includes(`double-tap-to-refresh-firefox-${label(firefox)}.xpi`));
  assert.ok(INSTALL.includes(`double-tap-to-refresh-firefox-${label(firefox)}.xpi`), 'installation guide should use the current unsigned XPI filename');

  const ids = INSTALL.match(/double-tap-to-refresh@[\w.-]+/g) ?? [];
  assert.ok(ids.length > 0, 'installation guide names the add-on ID');
  for (const id of ids) assert.equal(id, gecko.id, 'installation guide names the add-on ID that manifests/firefox.json has');

  assert.deepEqual(chromium.permissions, ['storage']);
  assert.ok(README.includes('`storage` only') && README.includes('`http://` and `https://` pages, top frame only'));
});

test('the size of the per-page script in README and SPEC matches the files', () => {
  const bytes = ['locale.js', 'shared.js', 'content.js'].reduce((sum, f) => sum + fs.statSync(path.join(ROOT, 'src', f)).size, 0);
  for (const [name, text] of [['README', README], ['SPEC', SPEC]]) {
    const claimed = Number(/about (\d+) KB/.exec(text)?.[1]);
    assert.ok(claimed > 0, `${name} should state the size`);
    assert.ok(Math.abs(claimed * 1000 - bytes) <= 1000, `${name} says about ${claimed} KB, but locale.js + shared.js + content.js are ${bytes} bytes`);
  }
});

test('the browser-check count in TESTING is the number of checks in tests/e2e/run.js (counted, not run)', () => {
  const claimed = Number(/\((\d+) browser checks\)/.exec(TESTING)?.[1]);
  const actual = (read('tests', 'e2e', 'run.js').match(/^\s*(?:await\s+)?check\(/gm) || []).length;
  assert.equal(claimed, actual);
});

test('what the SPEC says about the page, the network and the code is true of the source', () => {
  const claims = [
    [/closed shadow root/, /attachShadow\(\{ mode: 'closed' \}\)/],
    [/highest z-index/, /HOST_Z_INDEX = '2147483647'/],
    [/hidden when printing/, /beforeprint/],
    [/put back \(at most five times\)/, /\+\+attempts > 5/],
    [/`tabs\.create` fallback/, /openOptionsPage[\s\S]*tabs\.create/],
  ];
  for (const [inSpec, inSource] of claims) {
    assert.match(SPEC, inSpec);
    assert.match(SOURCES, inSource, `the source should do what the SPEC says (${inSpec})`);
  }
  assert.match(SPEC, /makes no network requests/);
  assert.doesNotMatch(SOURCES, /\bfetch\(|\bXMLHttpRequest\b|\bWebSocket\b|\bsendBeacon\b|\bEventSource\b/, 'no network requests');
  assert.match(SPEC, /never a `<style>` element or a `style` attribute/);
  assert.doesNotMatch(SOURCES, /createElement\(['"]style['"]\)|setAttribute\(['"]style['"]/, 'styled only through the CSSOM');
});

test('every script is named in documentation, and documentation shows the usage the scripts print', () => {
  for (const entry of fs.readdirSync(path.join(ROOT, 'scripts'), { withFileTypes: true })) {
    if (entry.isFile()) assert.ok(DEVELOPMENT.includes(entry.name), `documentation should name scripts/${entry.name}`); // not a stray __pycache__/
  }
  const build = /echo "usage: scripts\/build\.sh (.+?)" >&2/.exec(read('scripts', 'build.sh'))[1];
  const archive = /echo "usage: scripts\/make-archive\.sh (.+?)" >&2/.exec(read('scripts', 'make-archive.sh'))[1];
  for (const [name, doc] of [['development and release guides', DEVELOPMENT + '\n' + RELEASES], ['BUILDING.md', BUILDING]]) {
    assert.ok(doc.includes(`bash scripts/build.sh ${build}`), `${name} should show bash scripts/build.sh ${build}`);
    assert.ok(doc.includes(`bash scripts/make-archive.sh ${archive}`), `${name} should show bash scripts/make-archive.sh ${archive}`);
  }

  const makeArchive = read('scripts', 'make-archive.sh');
  assert.ok(makeArchive.includes('$browser-$safe_branch-$mode-$version.tar.gz'), 'the archive is named <browser>-<branch>-<mode>-<version>.tar.gz');
  for (const browser of ['chromium', 'firefox']) {
    assert.ok(RELEASES.includes(`${browser}-<branch>-<mode>-<version>.tar.gz`), `documentation should show the ${browser} archive name`);
  }
  const verifier = read('scripts', 'verify-package.py');
  assert.ok(makeArchive.includes('--archive-name'), 'archive naming must follow verified payload classification');
  for (const inner of ['chromium.zip', 'firefox-unsigned.xpi', 'firefox-signed.xpi']) {
    assert.ok(verifier.includes(`"${inner}"`) && RELEASES.includes(inner) && BUILDING.includes(inner), `${inner} is classified and documented`);
  }
  if (read('scripts', 'lib.sh').includes('.source-date-epoch')) {
    assert.ok(RELEASES.includes('.source-date-epoch'), 'documentation should explain .source-date-epoch');
  }
  if (read('scripts', 'lib.sh').includes('secret_like_files()')) {
    assert.ok(RELEASES.includes('secret_like_files'), 'documentation should say where the list of secret-like names lives');
  }
  if (read('scripts', 'lib.sh').includes('uncommitted changes')) {
    assert.ok(RELEASES.includes('uncommitted changes'), 'documentation should say that make-archive.sh needs a committed tree');
  }
});

test('RELEASES describes the workflows as they are: names, jobs, secrets, artifacts and retention', () => {
  for (const file of WORKFLOWS) {
    const name = /^name: (.+)$/m.exec(workflow(file))[1];
    assert.ok(RELEASES.includes(`\`${file}\``), `RELEASES should name ${file}`);
    assert.ok(RELEASES.includes(`**${name}**`), `RELEASES should call ${file} **${name}**`);
  }

  const jobs = ['release.yml', 'push_mozilla_AMO.yml'].flatMap(file => [...workflow(file).matchAll(/^ {2}[\w-]+:\n {4}name: (.+)$/gm)].map(m => m[1]));
  assert.equal(jobs.length, 5, 'the release workflows have five jobs in total');
  for (const job of jobs) assert.ok(RELEASES.includes(`*${job}*`), `RELEASES should name the job *${job}*`);

  const secrets = new Set(WORKFLOWS.flatMap((f) => [...workflow(f).matchAll(/secrets\.(\w+)/g)].map((m) => m[1])));
  assert.deepEqual([...secrets].sort(), ['AMO_SIGNING_API_KEY', 'AMO_SIGNING_API_SECRET']);
  for (const secret of secrets) assert.ok(RELEASES.includes(`\`${secret}\``), `RELEASES should name the secret ${secret}`);

  const release = workflow('release.yml');
  const uploads = ['release.yml', 'push_mozilla_AMO.yml'].flatMap(file => workflow(file).split(/^ {6}- name: /m).filter(step => step.includes('uses: actions/upload-artifact@')));
  for (const artifact of ['Unified-Unsigned-Files', 'AMO-Firefox-Source', 'AMO-Firefox-Unsigned-Dir', 'AMO-Firefox-Signed']) {
    const upload = uploads.find((step) => step.includes('name: ' + artifact + '\n'));
    assert.ok(upload && /retention-days: 1/.test(upload), artifact);
    assert.ok(RELEASES.includes(artifact), `RELEASES should name ${artifact}`);
  }
  assert.ok(RELEASES.includes('kept for one day'));
  assert.ok(RELEASES.includes('one-day artifact'));

  const assets = ['chromium.zip', 'chromium-source.tar.gz', 'firefox-signed.xpi', 'firefox-unsigned.xpi', 'firefox-source.tar.gz', 'chromium-debug.zip', 'firefox-debug.xpi', 'SHA256SUMS'];
  for (const asset of assets) {
    assert.ok(RELEASES.includes('`' + asset + '`'), asset + ' should be documented in RELEASES');
    assert.ok(INSTALL.includes('`' + asset + '`'), asset + ' should be documented in INSTALL');
    assert.ok(BUILDING.includes('`' + asset + '`'), asset + ' should be documented in BUILDING');
  }
  const testRelease = workflow('test release.yml');
  const days = Number(/retention-days: (\d+)/.exec(testRelease)[1]);
  assert.ok(RELEASES.includes(`kept ${days} days`), 'RELEASES should give the retention of the test release');
  for (const file of ['test-release-bundle.tar.gz', 'source.tar.gz', 'SHA256SUMS']) {
    assert.ok(testRelease.includes(file) && RELEASES.includes(file), `${file} is made by the test release and named in RELEASES`);
  }
  assert.match(release, /^ {6}tag:\n {8}description: Release tag[^\n]*\n {8}required: true/m);
  assert.ok(RELEASES.includes('**tag**'), 'RELEASES should explain the tag input');
});

test('every repo path named in the docs exists', () => {
  const missing = [];
  for (const file of DOC_FILES.filter((f) => f !== 'docs/CHANGELOG.md')) {
    const text = docText(file);
    const named = [
      ...[...text.matchAll(/`([^`\n]+)`/g)].map((m) => m[1]), // `src/shared.js`
      ...[...text.matchAll(/(?<![\w./:-])((?:src|scripts|tests|manifests|docs|\.github)\/[\w.\-/]*)/g)].map((m) => m[1]), // bash scripts/build.sh
    ];
    for (const token of named) {
      const name = token.replace(/^\.\//, '').replace(/[.,:;]+$/, '');
      const isPath = /^(src|scripts|tests|manifests|docs|\.github)\/[\w./-]*$/.test(name) || /^(LICENSE|CHANGELOG|README|SPEC|BUILDING)\.md$/.test(name);
      if (isPath && !fs.existsSync(path.join(ROOT, name))) missing.push(`${file}: ${token}`);
    }
  }
  assert.deepEqual([...new Set(missing)], []);
});

test('the development guide project layout lists real paths and the main folders', () => {
  const block = /## Project layout\n+```\n([\s\S]*?)```/.exec(DEVELOPMENT)?.[1];
  assert.ok(block, 'development guide has a Project layout block');
  const listed = block.split('\n').filter((l) => /^\S/.test(l)).map((l) => l.split(/\s+/)[0]);
  const generated = ['chromium/', 'firefox/', 'dist/']; // made by scripts/build.sh, so they may not exist
  for (const entry of listed) {
    if (!generated.includes(entry)) assert.ok(fs.existsSync(path.join(ROOT, entry)), `${entry} is listed but does not exist`);
  }
  const tops = new Set(listed.map((entry) => entry.split('/')[0]));
  for (const folder of ['src', 'manifests', 'scripts', 'tests', '.github', 'docs', 'README.md', 'LICENSE.md']) assert.ok(tops.has(folder), `${folder} should be in the layout`);
  for (const guide of GUIDES) assert.ok(block.includes(guide), `the layout should name docs/building/${guide}`);
  for (const file of DOC_FILES.filter((f) => f.startsWith('docs/') && !f.startsWith('docs/building/'))) {
    assert.ok(listed.includes(file), `${file} should be in the documented project layout`);
    if (file !== 'docs/README.md') assert.ok(INDEX.includes(`(${file.slice(5)})`), `${file} should be linked from the documentation index`);
  }
});

// GitHub's heading anchors: lower case, formatting and punctuation dropped, spaces to hyphens, repeats numbered.
function slug(heading) {
  return heading
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/[*~]/g, '')
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}_ -]/gu, '')
    .replace(/ /g, '-');
}

function anchors(text) {
  const seen = new Map();
  const found = new Set();
  let fenced = false;
  for (const line of text.split('\n')) {
    if (line.startsWith('```')) fenced = !fenced;
    const heading = fenced ? null : /^#{1,6}\s+(.*?)\s*#*\s*$/.exec(line);
    if (!heading) continue;
    const base = slug(heading[1]);
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    found.add(count === 0 ? base : `${base}-${count}`);
  }
  return found;
}

test('every relative link and heading anchor in the docs resolves', () => {
  const headings = new Map();
  const headingsOf = (file) => {
    if (!headings.has(file)) headings.set(file, anchors(docText(file)));
    return headings.get(file);
  };
  const broken = [];
  for (const file of DOC_FILES) {
    const markdown = docText(file).replace(/```[\s\S]*?```/g, '');
    const targets = [...markdown.matchAll(/\[[^\]]*\]\(([^)\s]+)\)/g), ...markdown.matchAll(/^\[[^\]\n]+\]:\s+(\S+)/gm), ...markdown.matchAll(/\b(?:src|href)="([^"]+)"/g)];
    for (const [, target] of targets) {
      if (/^[a-z][a-z0-9+.-]*:/i.test(target)) continue; // https://, mailto:
      const [relative, fragment] = target.split('#');
      const destination = relative ? path.posix.normalize(path.posix.join(path.posix.dirname(file), relative)) : file;
      if (!fs.existsSync(path.join(ROOT, destination))) broken.push(`${file}: ${target} (no such file)`);
      else if (fragment && !(destination.endsWith('.md') && headingsOf(destination).has(fragment))) broken.push(`${file}: ${target} (no such heading)`);
    }
  }
  assert.deepEqual(broken, []);
});

test('BUILDING.md lists the tools the scripts and tests need, and matches the build output and the workflows', () => {
  const need = BUILDING.split(/^## /m).find((section) => section.startsWith('What you need'));
  assert.ok(need, 'BUILDING.md has a "What you need" section');
  const probed = /const probe = \{([^}]*)\}/.exec(read('tests', 'build.test.js'))[1].match(/\b\w+(?=:)/g);
  assert.ok(read('scripts', 'make-archive.sh').includes('gzip'), 'make-archive.sh packs with gzip');
  for (const tool of [...probed, 'gzip', 'node', 'python3']) assert.ok(need.includes(`\`${tool}\``), `"What you need" should list ${tool}`);

  const versions = new Set(WORKFLOWS.flatMap((f) => [...workflow(f).matchAll(/node-version: '(\d+)'/g)].map((m) => m[1])));
  assert.equal(versions.size, 1, 'every workflow uses the same Node version');
  assert.ok(BUILDING.includes(`the GitHub workflows use ${[...versions][0]}`), 'BUILDING.md should name the Node version the workflows use');

  const build = read('scripts', 'build.sh');
  assert.ok(build.includes('Built $target $label (version $version): $target/ and $package'), 'the message BUILDING.md quotes');
  assert.ok(BUILDING.includes(`Built firefox ${label(firefox)} (version ${firefox.version}): firefox/ and dist/double-tap-to-refresh-firefox-${label(firefox)}.xpi`));
  assert.ok(build.includes('double-tap-to-refresh-$target-$label.$extension'));
  assert.ok(BUILDING.includes('double-tap-to-refresh-chromium-<label>.zip') && BUILDING.includes('double-tap-to-refresh-firefox-<label>.xpi'));

  const scripts = ['build.sh', 'make-archive.sh', 'lib.sh'].map((f) => read('scripts', f)).join('\n').replace(/\s+/g, ' ');
  const messages = [...BUILDING.matchAll(/`error: ([^`]+)`/g)].map((m) => m[1]);
  assert.ok(messages.length >= 4, 'the troubleshooting table quotes the scripts\' error messages');
  for (const message of messages) assert.ok(scripts.includes(message.replace(/\s+/g, ' ')), `no script prints "error: ${message}"`);
});

test('each system guide links back, shows build and test commands, and is listed in the build guide and documentation index', () => {
  assert.deepEqual(GUIDES, ['linux.md', 'macos.md', 'termux.md', 'windows.md']);
  assert.ok(README.includes('[BUILDING.md](docs/BUILDING.md)'), 'README should link to BUILDING.md');
  for (const guide of GUIDES) {
    const text = docText(`docs/building/${guide}`);
    assert.ok(BUILDING.includes(`(building/${guide})`), `BUILDING.md should link to ${guide}`);
    assert.ok(INDEX.includes(`(building/${guide})`), `documentation index should link to ${guide}`);
    assert.ok(text.includes('(../BUILDING.md)'), `${guide} should link back to BUILDING.md`);
    assert.ok(text.includes('bash scripts/build.sh') && text.includes('node --test'), `${guide} should show the build and test commands`);
  }
});

test('the Linux guide has install steps for Ubuntu, Debian, openSUSE, Arch and Fedora', () => {
  const linux = docText('docs/building/linux.md');
  for (const distro of ['Ubuntu', 'Debian', 'openSUSE', 'Arch', 'Fedora']) {
    const section = linux.split(/^## /m).find((s) => s.startsWith(`${distro}\n`));
    assert.ok(section, `linux.md should have a ${distro} section`);
    const commands = /```sh\n([\s\S]*?)```/.exec(section)?.[1] ?? '';
    for (const pkg of ['git', 'zip', 'unzip']) assert.match(commands, new RegExp(`\\b${pkg}\\b`), `${distro}: install ${pkg}`);
    assert.match(commands, /\bpython3?\b/, `${distro}: install Python`);
    assert.match(commands, /\bnodejs/, `${distro}: install Node.js`);
  }
});

test('the docs run scripts with bash, because a fresh clone may not have the executable bit set', () => {
  const offenders = [];
  for (const file of DOC_FILES) {
    for (const line of docText(file).split('\n')) {
      const explains = line.includes('Permission denied') || line.includes('Run the scripts with `bash`');
      if (/(^|[\s`(])\.\/scripts\//.test(line) && !explains) offenders.push(`${file}: ${line.trim()}`);
    }
  }
  assert.deepEqual(offenders, []);
});
