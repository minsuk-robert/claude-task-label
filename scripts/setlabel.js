const fs = require('fs');
const path = require('path');
const os = require('os');

const sid = process.env.CLAUDE_CODE_SESSION_ID;
if (!sid) {
  console.error('CLAUDE_CODE_SESSION_ID is not set. Run this inside a Claude Code session.');
  process.exit(1);
}

const dir = path.join(os.homedir(), '.claude', 'labels');
fs.mkdirSync(dir, { recursive: true });
const file = path.join(dir, sid + '.txt');
const label = process.argv.slice(2).join(' ').trim();

if (label) {
  fs.writeFileSync(file, label, 'utf8');
  console.log('Label set: ' + label);
} else {
  try {
    fs.unlinkSync(file);
  } catch {}
  console.log('Label cleared.');
}
