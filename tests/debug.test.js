'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');

test('debug hooks match current runtime exactly and generated JS parses', () => {
  const hooks = JSON.parse(read('debug/hooks.json'));
  for (const [name, edits] of Object.entries(hooks)) {
    let text = read('src/' + name);
    for (const [before, after, count = 1] of edits) {
      assert.equal(text.split(before).length - 1, count, name + ': ' + before);
      text = text.split(before).join(after);
    }
    if (name.endsWith('.js')) assert.doesNotThrow(() => new vm.Script(text));
  }
  for (const name of ['logger', 'background', 'worker', 'panel']) {
    assert.doesNotThrow(() => new vm.Script(read('debug/' + name + '.js')));
  }
});

test('debug logger serializes, bounds, sanitizes and clears local records', async () => {
  const store = {};
  let receive;
  const api = {
    runtime: { id: 'debug-id', onMessage: { addListener: fn => { receive = fn; } } },
    storage: { local: {
      get: async key => ({ [key]: store[key] }),
      set: async changes => { await Promise.resolve(); Object.assign(store, changes); },
      remove: async key => { delete store[key]; },
    } },
  };
  const ctx = vm.createContext({ browser: api });
  vm.runInContext(read('debug/logger.js'), ctx);
  vm.runInContext(read('debug/background.js'), ctx);
  const send = (message, id = 'debug-id') => new Promise((resolve, reject) => {
    if (receive(message, { id }, resolve) !== true) reject(new Error('ignored'));
  });
  await assert.rejects(send({ type: 'dtr-debug:record', event: 'https://private.example' }));
  await assert.rejects(send({ type: 'dtr-debug:record', event: 'ball.armed' }, 'other-id'));
  await Promise.all(Array.from({ length: 305 }, () => send({ type: 'dtr-debug:record', event: 'ball.armed', url: 'private' })));
  const reply = await send({ type: 'dtr-debug:read' });
  const rows = reply.value.dtrDebugLog;
  assert.equal(rows.length, 300);
  assert.deepEqual(Object.keys(rows[0]).sort(), ['event', 'time']);
  assert.equal(rows[0].event, 'ball.armed');
  assert.ok(!JSON.stringify(rows).includes('private'));
  await send({ type: 'dtr-debug:clear' });
  assert.equal(store.dtrDebugLog, undefined);
});

test('production manifests and source do not load debug components', () => {
  for (const browser of ['chromium', 'firefox']) assert.doesNotMatch(read('manifests/' + browser + '.json'), /debug\//);
  for (const file of ['shared.js', 'content.js', 'background.js', 'options.js', 'options.html']) assert.doesNotMatch(read('src/' + file), /DTRDebug|debug\/logger\.js/);
});
