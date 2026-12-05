/* Copyright (C) 2026 Sumon Kayal
 * SPDX-License-Identifier: GPL-3.0-only */
(() => {
  'use strict';
  const api = globalThis.browser ?? globalThis.chrome;
  const log = globalThis.DTRDebug;
  let queue = Promise.resolve();

  function serialize(operation) {
    const result = queue.then(operation);
    queue = result.catch(() => {});
    return result;
  }

  function append(event) {
    if (!log.accepts(event)) return Promise.resolve();
    const entry = { time: new Date().toISOString(), event };
    return serialize(async () => {
      const stored = await api.storage.local.get(log.key);
      const prior = Array.isArray(stored[log.key]) ? stored[log.key] : [];
      // Reconstruct entries rather than exporting arbitrary stored properties.
      const clean = prior.filter(item => item && typeof item.time === 'string'
        && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(item.time) && log.accepts(item.event))
        .map(({ time, event }) => ({ time, event }));
      await api.storage.local.set({ [log.key]: [...clean, entry].slice(-log.limit) });
    });
  }

  globalThis.DTRDebugSink = append;
  api.runtime.onMessage.addListener((message, sender, respond) => {
    if (!message || sender.id !== api.runtime.id) return false;
    let operation;
    if (message.type === 'dtr-debug:record' && log.accepts(message.event)) {
      operation = append(message.event);
    } else if (message.type === 'dtr-debug:clear') {
      operation = serialize(() => api.storage.local.remove(log.key));
    } else if (message.type === 'dtr-debug:read') {
      operation = serialize(() => api.storage.local.get(log.key));
    } else {
      return false;
    }
    operation.then(value => respond({ ok: true, value }), () => respond({ ok: false }));
    return true; // keep the message channel open while storage finishes
  });
})();
