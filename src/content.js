/*
 * Copyright (C) 2026 Sumon Kayal
 * SPDX-License-Identifier: GPL-3.0-only
 *
 * This file is part of Double Tap to Refresh, free software under version 3 of the
 * GNU General Public License. It comes WITHOUT ANY WARRANTY. The license text is in
 * LICENSE.md (source) and LICENSE.txt (packages), or at https://www.gnu.org/licenses/.
 */

/*
 * Double Tap to Refresh — content script.
 *
 * Puts the floating ball on web pages (top frame only) and asks the background
 * script to reload the tab when the ball is double-tapped. The ball itself is
 * built in shared.js, which manifest.json loads just before this file.
 */
(() => {
  'use strict';

  const { api, STORAGE, MESSAGE, createBall } = globalThis.DTR;

  // Ordinary HTML documents in the top frame only (not XML/SVG files, not iframes).
  if (window.top !== window) return;
  if (!document.documentElement || document.documentElement.namespaceURI !== 'http://www.w3.org/1999/xhtml') return;
  if (globalThis.__dtrContentLoaded) return; // never add a second ball
  globalThis.__dtrContentLoaded = true;

  const KEYS = [STORAGE.settings, STORAGE.position, STORAGE.language];

  async function loadStored() {
    try {
      return await api.storage.local.get(KEYS);
    } catch (_) {
      return null; // distinguish failure from a successful read of missing values
    }
  }

  function savePosition(position) {
    try {
      Promise.resolve(api.storage.local.set({ [STORAGE.position]: position })).catch(() => {});
    } catch (_) {
      /* extension context was invalidated, nothing to save to */
    }
  }

  async function requestReload() {
    try {
      const reply = await api.runtime.sendMessage({ type: MESSAGE.reload });
      if (reply && reply.ok) return;
    } catch (_) {
      /* background unreachable, e.g. the extension was just updated */
    }
    location.reload();
  }

  // The background script could not reload the tab (tabs.reload() missing or failing): do it here.
  api.runtime.onMessage.addListener((message) => {
    if (message && message.type === MESSAGE.reloadFailed) location.reload();
    return false;
  });

  // If the page removes our node, put it back, but give up if it keeps doing so.
  function keepMounted(ball) {
    let attempts = 0;
    let root = document.documentElement;
    const observer = new MutationObserver(() => {
      if (root !== document.documentElement) {
        root = document.documentElement;
        observer.disconnect();
        observer.observe(document, { childList: true });
        if (root) {
          observer.observe(root, { childList: true });
          ball.mount(root);
        }
        return;
      }
      if (ball.isMounted()) return;
      if (++attempts > 5) {
        observer.disconnect();
        observer.observe(document, { childList: true });
        return;
      }
      if (root) ball.mount(root);
    });
    observer.observe(document, { childList: true });
    observer.observe(root, { childList: true });
  }

  let ball;
  let revision = 0;
  let readRevision = 0;
  const changedAt = {};
  const latest = {};
  const fields = Object.keys(STORAGE);

  // Subscribe before reading, so a delayed snapshot cannot overwrite newer edits.
  api.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local') return;
    const next = {};
    for (const key of fields) {
      if (!(STORAGE[key] in changes)) continue;
      changedAt[key] = ++revision;
      latest[key] = next[key] = changes[STORAGE[key]].newValue;
    }
    if (ball && Object.keys(next).length > 0) ball.update(next);
  });
  loadStored().then((stored) => {
    const next = {};
    for (const key of fields) {
      next[key] = changedAt[key] ? latest[key] : stored?.[STORAGE[key]];
    }
    ball = createBall({
      placement: 'fixed',
      ...next,
      onRefresh: requestReload,
      onMoveEnd: savePosition,
    });
    ball.mount(document.documentElement);
    keepMounted(ball);

    // Coming back from the back/forward cache: catch up without undoing newer events.
    window.addEventListener('pageshow', (event) => {
      if (!event.persisted) return;
      const snapshot = revision;
      const read = ++readRevision;
      loadStored().then((fresh) => {
        if (!fresh || read !== readRevision) return;
        const next = {};
        for (const key of fields) {
          if (!(changedAt[key] > snapshot)) next[key] = fresh[STORAGE[key]];
        }
        if (Object.keys(next).length) ball.update(next);
      });
    });
  });
})();
