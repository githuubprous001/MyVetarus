#!/usr/bin/env node
// build-all.mjs — برای هر درسِ دارای content/<subId>/*.md: build-facts اجرا می‌شود (قانون ۲۲: افزودن درس = محتوا + یک ردیف)
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
const { COURSES } = await import('file://' + path.resolve('data/courses.js'));
let failed = 0, built = 0;
for (const s of COURSES.flatMap(c => c.subs)) {
  const dir = `content/${s.id}`; if (!fs.existsSync(dir)) continue;
  const md = fs.readdirSync(dir).filter(f => f.endsWith('.md')).sort().map(f => path.join(dir, f)); if (!md.length) continue;
  const args = ['scripts/build-facts.mjs', s.id, s.prefix, `data/${s.id}.facts.js`, ...md, '--report', `reports/${s.id}.lint.json`];
  if (fs.existsSync(`${dir}/term-links.proposed.json`)) args.push('--terms-map', `${dir}/term-links.proposed.json`);
  const r = spawnSync('node', args, { stdio: 'inherit' }); built++; if (r.status) failed++;
}
if (!built) console.log('هیچ درسی با md پیدا نشد');
process.exit(failed ? 1 : 0);
