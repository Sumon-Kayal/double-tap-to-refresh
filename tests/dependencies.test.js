'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const root = path.join(__dirname, '..');
function fixture(t, existing = ['git','zip','unzip','nodejs','python','coreutils','findutils','sed','tar','gzip']) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dtr-deps-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.mkdirSync(path.join(dir, 'scripts'));
  for (const name of ['build-deps.sh','cleanup.sh','lib.sh']) fs.copyFileSync(path.join(root,'scripts',name),path.join(dir,'scripts',name));
  const bin = path.join(dir,'bin');
  fs.mkdirSync(bin);
  const prefix = path.join(dir,'prefix');
  fs.mkdirSync(path.join(prefix,'var/lib/dpkg'),{recursive:true});
  const db = path.join(dir,'packages.tsv');
  fs.writeFileSync(db,existing.map(p => p+'\t1\n').join(''));
  const executable = (name, body) => fs.writeFileSync(path.join(bin,name),'#!/usr/bin/env bash\nset -eu\n'+body,{mode:0o755});
  executable('dpkg-query', 'awk \'{print "installed\\t" $0}\' "$MOCK_DB"\n');
  executable('node', 'cat "$MOCK_DB.node-version" 2>/dev/null || echo v22.0.0\n');
  executable('apt-get', [
    'printf "%s\\n" "$*" >> "$MOCK_DB.calls"',
    'sim=false; op=',
    'while [ "$#" -gt 0 ]; do case "$1" in -s) sim=true ;; install|remove) op=$1 ;; --) shift; break ;; esac; shift; done',
    'case "$op" in',
    '  install)',
    '    if [ "$sim" = true ] && [ -f "$MOCK_DB.fail-simulation" ]; then exit 8; fi',
    '    for pkg in "$@" dependency; do',
    '      if [ "$sim" = true ]; then printf "Inst %s (1 mock)\\n" "$pkg"; else printf "%s\\t1\\n" "$pkg" >> "$MOCK_DB"; fi',
    '    done ;;',
    '  remove)',
    '    if [ "$sim" = true ]; then',
    '      for pkg in "$@"; do printf "Remv %s [1]\\n" "$pkg"; done',
    '      if [ -f "$MOCK_DB.extra" ]; then echo "Remv git [1]"; fi',
    '    else for pkg in "$@"; do awk -F "\\t" -v p="$pkg" \'$1!=p\' "$MOCK_DB" > "$MOCK_DB.tmp"; mv "$MOCK_DB.tmp" "$MOCK_DB"; done; fi ;;',
    '  *) exit 9 ;;',
    'esac',
  ].join('\n')+'\n');
  const env = {...process.env, GITHUB_ACTIONS:'false', TERMUX_VERSION:'mock', PREFIX:prefix, MOCK_DB:db, PATH:bin+':'+process.env.PATH};
  const run = (...args) => spawnSync('bash',args,{cwd:dir,env,encoding:'utf8'});
  const read = name => fs.readFileSync(path.join(dir,name),'utf8');
  return {dir,db,run,read};
}
test('dependency ledger records actual new packages and cleanup preserves pre-existing tools', t => {
  const h = fixture(t,['git','unzip','nodejs','python','coreutils','findutils','sed','tar','gzip']);
  const install = h.run('scripts/build-deps.sh','install');
  assert.equal(install.status,0,install.stderr);
  assert.equal(h.read('.build-deps/installed.tsv'),'dependency\t1\nzip\t1\n');
  assert.match(h.read('.build-deps/already-installed.tsv'),/^git\t1$/m);
  assert.notEqual(h.run('scripts/build-deps.sh','install').status,0);
  assert.equal(h.run('scripts/cleanup.sh').status,0);
  assert.match(h.read('packages.tsv'),/^zip\t1$/m);
  fs.writeFileSync(h.db+'.extra','');
  assert.notEqual(h.run('scripts/cleanup.sh','--apply').status,0);
  assert.match(h.read('packages.tsv'),/^git\t1$/m);
  fs.unlinkSync(h.db+'.extra');
  const cleaned = h.run('scripts/cleanup.sh','--apply');
  assert.equal(cleaned.status,0,cleaned.stderr);
  assert.match(h.read('packages.tsv'),/^git\t1$/m);
  assert.doesNotMatch(h.read('packages.tsv'),/^(zip|dependency)\t/m);
  assert.ok(fs.existsSync(path.join(h.dir,'.build-deps/cleaned')));
});
test('already-installed dependencies require no APT transaction; missing ledger is refused', t => {
  const h=fixture(t);
  assert.notEqual(h.run('scripts/cleanup.sh','--apply').status,0);
  assert.equal(h.run('scripts/build-deps.sh','install').status,0);
  assert.equal(h.read('.build-deps/installed.tsv'),'');
  assert.equal(h.run('scripts/cleanup.sh','--apply').status,0);
  assert.ok(!fs.existsSync(h.db+'.calls'));
});

