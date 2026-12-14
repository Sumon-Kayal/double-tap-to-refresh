'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const source = (name) => fs.readFileSync(path.join(__dirname, '../src', name + '.js'), 'utf8');
const flush = async () => { for (let i = 0; i < 12; i++) await Promise.resolve(); };

function harness(blurSupported = false, manifest = {}) {
  const timers = new Map();
  let timer = 0;
  function node() {
    const handlers = {};
    return {
      dataset: {}, style: { setProperty(k, v) { this[k] = v; } }, children: [], handlers,
      namespaceURI: 'http://www.w3.org/1999/xhtml',
      addEventListener(k, fn) { (handlers[k] ||= []).push(fn); }, removeEventListener() {},
      emit(k, values = {}) {
        const e = { preventDefault() {}, stopPropagation() {}, ...values };
        for (const fn of handlers[k] || []) fn(e);
      },
      setAttribute() {}, append(...children) { this.children.push(...children); },
      appendChild(child) { this.children.push(child); child.isConnected = true; },
      attachShadow() { return (this.shadow = node()); },
      setPointerCapture() {}, releasePointerCapture() {}, matches() { return false; },
      animate() { return { cancel() {} }; }, remove() {},
    };
  }
  const window = node();
  window.top = window;
  window.innerWidth = 390; window.innerHeight = 844;
  window.matchMedia = () => ({ matches: false });
  window.visualViewport = Object.assign(node(), { width: 390, height: 844, offsetLeft: 0, offsetTop: 0 });
  const elements = {};
  const vibrations = [];
  const navigator = { vibrate(ms) { vibrations.push(ms); return true; }, userActivation: { hasBeenActive: true } };
  const document = Object.assign(node(), {
    compatMode: 'CSS1Compat', documentElement: node(), createElement: node, createElementNS: node,
    getElementById: (id) => elements[id] ||= node(), querySelectorAll: () => [],
  });
  const context = vm.createContext({ window, document, navigator, chrome: { runtime: { getManifest: () => manifest } },
    CSS: { supports: (property, value) => blurSupported && property === 'backdrop-filter' && value === 'blur(1px)' },
    setTimeout(fn) { timers.set(++timer, fn); return timer; }, clearTimeout(id) { timers.delete(id); },
    requestAnimationFrame(fn) { fn(); return 0; }, cancelAnimationFrame() {},
  });
  vm.runInContext(source('shared'), context);
  const tick = () => { const work = [...timers.values()]; timers.clear(); work.forEach((fn) => fn()); };
  return { context, window, document, elements, tick, timers, node, navigator, vibrations };
}
function ballFixture(extra = {}, blurSupported = false, manifest = {}) {
  const h = harness(blurSupported, manifest);
  const moves = []; const timings = []; let refreshes = 0;
  const ball = h.context.DTR.createBall({
    onMoveEnd: (p) => moves.push(p), onRefresh: () => refreshes++, onTiming: (t) => timings.push({ ...t }), ...extra,
  });
  ball.mount(h.document.documentElement);
  const face = h.document.documentElement.children[0].shadow.children[0];
  const pointer = (kind, extra) => face.emit(kind, { pointerId: 1, pointerType: 'touch', isPrimary: true, clientX: 350, clientY: 570, timeStamp: 1000, ...extra });
  return { ...h, ball, face, pointer, moves, timings, refreshes: () => refreshes };
}

test('Light is the fresh default, but saved looks remain intact until reset', () => {
  const h = ballFixture({}, true);
  assert.equal(h.face.style.backgroundColor, 'rgba(250, 251, 253, 0.150)');
  assert.equal(h.face.style.backdropFilter, 'none');
  for (const [look, fill] of [['dark', '22, 24, 29'], ['glass', '232, 239, 248']]) {
    const saved = ballFixture({ settings: { look } }, true);
    assert.equal(saved.face.style.backgroundColor, `rgba(${fill}, 0.150)`);
    saved.ball.update({ settings: undefined });
    assert.equal(saved.face.style.backgroundColor, 'rgba(250, 251, 253, 0.150)');
    assert.equal(saved.face.style.backdropFilter, 'none');
  }
});

