#!/usr/bin/env node
// add-term-ids.mjs <data/physio1.js> <PREFIX>   — به هر اصطلاح id پایدار می‌دهد (PY1-T001…). idempotent.
import fs from 'node:fs';
const [file, prefix] = process.argv.slice(2);
if (!file || !prefix) { console.error('usage: add-term-ids.mjs <file.js> <PREFIX>'); process.exit(2); }
let src = fs.readFileSync(file, 'utf8');
const re = /\{\s*(id:\s*'[^']*',\s*)?en:\s*'/g;
const existing = [...src.matchAll(/\bid:\s*'(\w+-T\d+)'/g)].map(m => m[1]);
let max = existing.reduce((m, id) => Math.max(m, +id.split('-T')[1]), 0), added = 0;
src = src.replace(re, (m, hasId) => {
  if (hasId) return m;
  added++; const id = `${prefix}-T${String(++max).padStart(3, '0')}`;
  return m.replace(/\{\s*/, `{ id:'${id}', `);
});
fs.writeFileSync(file, src);
const mod = await import(new URL('file://' + fs.realpathSync(file)));
const terms = Object.values(mod)[0].terms;
const ids = terms.map(t => t.id);
if (ids.some(x => !x)) { console.error('✗ اصطلاحی بدون id ماند'); process.exit(1); }
if (new Set(ids).size !== ids.length) { console.error('✗ id تکراری'); process.exit(1); }
console.log(`✓ ${terms.length} اصطلاح | ${added} id جدید | ${existing.length} از قبل`);
