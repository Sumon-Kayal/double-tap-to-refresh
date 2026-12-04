/* Copyright (C) 2026 Sumon Kayal
 * SPDX-License-Identifier: GPL-3.0-only */
(() => {
  'use strict';
  const api = globalThis.browser ?? globalThis.chrome;
  const log = globalThis.DTRDebug;
  const output = document.getElementById('dtr-debug-output');
  const status = document.getElementById('dtr-debug-status');

  async function read() {
    const reply = await api.runtime.sendMessage({ type: 'dtr-debug:read' });
    if (!reply?.ok) throw new Error('Unable to read diagnostics');
    const stored = reply.value?.[log.key];
    const events = (Array.isArray(stored) ? stored : []).filter(item => item
      && typeof item.time === 'string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(item.time)
      && log.accepts(item.event)).slice(-log.limit).map(({time, event}) => ({time, event}));
    output.value = JSON.stringify({ version: api.runtime.getManifest().version, events }, null, 2);
    status.textContent = events.length + ' / ' + log.limit + ' events';
    return output.value;
  }

  function action(id, handler) {
    document.getElementById(id).addEventListener('click', () => {
      Promise.resolve().then(handler).catch(() => { status.textContent = 'Debug log action failed. Try again.'; });
    });
  }

  action('dtr-debug-refresh', read);
  action('dtr-debug-clear', async () => {
    const reply = await api.runtime.sendMessage({ type: 'dtr-debug:clear' });
    if (!reply?.ok) throw new Error('Unable to clear diagnostics');
    await read();
  });
  action('dtr-debug-copy', async () => {
    const value = await read();
    try {
      await navigator.clipboard.writeText(value);
      status.textContent = 'Copied. Review before sharing.';
    } catch (_) {
      output.focus();
      output.select();
      status.textContent = 'Select and copy the text manually.';
    }
  });
  action('dtr-debug-export', async () => {
    const value = await read();
    const url = URL.createObjectURL(new Blob([value], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'dtr-debug-log.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    status.textContent = 'Export requested. If blocked, use Copy.';
  });
  read().catch(() => { status.textContent = 'Debug log unavailable. Try Refresh.'; });
})();