test('all looks respect background transparency and Liquid Glass blur follows the slider', () => {
  for (const blurSupported of [false, true]) {
    const h = ballFixture({}, blurSupported);
    const fills = { dark: '22, 24, 29', light: '250, 251, 253', glass: '232, 239, 248' };
    for (const look of Object.keys(fills)) {
      for (const [transparency, alpha, blur, saturation] of [[0, '1.000', '6.0', '1.25'], [0.5, '0.500', '3.0', '1.13'], [0.85, '0.150', '0.9', '1.04']]) {
        h.ball.update({ settings: { look, transparency, dock: false } });
        assert.equal(h.face.style.backgroundColor, `rgba(${fills[look]}, ${alpha})`);
        assert.equal(h.face.style.backdropFilter, look === 'glass' && blurSupported
          ? `blur(${blur}px) saturate(${saturation})` : 'none');
        assert.equal(h.face.style.boxShadow.includes('inset 1px 1px 2px'), look === 'glass');
        assert.equal(h.face.style.boxShadow.includes('inset -1px -1px 2px'), look === 'glass');
        assert.equal(h.face.style.opacity, '1');
      }
    }
  }
});

test('appearance updates write dimensions and icon colors only when their settings change', () => {
  const h = ballFixture();
  const defaults = { ...h.context.DTR.DEFAULTS };
  let dimensionWrites = 0;
  let colorWrites = 0;
  const originalSetProperty = h.face.style.setProperty;
  h.face.style.setProperty = function (key, value) {
    if (key === 'width' || key === 'height') dimensionWrites++;
    originalSetProperty.call(this, key, value);
  };
  const arc = h.face.children[0].children[0];
  const originalSetAttribute = arc.setAttribute;
  arc.setAttribute = function (key, value) {
    if (key === 'stroke') colorWrites++;
    originalSetAttribute.call(this, key, value);
  };
  const updated = { ...defaults, transparency: 0.5, doubleTapMs: 450, haptics: false };
  h.ball.update({ settings: updated });
  assert.equal(dimensionWrites, 0);
  assert.equal(colorWrites, 0);
  assert.match(h.face.style.backgroundColor, /0\.500\)$/);
  h.ball.update({ settings: { ...updated, size: 60 } });
  assert.equal(dimensionWrites, 2);
  assert.equal(h.face.style.width, '60px');
  assert.equal(colorWrites, 0);
  h.ball.update({ settings: { ...updated, size: 60, look: 'glass' } });
  assert.equal(dimensionWrites, 2);
  assert.equal(colorWrites, 1);
  assert.equal(h.face.style.backdropFilter, 'none');
  assert.match(h.face.style.backgroundColor, /232, 239, 248/);
  h.ball.update({ settings: undefined });
  assert.equal(h.face.style.width, '32px');
  assert.equal(dimensionWrites, 4);
  assert.equal(colorWrites, 2);
  assert.equal(h.face.style.backgroundColor, 'rgba(250, 251, 253, 0.150)');
});

test('fixed-ball language changes update labels without reading geometry, but mixed updates still apply', () => {
  const h = harness();
  vm.runInContext(source('locale'), h.context);
  const ball = h.context.DTR.createBall();
  ball.mount(h.document.documentElement);
  const face = h.document.documentElement.children[0].shadow.children[0];
  const visual = h.window.visualViewport;
  const width = visual.width;
  let reads = 0;
  Object.defineProperty(visual, 'width', { get() { reads++; return width; } });
  const original = face.style.translate;
  ball.update({ language: 'bn' });
  assert.equal(face.lang, 'bn');
  assert.equal(face.title, h.context.DTRLocale.label('refreshTitle', ''));
  assert.equal(face.style.translate, original);
  assert.equal(reads, 0);
  ball.update({ language: 'ar', position: { x: 0, y: 0 } });
  assert.equal(face.lang, 'ar');
  assert.equal(face.style.translate, '6px 6px');
  assert.equal(reads, 1);
  ball.update({ language: 'en', settings: { size: 64 } });
  assert.equal(face.lang, 'en');
  assert.equal(face.style.width, '64px');
  assert.equal(reads, 2);
});

