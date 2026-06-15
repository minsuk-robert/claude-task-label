const fs = require('fs');
const path = require('path');
const os = require('os');

let input = '';
process.stdin.on('data', (c) => (input += c));
process.stdin.on('end', () => {
  let data = {};
  try {
    data = JSON.parse(input);
  } catch {}

  // --- label: per-session file (set by setlabel.js), then CLAUDE_TASK env ---
  const sid = process.env.CLAUDE_CODE_SESSION_ID || data.session_id || '';
  let label = '';
  if (sid) {
    try {
      label = fs
        .readFileSync(path.join(os.homedir(), '.claude', 'labels', sid + '.txt'), 'utf8')
        .replace(/^﻿/, '')
        .trim();
    } catch {}
  }
  if (!label) label = (process.env.CLAUDE_TASK || '').trim();

  // --- context window usage (from statusLine JSON payload) ---
  function fmt(n) {
    if (n >= 1000000) return (n / 1000000).toFixed(n % 1000000 ? 1 : 0) + 'M';
    if (n >= 1000) return Math.round(n / 1000) + 'k';
    return String(n);
  }

  const cw = data.context_window || {};
  const cu = cw.current_usage || {};
  const used =
    (cu.input_tokens || 0) +
    (cu.cache_read_input_tokens || 0) +
    (cu.cache_creation_input_tokens || 0);
  const size = cw.context_window_size || 0;
  const pct = size ? Math.round((used / size) * 100) : cw.used_percentage;

  const parts = [];
  parts.push(label ? '🔖 ' + label : 'Claude');
  if (size && used) {
    parts.push(`ctx ${pct}% (${fmt(used)}/${fmt(size)})`);
  } else if (cw.used_percentage != null) {
    parts.push(`ctx ${Math.round(cw.used_percentage)}%`);
  }

  process.stdout.write(parts.join('  ·  '));
});
