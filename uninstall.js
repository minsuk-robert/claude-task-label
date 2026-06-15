#!/usr/bin/env node
// Removes the task-label statusLine and scripts. Keeps saved labels.
const fs = require('fs');
const path = require('path');
const os = require('os');

const claudeDir = path.join(os.homedir(), '.claude');

function rm(p) {
  try {
    fs.unlinkSync(p);
    console.log('  ✓ removed ' + p);
  } catch {}
}

rm(path.join(claudeDir, 'statusline.js'));
rm(path.join(claudeDir, 'setlabel.js'));
rm(path.join(claudeDir, 'skills', 'task-label', 'SKILL.md'));

const settingsPath = path.join(claudeDir, 'settings.json');
try {
  const settings = JSON.parse(fs.readFileSync(settingsPath, 'utf8').replace(/^﻿/, ''));
  if (settings.statusLine && /statusline\.js/.test(settings.statusLine.command || '')) {
    delete settings.statusLine;
    fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2));
    console.log('  ✓ settings.json: statusLine 제거');
  }
} catch {}

console.log('Uninstalled. (~/.claude/labels 의 저장된 라벨은 유지했습니다.)');
