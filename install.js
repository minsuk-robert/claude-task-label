#!/usr/bin/env node
// Idempotent installer for the task-label Claude Code skill.
// Usage: node install.js
const fs = require('fs');
const path = require('path');
const os = require('os');

const here = __dirname;
const claudeDir = path.join(os.homedir(), '.claude');
const skillsDir = path.join(claudeDir, 'skills', 'task-label');
const labelsDir = path.join(claudeDir, 'labels');

function copy(src, dst) {
  fs.copyFileSync(src, dst);
  console.log('  ✓ ' + dst);
}

console.log('Installing task-label …');
fs.mkdirSync(labelsDir, { recursive: true });
fs.mkdirSync(skillsDir, { recursive: true });

copy(path.join(here, 'scripts', 'statusline.js'), path.join(claudeDir, 'statusline.js'));
copy(path.join(here, 'scripts', 'setlabel.js'), path.join(claudeDir, 'setlabel.js'));
copy(path.join(here, 'skill', 'SKILL.md'), path.join(skillsDir, 'SKILL.md'));

// --- merge statusLine into settings.json (preserve every other key) ---
const settingsPath = path.join(claudeDir, 'settings.json');
const command = 'node ' + path.join(claudeDir, 'statusline.js').replace(/\\/g, '/');
const desired = { type: 'command', command };

let raw = '';
try {
  raw = fs.readFileSync(settingsPath, 'utf8');
} catch {}

let settings = {};
if (raw.trim()) {
  try {
    settings = JSON.parse(raw.replace(/^﻿/, ''));
  } catch (e) {
    console.error('  ! settings.json 파싱 실패 — 수동 설정 필요: ' + e.message);
    console.error('    "statusLine": ' + JSON.stringify(desired));
    settings = null;
  }
}

if (settings) {
  const existing = settings.statusLine;
  if (!existing) {
    settings.statusLine = desired;
    fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2));
    console.log('  ✓ settings.json: statusLine 등록');
  } else if (existing.command && /statusline\.js/.test(existing.command)) {
    settings.statusLine = desired;
    fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2));
    console.log('  ✓ settings.json: 기존 task-label statusLine 갱신');
  } else {
    console.log('  ! 다른 statusLine 이 이미 등록돼 있어 덮지 않았습니다.');
    console.log('    수동으로 settings.json 에 아래를 반영하세요:');
    console.log('    "statusLine": ' + JSON.stringify(desired));
  }
}

console.log('');
console.log('완료. 새 Claude Code 세션에서 하단 status line을 확인하세요.');
console.log('라벨 설정:  세션 안에서  node ~/.claude/setlabel.js "<제목>"');
console.log('또는 skill:  /task-label <제목>');
