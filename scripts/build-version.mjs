#!/usr/bin/env node
// build-version.mjs — تنها منبع شماره‌ی نسخه فایل VERSION است؛ core/version.js از روی آن تولید می‌شود (مورد ۲۲ چک‌لیست)
// بخش‌ها: ۱) خواندن و بررسی VERSION · ۲) تاریخ ساخت · ۳) نوشتن core/version.js
import fs from 'node:fs';

// ── ۱) خواندن و بررسی ──
const version = fs.readFileSync('VERSION', 'utf8').trim();
if (!/^\d+(\.\d+)+$/.test(version)) { console.error(`✗ VERSION نامعتبر است: «${version}»`); process.exit(1); }

// ── ۲) تاریخ ساخت: فقط با نسخه‌ی تازه عوض می‌شود، تا build دوباره (مثلاً در CI) فایل را تغییر ندهد ──
const old = fs.existsSync('core/version.js') ? fs.readFileSync('core/version.js', 'utf8') : '';
const same = old.includes(`APP_VERSION = '${version}'`) && old.match(/APP_BUILD = '(\d{4}-\d{2}-\d{2})'/);
const build = same ? same[1] : new Date().toISOString().slice(0, 10);

// ── ۳) نوشتن ──
fs.writeFileSync('core/version.js', `// core/version.js — خروجی «make build» از روی فایل VERSION؛ دستی ویرایش نکن.
// بخش‌ها: ۱) APP_VERSION و APP_BUILD (تاریخ ساخت همین نسخه، UTC)
export const APP_VERSION = '${version}';
export const APP_BUILD = '${build}';
`);
console.log(`✓ version: ${version} (${build})`);
