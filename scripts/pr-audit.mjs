import fs from 'node:fs';
import path from 'node:path';

const ROOTS = ['src', 'index.html', 'README.md', 'CONTRIBUTING.md'];
const BANNED_RE = /[—–·•]/g;
const PROSE_SEMI_RE = /['"`][^'"`\n]*;[^'"`\n]*['"`]/g;

const violations = [];

function walk(target) {
  if (!fs.existsSync(target)) return;
  const stat = fs.statSync(target);
  if (stat.isDirectory()) {
    for (const entry of fs.readdirSync(target)) {
      walk(path.join(target, entry));
    }
    return;
  }
  const content = fs.readFileSync(target, 'utf8');
  const lines = content.split('\n');
  lines.forEach((line, idx) => {
    const banned = line.match(BANNED_RE);
    if (banned) {
      violations.push(`${target}:${idx + 1} banned punctuation (${banned.join(', ')})`);
    }
    if ((target.startsWith('src/data/') || target.startsWith('src/components/')) && !line.trim().startsWith('import')) {
      const semis = line.match(PROSE_SEMI_RE);
      if (semis) {
        violations.push(`${target}:${idx + 1} prose semicolon inside string`);
      }
    }
  });
}

ROOTS.forEach(walk);

if (violations.length > 0) {
  console.error('Punctuation Quality Gate FAILED:');
  violations.forEach((v) => console.error(' - ' + v));
  process.exit(1);
} else {
  console.log('Punctuation Quality Gate PASSED: Zero banned characters found.');
}
