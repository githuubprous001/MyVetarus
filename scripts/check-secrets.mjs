#!/usr/bin/env node
// check-secrets.mjs — «کلید Mistral در هیچ فایلی از کلاینت نیست» (فاز ۵). اجرا در lint/CI.
import fs from 'node:fs'; import path from 'node:path';
const SKIP = new Set(['node_modules', '.git', 'worker', 'tests', 'scripts', 'reports', 'docs']);   // worker/ سمت سرور است؛ tests/scripts کلید ساختگی دارند
const PATTERNS = [
  [/MISTRAL_API_KEY\s*[:=]\s*['"][^'"]{8,}/, 'مقدار MISTRAL_API_KEY'],
  [/Bearer\s+[A-Za-z0-9]{32}\b/, 'Bearer با توکن ۳۲ نویسه‌ای'],
  [/\bsk-[A-Za-z0-9]{20,}/, 'کلید شبیه sk-…'],
  [/ADMIN_TOKEN\s*[:=]\s*['"][^'"]{6,}/, 'مقدار ADMIN_TOKEN'],
  [/['"][A-Za-z0-9]{32}['"]\s*[,;)]?\s*\/\/\s*(mistral|api)/i, 'رشته‌ی ۳۲ نویسه‌ای با کامنت mistral/api'],
];
const hits = [];
(function walk(d) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f); const st = fs.statSync(p);
    if (st.isDirectory()) { if (!SKIP.has(f)) walk(p); continue; }
    if (!/\.(js|mjs|html|json|css|md|toml)$/.test(f) || st.size > 3e6 || f === 'check-secrets.mjs') continue;
    const txt = fs.readFileSync(p, 'utf8');
    for (const [re, name] of PATTERNS) { const m = txt.match(re); if (m) hits.push(`${p}: ${name}`); }
  }
})('.');
if (hits.length) { console.error('❌ احتمال افشای راز در فایل‌های کلاینت:\n' + hits.join('\n')); process.exit(1); }
console.log('✓ هیچ کلید/توکنی در فایل‌های کلاینت پیدا نشد');
