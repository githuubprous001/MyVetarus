// tests/regress.mjs — تست‌های رگرسیون باگ‌های برطرف‌شده در پاکسازی V6.2
import assert from 'node:assert/strict';
import fs from 'node:fs'; import zlib from 'node:zlib'; import crypto from 'node:crypto';
import { renderMarkdown } from '../ui/markdown.js';
import { buildHash } from '../core/router.js';
import { untar, verifyIntegrity } from '../scripts/fetch-vendor.mjs';

let pass = 0; const t = async (n, f) => { try { await f(); pass++; console.log('  ✓', n); } catch (e) { console.error('  ✗', n, '\n   ', e.message); process.exitCode = 1; } };

console.log('regress');
await t('markdown: URL لینک نمی‌تواند از attribute خارج شود (تزریق onmouseover)', () => {
  const h = renderMarkdown('[a](https://a.com/"onmouseover="alert(1))');
  assert.ok(!/<a[^>]*onmouseover/i.test(h), h);
  assert.ok(/<a href="https:\/\/example\.com\/x\?a=1&amp;b=2"/.test(renderMarkdown('[ok](https://example.com/x?a=1&b=2)')));
});
await t('markdown: کد حاوی $& یا $\' خراب نمی‌شود و داخل <p> نمی‌افتد', () => {
  const h = renderMarkdown('```js\nlet x = "$&$\'";\n```');
  assert.ok(h.includes('"$&amp;$\'"'), h);
  assert.ok(!h.includes('<p><pre'), h);
});
await t('markdown: HTML خام escape می‌شود', () => {
  assert.ok(!renderMarkdown('<img src=x onerror=alert(1)>').includes('<img'));
});
await t('router: facts با mode ولی بدون subId، mode را به‌جای subId نمی‌گذارد', () => {
  assert.equal(buildHash('facts', { mode: 'review' }), '#/facts');
  assert.equal(buildHash('facts', { subId: 'physio1', mode: 'review' }), '#/facts/physio1/review');
});
await t('general-dict: کلید تکراری ندارد', () => {
  const src = fs.readFileSync(new URL('../data/general-dict.js', import.meta.url), 'utf8');
  const keys = [...src.matchAll(/(?:^|[,{\s])([A-Za-z]+):'/g)].map(m => m[1]);
  const dup = keys.filter((k, i) => keys.indexOf(k) !== i);
  assert.deepEqual(dup, []);
});
await t('core/db.js: initialMastery برای مهاجرت v4 وارد شده است', () => {
  const src = fs.readFileSync(new URL('../core/db.js', import.meta.url), 'utf8');
  assert.match(src, /import\s*\{\s*initialMastery\s*\}\s*from\s*'\.\/srs\.js'/);
});
await t('sw.js: /api و درخواست توکن‌دار کش نمی‌شود؛ SWR با waitUntil', () => {
  const src = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  assert.match(src, /\\\/api\\\//); assert.match(src, /headers\.has\('authorization'\)/); assert.match(src, /event\?\.waitUntil/);
});

// ---- fetch-vendor: tar + integrity ----
function tarFile(name, body) {
  const h = Buffer.alloc(512); h.write(name, 0); h.write('0000644\0', 100); h.write('0000000\0', 108); h.write('0000000\0', 116);
  h.write(body.length.toString(8).padStart(11, '0') + '\0', 124); h.write('00000000000\0', 136); h.write('        ', 148); h[156] = 48; h.write('ustar\0', 257);
  let sum = 0; for (const b of h) sum += b; h.write(sum.toString(8).padStart(6, '0') + '\0 ', 148);
  return Buffer.concat([h, body, Buffer.alloc((512 - body.length % 512) % 512)]);
}
await t('fetch-vendor: untar فایل داخل package/ را درست درمی‌آورد', () => {
  const body = Buffer.from('/* Dexie */' + 'x'.repeat(700));
  const tar = Buffer.concat([tarFile('package/package.json', Buffer.from('{}')), tarFile('package/dist/dexie.min.js', body), Buffer.alloc(1024)]);
  const files = untar(zlib.gunzipSync(zlib.gzipSync(tar)));
  assert.deepEqual(files.get('package/dist/dexie.min.js'), body);
});
await t('fetch-vendor: integrity نادرست رد می‌شود؛ درست قبول', () => {
  const buf = Buffer.from('hello');
  const good = 'sha512-' + crypto.createHash('sha512').update(buf).digest('base64');
  verifyIntegrity(buf, { integrity: good });
  assert.throws(() => verifyIntegrity(buf, { integrity: 'sha512-' + Buffer.alloc(64).toString('base64') }), /integrity/);
  assert.throws(() => verifyIntegrity(buf, {}), /integrity/);
});

await t('اصطلاح: مخفف شیء {short, full} به‌جای [object Object] «کوتاه — کامل» دیده می‌شود', () => {
  const src = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  const fn = new Function('esc', src.match(/function termExtrasHtml[\s\S]*?\n}\n/)[0] + 'return termExtrasHtml;')(String);
  const h = fn({ abbr: { short: 'LMN', full: 'lower motor neuron' } });
  assert.ok(h.includes('LMN — lower motor neuron') && !h.includes('[object'), h);
  assert.ok(fn({ abbr: 'ADH' }).includes('>ADH<'));
});

console.log(`\n${pass} passed`);