test('each layout samples viewport geometry once and still clamps the ball after a resize', () => {
  const h = ballFixture();
  const visual = h.window.visualViewport;
  let reads = 0;
  Object.defineProperty(visual, 'width', { get() { reads++; return 200; } });
  visual.height = 400;
  visual.offsetLeft = 100;
  visual.offsetTop = 200;
  visual.emit('resize');
  const p = h.context.DTR.toPixels(h.context.DTR.DEFAULT_POSITION, 200, 400, h.context.DTR.DEFAULTS.size);
  assert.equal(reads, 1);
  assert.equal(h.face.style.translate, `${100 + p.left}px ${200 + p.top}px`);
});

test('late pre-hold touch movement cancels a timer-started drag without saving or refreshing', () => {
  const h = ballFixture();
  const initial = h.face.style.translate;
  h.pointer('pointerdown'); h.tick();
  h.pointer('pointermove', { clientX: 300, timeStamp: 1200 });
  h.pointer('pointerup', { timeStamp: 1400 });
  assert.equal(h.moves.length, 0); assert.equal(h.refreshes(), 0);
  assert.equal(h.face.style.translate, initial);
});

test('a swipe on a non-draggable ball applies deferred position and layout without saving', () => {
  const h = ballFixture({ draggable: false });
  const initial = h.face.style.translate;
  const position = { x: 0, y: 1 };
  h.pointer('pointerdown');
  h.ball.update({ position });
  Object.assign(h.window.visualViewport, { width: 200, height: 400, offsetLeft: 100, offsetTop: 200 });
  h.window.visualViewport.emit('resize');
  assert.equal(h.face.style.translate, initial);
  h.pointer('pointermove', { clientX: 300, timeStamp: 1450 });
  const p = h.context.DTR.toPixels(position, 200, 400, h.context.DTR.DEFAULTS.size);
  assert.equal(h.face.style.translate, `${100 + p.left}px ${200 + p.top}px`);
  assert.equal(h.moves.length, 0);
});

test('latest deferred position, including a reset, applies after a stationary hold', () => {
  const h = ballFixture();
  h.ball.update({ position: { x: 0, y: 0 } });
  h.pointer('pointerdown'); h.tick();
  h.ball.update({ position: { x: 0.5, y: 0.5 } });
  h.ball.update({ position: undefined });
  h.pointer('pointerup', { timeStamp: 1500 });
  const p = h.context.DTR.toPixels(h.context.DTR.DEFAULT_POSITION, h.window.visualViewport.width, h.window.visualViewport.height, h.context.DTR.DEFAULTS.size);
  assert.equal(h.face.style.translate, `${p.left}px ${p.top}px`);
  assert.equal(h.moves.length, 0);
});

test('visual viewport pan/resize deferred during a hold applies on cancellation', () => {
  const h = ballFixture();
  h.pointer('pointerdown'); h.tick();
  Object.assign(h.window.visualViewport, { width: 200, height: 400, offsetLeft: 100, offsetTop: 200 });
  h.window.visualViewport.emit('resize');
  h.pointer('pointercancel');
  const p = h.context.DTR.toPixels(h.context.DTR.DEFAULT_POSITION, 200, 400, h.context.DTR.DEFAULTS.size);
  assert.equal(h.face.style.translate, `${100 + p.left}px ${200 + p.top}px`);
  assert.equal(h.moves.length, 0);
});