test('all newly installed build tools and transitive dependencies can be removed', t => {
  const h=fixture(t,[]);
  assert.equal(h.run('scripts/build-deps.sh','install').status,0);
  assert.equal(h.read('.build-deps/already-installed.tsv'),'');
  assert.equal(h.read('.build-deps/installed.tsv').trim().split('\n').length,11);
  assert.equal(h.run('scripts/cleanup.sh','--apply').status,0);
  assert.equal(h.read('packages.tsv'),'');
});
test('cleanup preserves unrelated additions, upgraded dependencies and pre-existing Node LTS', t => {
  const h=fixture(t,['git','unzip','nodejs-lts','python','coreutils','findutils','sed','tar','gzip']);
  assert.equal(h.run('scripts/build-deps.sh','install').status,0);
  assert.match(h.read('.build-deps/already-installed.tsv'),/^nodejs-lts\t1$/m);
  fs.writeFileSync(h.db,h.read('packages.tsv').replace(/^zip\t1$/m,'zip\t2')+'unrelated\t1\n');
  const result=h.run('scripts/cleanup.sh','--apply');
  assert.equal(result.status,0,result.stderr);
  assert.match(h.read('packages.tsv'),/^zip\t2$/m);
  assert.match(h.read('packages.tsv'),/^unrelated\t1$/m);
  assert.match(h.read('packages.tsv'),/^nodejs-lts\t1$/m);
  assert.doesNotMatch(h.read('packages.tsv'),/^dependency\t/m);
});

test('failed install simulation allows retry without performing an installation', t => {
  const h=fixture(t,['git','unzip','nodejs','python','coreutils','findutils','sed','tar','gzip']);
  fs.writeFileSync(h.db+'.fail-simulation','');
  assert.notEqual(h.run('scripts/build-deps.sh','install').status,0);
  assert.ok(fs.existsSync(path.join(h.dir,'.build-deps/cleaned')));
  assert.doesNotMatch(h.read('packages.tsv'),/^zip\t/m);
  fs.unlinkSync(h.db+'.fail-simulation');
  const result=h.run('scripts/build-deps.sh','install');
  assert.equal(result.status,0,result.stderr);
  assert.match(h.read('.build-deps/installed.tsv'),/^zip\t1$/m);
});
test('old Node.js is refused without changing installed packages and can be retried', t => {
  const h=fixture(t);
  fs.writeFileSync(h.db+'.node-version','v16.20.2\n');
  const result=h.run('scripts/build-deps.sh','install');
  assert.notEqual(result.status,0);
  assert.match(result.stderr,/Node.js 18 or newer/);
  assert.ok(!fs.existsSync(h.db+'.calls'));
  fs.writeFileSync(h.db+'.node-version','v18.0.0\n');
  assert.equal(h.run('scripts/build-deps.sh','install').status,0);
});
test('cleanup distinguishes numerically equivalent but different package versions', t => {
  const h=fixture(t,['git','unzip','nodejs','python','coreutils','findutils','sed','tar','gzip']);
  assert.equal(h.run('scripts/build-deps.sh','install').status,0);
  const ledger=path.join(h.dir,'.build-deps/installed.tsv');
  fs.writeFileSync(ledger,h.read('.build-deps/installed.tsv').replace(/\t1$/gm,'\t1.1'));
  fs.writeFileSync(h.db,h.read('packages.tsv').replace(/^zip\t1$/m,'zip\t1.10').replace(/^dependency\t1$/m,'dependency\t1.1'));
  const result=h.run('scripts/cleanup.sh','--apply');
  assert.equal(result.status,0,result.stderr);
  assert.match(h.read('packages.tsv'),/^zip\t1.10$/m);
  assert.doesNotMatch(h.read('packages.tsv'),/^dependency\t/m);
});
