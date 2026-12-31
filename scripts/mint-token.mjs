#!/usr/bin/env node
// mint-token.mjs — ساخت توکن بتا. فقط هش در D1 می‌رود؛ توکن خام یک‌بار چاپ می‌شود (برای ارسال به کاربر).
//   node scripts/mint-token.mjs "علی – بتا ۳" [--req 60] [--tokens 50000] [--university X] [--local]
//   خروجی: توکن + دستور wrangler (یا --local برای D1 محلی)
import crypto from 'node:crypto';
const a = process.argv.slice(2);
const label = a.find(x => !x.startsWith('--') && a[a.indexOf(x) - 1]?.startsWith('--') !== true) || '';
const opt = (k, d) => { const i = a.indexOf('--' + k); return i >= 0 ? a[i + 1] : d; };
const token = crypto.randomBytes(32).toString('base64url');
const hash = crypto.createHash('sha256').update(token).digest('hex');
const id = crypto.randomUUID();
const q = s => "'" + String(s ?? '').replace(/'/g, "''") + "'";
const sql = `INSERT INTO users (id, token_hash, label, plan, university, daily_req_limit, daily_token_limit, created_at) VALUES (${q(id)}, ${q(hash)}, ${q(label)}, 'beta', ${opt('university') ? q(opt('university')) : 'NULL'}, ${+opt('req', 60)}, ${+opt('tokens', 50000)}, ${Date.now()});`;
console.log(`\nتوکن (فقط همین یک‌بار؛ برای کاربر بفرست):\n  ${token}\n`);
console.log('اجرا روی D1:');
console.log(`  wrangler d1 execute vet-db ${a.includes('--local') ? '--local ' : '--remote '}--command "${sql.replace(/"/g, '\\"')}"\n`);
console.log('ابطال:    UPDATE users SET disabled = 1 WHERE id = \'' + id + '\';');
console.log('چرخش:    توکن جدید بساز، سپس قبلی را disabled کن. هش نگه‌داشته‌شده: ' + hash.slice(0, 12) + '…');