test('mouse dragging saves; keyboard and assistive clicks work immediately after pointer activity', () => {
  const h = ballFixture();
  h.pointer('pointerdown', { pointerType: 'mouse', button: 0 });
  h.pointer('pointermove', { pointerType: 'mouse', clientX: 300, timeStamp: 1100 });
  h.pointer('pointerup', { pointerType: 'mouse', timeStamp: 1150 });
  assert.equal(h.moves.length, 1);
  h.face.emit('click', { pointerType: 'mouse', detail: 1 });
  assert.equal(h.refreshes(), 0);
  h.face.emit('click', { detail: 0 }); h.face.emit('click', { detail: 0 });
  assert.equal(h.refreshes(), 2);
  let prevented = false;
  h.face.emit('keydown', { key: 'Enter', repeat: true, preventDefault() { prevented = true; } });
  assert.equal(prevented, true);
});

test('options gate early edits, preserve pending edits on external changes and merge on committed save', async () => {
  const h = harness();
  let resolveRead; let stored = { size: 60, transparency: 0.5, doubleTapMs: 400, extra: true };
  let reads = 0; const writes = []; let changed;
  h.context.chrome.storage = {
    local: {
      get() { reads++; return reads === 1 ? new Promise((r) => { resolveRead = r; }) : Promise.resolve({ settings: stored }); },
      async set(value) { writes.push(value.settings); stored = value.settings; },
    },
    onChanged: { addListener(fn) { changed = fn; } },
  };
  vm.runInContext(source('options'), h.context);
  const size = h.elements.size;
  assert.equal(size.disabled, true);
  size.value = '72'; size.emit('input'); h.elements['reset-defaults'].emit('click');
  resolveRead({ settings: stored }); await flush();
  assert.equal(size.disabled, false); assert.equal(size.value, '60');
  size.value = '56'; size.emit('input');
  stored = { ...stored, transparency: 0.8, doubleTapMs: 550 };
  changed({ settings: { newValue: stored } }, 'local');
  assert.equal(size.value, '56'); assert.equal(h.elements.doubleTapMs.value, '550');
  size.emit('change');
  assert.equal(reads, 2); // commit starts the read immediately, without running timers
  await flush();
  assert.equal(writes.length, 1);
  assert.deepEqual(JSON.parse(JSON.stringify(writes[0])), { ...stored, size: 56 });
  h.tick(); await flush(); assert.equal(writes.length, 1);
});

test('options mount with the newest position even when the startup read rejects', async () => {
  const saved = { x: 0.2, y: 0.3 };
  const latest = { x: 0.6, y: 0.7 };
  const scenarios = [
    { label: 'failed read with update', reject: true, event: { newValue: latest }, expected: latest },
    { label: 'successful read without update', expected: saved },
    { label: 'successful read with reset', event: { oldValue: saved }, expected: undefined },
    { label: 'failed read without update', reject: true, expected: undefined },
  ];
  for (const { label, reject, event, expected } of scenarios) {
    const h = harness();
    let resolveRead, rejectRead, changed;
    const mounted = [];
    h.context.chrome.storage = {
      local: { get: () => new Promise((resolve, reject) => { resolveRead = resolve; rejectRead = reject; }) },
      onChanged: { addListener(fn) { changed = fn; } },
    };
    h.context.DTR = {
      ...h.context.DTR,
      createBall: ({ position }) => ({ mount() { mounted.push(position); } }),
    };
    vm.runInContext(source('options'), h.context);
    if (event) changed({ position: event }, 'local');
    if (reject) rejectRead(new Error('storage unavailable'));
    else resolveRead({ position: saved });
    await flush();
    assert.deepEqual(mounted, [expected], label);
  }
});

