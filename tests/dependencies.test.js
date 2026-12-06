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
  executable('apt-get', [
    'printf "%s\\n" "$*" >> "$MOCK_DB.calls"',
    'case " $* " in',
    '  *" install "*)',
    '    if [[ " $* " == *" -s "* ]]; then printf "Inst zip (1 mock)\\nInst dependency (1 mock)\\n"; else printf "zip\\t1\\ndependency\\t1\\n" >> "$MOCK_DB"; fi ;;',
    '  *" remove "*)',
    '    if [[ " $* " == *" -s "* ]]; then',
    '      printf "Remv zip [1]\\nRemv dependency [1]\\n"',
    '      if [ -f "$MOCK_DB.extra" ]; then echo "Remv git [1]"; fi',
    '    else awk -F "\\t" \'$1!="zip" && $1!="dependency"\' "$MOCK_DB" > "$MOCK_DB.tmp"; mv "$MOCK_DB.tmp" "$MOCK_DB"; fi ;;',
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
