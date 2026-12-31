#!/usr/bin/env node
// release-status.mjs — وضعیت «تمام‌شده» (بخش ۲۰): آنچه خودکار قابل‌سنجی است اجرا می‌شود؛ بقیه ⏳ (انسانی/محیطی).
//   node scripts/release-status.mjs [--e2e]
import { spawnSync } from 'node:child_process'; import fs from 'node:fs';
const run = (cmd, args, env = {}) => spawnSync(cmd, args, { encoding: 'utf8', env: { ...process.env, ...env } }).status === 0;
const E2E = process.argv.includes('--e2e');
const auto = [
  ['فاز ۰–۲: تست‌های واحد (backup/srs/term-keys/parser/loader)', () => run('node', ['tests/run.mjs']) && run('node', ['tests/parser.mjs']) && run('node', ['tests/loader.mjs'])],
  ['فاز ۳–۴: رندر فکت‌ها/چیپ‌ها (view-smoke)', () => run('node', ['tests/view-smoke.mjs'])],
  ['فاز ۵: Worker (SQLite واقعی)', () => run('node', ['--no-warnings', 'tests/worker.mjs'])],
  ['فاز ۵: کلاینت AI + ابزارهای محتوا', () => run('node', ['tests/agent.mjs']) && run('node', ['tests/tools.mjs'])],
  ['کلید/توکنی در کلاینت نیست', () => run('node', ['scripts/check-secrets.mjs'])],
  ['Lint: ۰ خطا', () => run('node', ['scripts/validate-content.mjs'])],
  ['Lint --release: صفر خطا', () => run('node', ['scripts/validate-content.mjs', '--release'])],
  ['Readiness Gate: همه‌ی درس‌های غیرپنهان سبز', () => run('node', ['scripts/readiness-gate.mjs'])],
  ...(E2E ? [['Smoke مرورگری (Chromium)', () => run('python3', ['tests/e2e/smoke.py'])]] : []),
];
const human = [
  'بتا انجام و تحلیل شد؛ مسیر تصمیم گرفته شد (docs/DECISION-GATE.md)',
  'Worker روی Cloudflare مستقر + تست دودی + هم‌زمانی روی D1 واقعی (worker/README.md)',
  'AI Eval ≥ ۸/۱۰ روی مدل واقعی (scripts/agent-eval.mjs → tests/agent-eval.md)',
  'پشتیبان/بازیابی روی iOS و Android واقعی؛ Smoke روی WebKit',
  'Lighthouse: PWA ✅ و A11y ≥ ۹۰',
  'نمونه‌ی ۳۰ فکتی + فکت‌های حساس با منبع چاپی (reports/physio1.review-sample.md)',
  '≥ ۳ درس ready (پیشنهاد)، هیچ درس خالی/ناقص در UI',
  'تصمیم حق نشر (سؤال ۶) و مسئول بازبینی متخصص (سؤال ۷)',
  'تمرین خشک Runbook (کلید لو‌رفته، Worker down) و پشتیبان دوره‌ای D1 برنامه‌ریزی شده',
];
let bad = 0;
console.log('— قابل‌سنجی خودکار —');
for (const [n, f] of auto) { const ok = f(); if (!ok) bad++; console.log(`${ok ? '✅' : '❌'} ${n}`); }
console.log('\n— نیازمند انسان/محیط واقعی (ابزار نمی‌تواند تأیید کند) —');
for (const h of human) console.log('⏳ ' + h);
console.log(`\nخودکار: ${auto.length - bad}/${auto.length} سبز | انسانی: ${human.length} مورد باز`);
process.exit(bad ? 1 : 0);