test('content reobserves replacement roots, limits direct removals, and skips failed catch-up reads', async () => {
  const h = harness(); let observer; let failed = false; let mounts = 0; const updates = [];
  h.context.MutationObserver = class {
    constructor(fn) { observer = this; this.notify = fn; this.targets = []; }
    observe(target) { this.targets.push(target); } disconnect() { this.targets = []; }
  };
  const api = { storage: { local: { get: async () => { if (failed) throw Error('unavailable'); return {}; } }, onChanged: { addListener() {} } }, runtime: { onMessage: { addListener() {} } } };
  h.context.DTR = { api, STORAGE: { settings: 'settings', position: 'position' }, MESSAGE: {},
    createBall() { return { mount() { mounts++; }, isMounted: () => false, update(v) { updates.push(v); } }; } };
  vm.runInContext(source('content'), h.context); await flush();
  for (let i = 0; i < 6; i++) observer.notify();
  assert.equal(mounts, 6);
  h.document.documentElement = {}; observer.notify();
  assert.equal(mounts, 7); assert.ok(observer.targets.includes(h.document.documentElement));
  failed = true; h.window.emit('pageshow', { persisted: true }); await flush();
  assert.equal(updates.length, 0);
  failed = false; h.window.emit('pageshow', { persisted: true }); await flush();
  assert.equal(updates.length, 1); assert.ok('position' in updates[0]); assert.equal(updates[0].position, undefined);
});

test('a moved drag overrides deferred positions and stores visual viewport ratios', () => {
  const h = ballFixture();
  Object.assign(h.window.visualViewport, { width: 200, height: 400, offsetLeft: 100, offsetTop: 200 });
  h.window.visualViewport.emit('scroll');
  h.pointer('pointerdown', { pointerType: 'mouse', button: 0 });
  h.pointer('pointermove', { pointerType: 'mouse', clientX: 320, clientY: 550 });
  h.ball.update({ position: undefined });
  const [left, top] = h.face.style.translate.match(/[\d.]+/g).map(Number);
  h.pointer('pointerup', { pointerType: 'mouse', timeStamp: 1500 });
  const expected = h.context.DTR.toRatios(left - 100, top - 200, 200, 400, h.context.DTR.DEFAULTS.size);
  assert.equal(h.moves.length, 1);
  assert.equal(h.moves[0].x, expected.x); assert.equal(h.moves[0].y, expected.y);
});

test('a second tap that is too slow is reported as a near miss, a quick one as a hit, a distant one not at all', () => {
  const h = ballFixture(); // the default limit is 350 ms; gaps up to 1.2 s are reported
  const tap = (down, up) => { h.pointer('pointerdown', { timeStamp: down }); h.pointer('pointerup', { timeStamp: up }); };
  tap(1000, 1050); // a first tap has nothing to compare with
  assert.deepEqual(h.timings, []);
  tap(1250, 1300); // 200 ms after the first tap lifted: a double tap
  assert.deepEqual(h.timings, [{ gap: 200, limit: 350, ok: true }]);
  assert.equal(h.refreshes(), 1);
  tap(5000, 5050); // a new first tap
  tap(5800, 5850); // 750 ms later: too slow, but close
  assert.deepEqual(h.timings[1], { gap: 750, limit: 350, ok: false });
  assert.equal(h.refreshes(), 1);
  tap(9000, 9050); // 3.15 s after the last tap: unrelated, so not reported
  assert.equal(h.timings.length, 2);
});

test('the ball vibrates when the hold registers and when a refresh starts, unless vibration is off or the page was never touched', () => {
  const h = ballFixture();
  h.pointer('pointerdown'); h.tick(); // the hold timer fires: the drag begins
  h.pointer('pointerup', { timeStamp: 1500 });
  assert.deepEqual(h.vibrations, [15]);
  h.vibrations.length = 0;
  h.face.emit('click', { detail: 0 }); // keyboard activation refreshes
  assert.deepEqual(h.vibrations, [10]);
  h.navigator.userActivation.hasBeenActive = false; // Chromium refuses vibrate() before the first touch on a page
  h.face.emit('click', { detail: 0 });
  assert.deepEqual(h.vibrations, [10]);
  h.navigator.userActivation.hasBeenActive = true;
  h.ball.update({ settings: { haptics: false } });
  h.face.emit('click', { detail: 0 });
  assert.deepEqual(h.vibrations, [10]);
});

