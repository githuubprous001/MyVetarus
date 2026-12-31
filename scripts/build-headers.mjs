// ============================================================
// build-headers.mjs — فایل `_headers` (Cloudflare Pages): هدرهای امنیتی و CSP (مورد ۳۲). خروجی تولیدی است.
// هش اسکریپت‌های درون‌خطی از خود HTMLها حساب می‌شود تا با تغییرشان کهنه نشود. اجرا: make build
// ============================================================
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';

export const PAGES = ['index.html', 'admin.html'];
// فعلاً فقط گزارش؛ برای اجرایی‌کردن: نام هدر را به Content-Security-Policy تغییر بده و frame-ancestors 'none' را اضافه کن
export const CSP_HEADER = 'Content-Security-Policy-Report-Only';

export function inlineScriptHashes(html) {
  return [...html.replace(/<!--[\s\S]*?-->/g, '').matchAll(/<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g)]
    .map(m => `'sha256-${createHash('sha256').update(m[1].replace(/\r\n/g, '\n')).digest('base64')}'`);
}

export function buildHeaders(read = f => fs.readFileSync(f, 'utf8')) {
  const hashes = PAGES.flatMap(f => inlineScriptHashes(read(f)));
  const csp = [
    "default-src 'self'",
    `script-src 'self' ${hashes.join(' ')}`,
    "style-src 'self' 'unsafe-inline'",                 // قالب‌ها style="…" دارند
    "img-src 'self' data: blob:",                       // تصویر درس‌ها data: SVG است
    "font-src 'self'",
    "connect-src 'self' https://api.mistral.ai",        // کلید شخصی: مستقیم به Mistral
    "worker-src 'self'",
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    'report-uri /api/csp-report',
  ].join('; ');
  return `# تولیدی: node scripts/build-headers.mjs (make build) — دستی ویرایش نشود
/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
  Cross-Origin-Opener-Policy: same-origin
  Strict-Transport-Security: max-age=86400
  ${CSP_HEADER}: ${csp}
`;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  fs.writeFileSync('_headers', buildHeaders());
  console.log('✓ _headers');
}
