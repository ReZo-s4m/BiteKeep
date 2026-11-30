import fs from "fs";

let content = fs.readFileSync("src/app/page.tsx", "utf-8");
const lines = content.split(/\r?\n/);

// Find line index where pb-1 is
const idx = lines.findIndex(l => l.includes('className="pb-1"'));
if (idx !== -1) {
  // fix the comment above it
  lines[idx - 1] = '      {/* Greeting Header */}';
  // and lines after the greeting
  let heroIdx = lines.findIndex((l, i) => i > idx && l.includes('<section>'));
  if (heroIdx !== -1) {
    for (let k = idx + 8; k < heroIdx; k++) {
      lines[k] = '';
    }
    lines[heroIdx - 1] = '      {/* SECTION 1: Clean Hero */}';
  }
}

// Fix line 43 & 87 comments if corrupted
const fixed = lines.map(line => {
  if (line.includes('// â')) return '// ---';
  return line;
}).join('\n');

fs.writeFileSync('src/app/page.tsx', fixed, 'utf-8');
console.log('Fixed src/app/page.tsx comments cleanly');