test('missing vibration API does not interrupt dragging or refresh', () => {
  const h = ballFixture();
  delete h.navigator.vibrate;
  h.pointer('pointerdown'); h.tick();
  h.pointer('pointermove', { clientX: 200, timeStamp: 1450 });
  h.pointer('pointerup', { clientX: 200, timeStamp: 1500 });
  assert.equal(h.moves.length, 1);
  h.face.emit('click', { detail: 0 });
  assert.equal(h.refreshes(), 1);
  assert.deepEqual(h.vibrations, []);
});

test('Firefox target never vibrates even if a fork exposes the API', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, '../manifests/firefox.json'), 'utf8'));
  const h = ballFixture({ settings: { haptics: true } }, false, manifest);
  assert.equal(h.context.DTR.IS_FIREFOX, true);
  h.pointer('pointerdown'); h.tick();
  h.pointer('pointermove', { clientX: 200, timeStamp: 1450 });
  h.pointer('pointerup', { clientX: 200, timeStamp: 1500 });
  assert.equal(h.moves.length, 1);
  h.face.emit('click', { detail: 0 });
  assert.equal(h.refreshes(), 1);
  assert.deepEqual(h.vibrations, []);
});

test('with docking on, a dropped ball rests on the nearer edge and tucks in again after a pause', () => {
  const h = ballFixture({ settings: { dock: true } });
  assert.equal(h.face.style.opacity, '0.6'); // docking starts tucked in
  h.pointer('pointerdown', { pointerType: 'mouse', button: 0 });
  assert.equal(h.face.style.opacity, '1'); // touching it wakes it
  h.pointer('pointermove', { pointerType: 'mouse', clientX: 40, timeStamp: 1100 }); // far to the left
  h.pointer('pointerup', { pointerType: 'mouse', clientX: 40, timeStamp: 1150 });
  assert.deepEqual(h.moves.map((m) => m.x), [0]); // saved on the left edge, not where the finger let go
  h.tick(); // the idle time passes
  assert.equal(h.face.style.opacity, '0.6');
});

function optionsFixture(initial = {}, { vibrate = true, manifest = {} } = {}) {
  const h = harness(false, manifest);
  const writes = [];
  let stored = { ...initial };
  const looks = ['dark', 'light', 'glass'].map((value) => Object.assign(h.node(), { value, checked: false }));
  h.document.querySelectorAll = () => looks;
  if (!vibrate) delete h.navigator.vibrate;
  h.context.chrome.storage = {
    local: {
      get() { return Promise.resolve({ settings: stored }); },
      async set(value) { writes.push(JSON.parse(JSON.stringify(value.settings))); stored = value.settings; },
    },
    onChanged: { addListener() {} },
  };
  return { ...h, looks, writes, load: async () => { vm.runInContext(source('options'), h.context); await flush(); } };
}

test('options save the look and the two switches without losing the other stored settings', async () => {
  const o = optionsFixture({ size: 60, extra: true });
  await o.load();
  assert.equal(o.looks.find((r) => r.checked).value, 'light'); // the defaults are shown
  assert.equal(o.elements.haptics.checked, true);
  assert.equal(o.elements.dock.checked, false);

  o.looks[0].checked = true; o.looks[0].emit('change'); await flush();
  assert.deepEqual(o.writes.at(-1), { size: 60, extra: true, look: 'dark' });
  o.elements.dock.checked = true; o.elements.dock.emit('change'); await flush();
  assert.deepEqual(o.writes.at(-1), { size: 60, extra: true, look: 'dark', dock: true });
});

test('options turn the vibration switch off and say why when the browser cannot vibrate', async () => {
  for (const haptics of [true, false]) {
    const o = optionsFixture({ haptics }, { vibrate: false });
    await o.load();
    assert.equal(o.elements.haptics.disabled, true);
    assert.equal(o.elements.haptics.checked, false);
    assert.equal(o.elements['haptics-help'].textContent, 'This browser can’t vibrate.');
    assert.deepEqual(o.writes, []); // capability detection never rewrites saved preferences
    o.elements.dock.checked = true; o.elements.dock.emit('change'); await flush();
    assert.deepEqual(o.writes.at(-1), { haptics, dock: true });
    o.elements['reset-defaults'].emit('click'); await flush();
    assert.equal(o.elements.haptics.checked, false);
    assert.equal(o.elements.haptics.disabled, true);
    assert.equal(o.writes.at(-1).haptics, true); // reset restores the portable preference, not availability
  }
});

