'use strict';
// The license travels with the code: every source file names it, the options page links to the text,
// and the docs say the same thing everywhere. Run: node --test

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const text = (...parts) => fs.readFileSync(path.join(ROOT, ...parts), 'utf8');
const sources = fs.readdirSync(path.join(ROOT, 'src')).filter((name) => /\.(js|css|html)$/.test(name));

test('every source file starts with the copyright line and the SPDX identifier', () => {
  assert.ok(sources.length >= 6, 'expected the extension sources');
  for (const name of sources) {
    const head = text('src', name).slice(0, 700);
    assert.match(head, /Copyright \(C\) 20\d\d Sumon Kayal/, `src/${name}: copyright line`);
    assert.match(head, /SPDX-License-Identifier: GPL-3\.0-only/, `src/${name}: SPDX identifier`);
    assert.doesNotMatch(text('src', name), /GPL-3\.0-or-later/, `src/${name}: the project is GPL-3.0-only`);
  }
});

test('LICENSE.md is the GNU General Public License, version 3', () => {
  const license = text('LICENSE.md');
  assert.match(license, /GNU GENERAL PUBLIC LICENSE\s+Version 3, 29 June 2007/);
  assert.match(license, /END OF TERMS AND CONDITIONS/);
});

test('README and CHANGELOG name the same license as the source files', () => {
  for (const file of ['README.md', 'docs/CHANGELOG.md']) {
    assert.match(text(file), /GPL-3\.0-only/, `${file} names GPL-3.0-only`);
  }
  assert.match(text('README.md'), /Copyright \(C\) 20\d\d Sumon Kayal/, 'README states the same copyright holder');
});

test('the options page shows the exact documented license notice and links to the bundled full text', () => {
  const html = text('src', 'options.html');
  const notice = html.match(/<div id="license-text">([\s\S]*?)<\/div>/)[1];
  const expected = text('docs', 'LICENSE-NOTICE.md').match(/```text\n(Copyright \(C\) 2026 Sumon Kayal[\s\S]*?)\n```/)[1];
  const normalize = (value) => value.replace(/\s+/g, ' ').trim();
  const paragraphs = [...notice.matchAll(/<p>([\s\S]*?)<\/p>/g)].slice(0, 4);
  assert.equal(normalize(paragraphs.map((p) => p[1].replace(/<\/?strong>/g, '')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>')).join(' ')), normalize(expected));
  assert.match(notice, /<a href="LICENSE\.txt"[^>]*>View full GPLv3 license<\/a>/);
  assert.doesNotMatch(notice, /<pre|Loading…/);
  assert.doesNotMatch(text('src', 'options.js'), /\bfetch\(/);
  assert.match(text('scripts', 'build.sh'), /cp "\$license" "\$target\/LICENSE\.txt"/);
});
