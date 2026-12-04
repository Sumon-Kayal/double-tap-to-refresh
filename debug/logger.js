/* Copyright (C) 2026 Sumon Kayal
 * SPDX-License-Identifier: GPL-3.0-only */
(() => {
  'use strict';
  const api = globalThis.browser ?? globalThis.chrome;
  const events = new Set(["content.started","content.storage-read-failed","content.position-save-failed","content.reload-request","content.reload-fallback","content.background-fallback","content.mounted","content.settings-updated","content.remount-limit","background.started","background.reload-request","background.reload-unavailable","background.reload-success","background.reload-failed","background.options-open","background.options-fallback","background.options-failed","ball.armed","ball.refresh","ball.drag-start","ball.drag-end","ball.docked","ball.woke","ball.timing-missed","options.started","options.saved","options.save-failed","options.position-reset","options.defaults-reset","options.timing-ok","options.timing-missed","options.ready","options.vibration-unavailable"]);
  const key = 'dtrDebugLog';
  const limit = 300;

  function record(event) {
    if (!events.has(event)) return;
    // Never forward arbitrary exceptions, URLs, page data or settings values.
    try {
      if (globalThis.DTRDebugSink) {
        globalThis.DTRDebugSink(event).catch(() => {});
      } else {
        Promise.resolve(api.runtime.sendMessage({ type: 'dtr-debug:record', event })).catch(() => {});
      }
    } catch (_) { /* diagnostics must not interrupt the extension */ }
  }

  globalThis.DTRDebug = Object.freeze({ record, accepts: event => events.has(event), key, limit });
})();