test('Firefox hides and does not bind the vibration setting; Chromium keeps it', async () => {
  for (const target of ['firefox', 'chromium']) {
    const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, `../manifests/${target}.json`), 'utf8'));
    const o = optionsFixture({ haptics: true }, { manifest });
    await o.load();
    const firefox = target === 'firefox';
    assert.equal(o.context.DTR.IS_FIREFOX, firefox);
    assert.equal(o.elements['haptics-row'].hidden, firefox);
    const input = o.document.getElementById('haptics');
    assert.equal(Boolean(input.handlers.change?.length), !firefox);
    assert.deepEqual(o.writes, []);
    o.elements.dock.checked = true; o.elements.dock.emit('change'); await flush();
    assert.deepEqual(o.writes.at(-1), { haptics: true, dock: true });
  }
});

test('opening the static license notice does not fetch data', async () => {
  const o = optionsFixture();
  const fetched = [];
  o.context.fetch = async (url) => { fetched.push(url); throw new Error('unexpected fetch'); };
  await o.load();
  const details = o.document.getElementById('license');
  details.open = true; details.emit('toggle'); await flush();
  details.open = false; details.emit('toggle'); await flush();
  assert.deepEqual(fetched, []);
});


test('language menu saves a local override, updates the preview and returns to browser language', async () => {
  const h = harness();
  const writes = [];
  let stored = { language: 'bn', settings: { size: 60 } };
  let changed, failWrite = false;
  h.context.chrome.i18n = { getUILanguage: () => 'en-US' };
  h.context.chrome.storage = {
    local: {
      async get() { return { ...stored }; },
      async set(value) {
        if (failWrite) throw Error('storage unavailable');
        writes.push(value);
        stored = { ...stored, ...value };
        if ('language' in value) changed({ language: { newValue: value.language } }, 'local');
      },
    },
    onChanged: { addListener(fn) { changed = fn; } },
  };
  vm.runInContext(source('locale'), h.context);
  vm.runInContext(source('locales'), h.context);
  const hint = h.document.getElementById('tapinfo');
  hint.dataset.i18n = 'tapHint';
  h.document.querySelectorAll = selector => selector === '[data-i18n]' ? [hint] : [];
  vm.runInContext(source('options'), h.context);
  await flush();
  const menu = h.elements.language;
  const face = h.elements.stage.children[0].shadow.children[0];
  assert.equal(menu.value, 'bn');
  assert.equal(menu.disabled, false);
  assert.equal(h.document.documentElement.lang, 'bn');
  assert.equal(face.title, h.context.DTRMessages.bn.refreshTitle);
  menu.value = 'ar'; menu.emit('change');
  await flush();
  assert.equal(writes.at(-1).language, 'ar');
  assert.equal(stored.settings.size, 60);
  assert.equal(h.document.documentElement.dir, 'rtl');
  assert.equal(face.title, h.context.DTRMessages.ar.refreshTitle);
  failWrite = true;
  menu.value = 'hi'; menu.emit('change'); await flush();
  assert.equal(menu.value, 'ar');
  assert.equal(h.document.documentElement.lang, 'ar');
  failWrite = false;
  // Restoring ball defaults must not make the interface unreadable by changing its language.
  h.elements['reset-defaults'].emit('click'); await flush();
  assert.deepEqual(JSON.parse(JSON.stringify(stored.settings)), { transparency: 0.85, size: 32, doubleTapMs: 350, look: 'light', haptics: true, dock: false });
  assert.equal(stored.language, 'ar');
  assert.equal(menu.value, 'ar');
  assert.equal(h.document.documentElement.dir, 'rtl');
  menu.value = 'auto'; menu.emit('change'); await flush();
  assert.equal(menu.value, 'auto');
  assert.equal(h.document.documentElement.lang, 'en');
  assert.equal(h.document.documentElement.dir, 'ltr');
  changed({ language: { newValue: 'bn' } }, 'local');
  assert.equal(menu.value, 'bn');
  assert.equal(h.document.documentElement.lang, 'bn');
});

