#!/usr/bin/env node
// fetch-vendor.mjs — دریافت Dexie برای vendor/dexie.min.js از رجیستری npm (با بررسی integrity)
// استفاده:  node scripts/fetch-vendor.mjs [--force]      (یا:  make vendor)
// بعد از دریافت:  make build   ← تا vendor/dexie.min.js در فهرست پیش‌کش (sw.js) بیاید.
// SheetJS (فقط برای خروجی Excel) از npm گرفته نمی‌شود چون نسخه‌ی npm قدیمی است؛ طبق vendor/README.md دستی بگذار.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import zlib from 'node:zlib';

const REGISTRY = (process.env.NPM_REGISTRY || 'https://registry.npmjs.org').replace(/\/$/, '');
export const DEXIE = { name: 'dexie', version: '3.2.7', file: 'dist/dexie.min.js', out: 'vendor/dexie.min.js', minBytes: 30000 };

// فایل ساده‌ی tar (tarball های npm) → Map<نام، Buffer>
export function untar(buf) {
  const files = new Map(); let off = 0;
  const str = (b, a, n) => b.toString('utf8', a, a + n).replace(/\0.*$/s, '');
  while (off + 512 <= buf.length) {
    const h = buf.subarray(off, off + 512);
    if (h.every(b => b === 0)) break;                                     // پایان آرشیو
    const name = (str(h, 345, 155) ? str(h, 345, 155) + '/' : '') + str(h, 0, 100);
    const size = parseInt(str(h, 124, 12).trim() || '0', 8);
    const type = String.fromCharCode(h[156] || 48);
    off += 512;
    if (type === '0' || type === '\0') files.set(name, Buffer.from(buf.subarray(off, off + size)));
    off += Math.ceil(size / 512) * 512;
  }
  return files;
}

export function verifyIntegrity(buf, dist) {
  if (dist.integrity) {
    const m = /^(sha512|sha384|sha256)-(.+)$/.exec(dist.integrity.trim().split(/\s+/)[0]);
    if (!m) throw new Error('فرمت integrity ناشناخته: ' + dist.integrity);
    const got = crypto.createHash(m[1]).update(buf).digest('base64');
    if (got !== m[2]) throw new Error('integrity نخواند — فایل دریافت‌شده دست‌خورده یا خراب است');
  } else if (dist.shasum) {
    if (crypto.createHash('sha1').update(buf).digest('hex') !== dist.shasum) throw new Error('shasum نخواند');
  } else throw new Error('رجیستری integrity نداد؛ برای امنیت ادامه نمی‌دهم');
}

async function get(url, kind) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url} → HTTP ${r.status}`);
  return kind === 'json' ? r.json() : Buffer.from(await r.arrayBuffer());
}

export async function fetchDexie({ force = false, root = process.cwd() } = {}) {
  const out = path.join(root, DEXIE.out);
  if (fs.existsSync(out) && !force) return { skipped: true, out };
  const meta = await get(`${REGISTRY}/${DEXIE.name}/${DEXIE.version}`, 'json');
  const tgz = await get(meta.dist.tarball, 'buf');
  verifyIntegrity(tgz, meta.dist);
  const files = untar(zlib.gunzipSync(tgz));
  const body = files.get('package/' + DEXIE.file);
  if (!body || body.length < DEXIE.minBytes || !body.includes('Dexie')) throw new Error(`فایل ${DEXIE.file} در بسته پیدا نشد یا معتبر نیست`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, body);
  return { out, bytes: body.length, sha256: crypto.createHash('sha256').update(body).digest('hex') };
}

if (import.meta.url === 'file://' + process.argv[1] || process.argv[1]?.endsWith('fetch-vendor.mjs')) {
  try {
    const r = await fetchDexie({ force: process.argv.includes('--force') });
    if (r.skipped) console.log(`✓ ${DEXIE.out} از قبل هست (برای دریافت مجدد: --force)`);
    else console.log(`✓ Dexie ${DEXIE.version} ذخیره شد: ${r.out} (${(r.bytes / 1024).toFixed(0)} KB, sha256 ${r.sha256.slice(0, 16)}…)\n  حالا: make build`);
  } catch (e) {
    console.error('✗ دریافت Dexie ناموفق بود: ' + e.message + '\n  راه دستی: فایل dist/dexie.min.js از بسته‌ی npm «dexie» (نسخه‌ی ' + DEXIE.version + ') را در vendor/dexie.min.js بگذار.');
    process.exit(1);
  }
}