test('content ball uses stored language, handles changes and does not change webpage language', async () => {
  const h = harness();
  const listeners = [];
  let resolveRead;
  h.document.documentElement.lang = 'fr';
  h.context.chrome.i18n = { getUILanguage: () => 'en-US' };
  h.context.chrome.storage = {
    local: { get: () => new Promise(resolve => { resolveRead = resolve; }) },
    onChanged: { addListener(fn) { listeners.push(fn); } },
  };
  h.context.chrome.runtime = { onMessage: { addListener() {} } };
  h.context.MutationObserver = class { observe() {} disconnect() {} };
  vm.runInContext(source('locale'), h.context);
  vm.runInContext(source('locales'), h.context);
  vm.runInContext(source('content'), h.context);
  for (const listener of listeners) listener({ language: { newValue: 'ar' } }, 'local');
  resolveRead({ language: 'bn' });
  await flush();
  const face = h.document.documentElement.children[0].shadow.children[0];
  assert.equal(face.title, h.context.DTRMessages.ar.refreshTitle);
  assert.equal(h.document.documentElement.lang, 'fr');
  for (const listener of listeners) listener({ language: { newValue: 'auto' } }, 'local');
  assert.equal(face.title, h.context.DTRMessages.en.refreshTitle);
  assert.equal(h.document.documentElement.lang, 'fr');
});

test('content startup and cache restoration preserve newer changes per storage key', async () => {
  const h = harness();
  const reads = [], updates = [];
  let changed, initial;
  h.context.MutationObserver = class { observe() {} disconnect() {} };
  h.context.chrome.storage = {
    local: { get: () => new Promise((resolve, reject) => reads.push({ resolve, reject })) },
    onChanged: { addListener(fn) { changed = fn; } },
  };
  h.context.chrome.runtime = { onMessage: { addListener() {} } };
  h.context.DTR = {
    ...h.context.DTR,
    createBall({ settings, position, language }) {
      initial = { settings, position, language };
      return { mount() {}, update(next) { updates.push({ ...next }); } };
    },
  };
  vm.runInContext(source('content'), h.context);
  changed({ settings: { newValue: { size: 60 } }, position: { oldValue: { x: 0, y: 0 } } }, 'local');
  reads[0].resolve({ settings: { size: 32 }, position: { x: 1, y: 1 }, language: 'bn' });
  await flush();
  assert.deepEqual(initial, { settings: { size: 60 }, position: undefined, language: 'bn' });

  h.window.emit('pageshow', { persisted: true });
  changed({ settings: { newValue: { size: 72 } }, language: { newValue: 'ar' } }, 'local');
  reads[1].resolve({ settings: { size: 32 }, position: { x: 0, y: 0 }, language: 'en' });
  await flush();
  assert.deepEqual(updates, [{ settings: { size: 72 }, language: 'ar' }, { position: { x: 0, y: 0 } }]);

  h.window.emit('pageshow', { persisted: true });
  h.window.emit('pageshow', { persisted: true });
  reads[3].resolve({ settings: { size: 48 }, language: 'hi' });
  await flush();
  reads[2].resolve({ settings: { size: 32 }, language: 'en' });
  await flush();
  assert.equal(updates.length, 3);
  assert.deepEqual(updates[2], { settings: { size: 48 }, position: undefined, language: 'hi' });

  h.window.emit('pageshow', { persisted: true });
  changed({ position: { newValue: { x: 1, y: 1 } } }, 'local');
  reads[4].reject(Error('storage unavailable'));
  await flush();
  assert.deepEqual(updates[3], { position: { x: 1, y: 1 } });
  assert.equal(updates.length, 4);
});
