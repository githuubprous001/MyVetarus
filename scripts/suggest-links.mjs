#!/usr/bin/env node
// suggest-links.mjs <terms.js> <facts.js> <out.json> [report.md]
// پیشنهاد پیوند فکت↔اصطلاح. high = تطابق دقیق عبارت انگلیسی (≥۴ حرف، مرز کلمه)؛ low = فقط معادل فارسی.
// فقط «پیشنهاد» است؛ برای اعمال، out.json را بازبینی و به build-facts با --terms-map بدهید.
import fs from 'node:fs';
const [tf, ff, out, rep] = process.argv.slice(2);
const T = Object.values(await import('file://' + fs.realpathSync(tf)))[0].terms;
const F = Object.values(await import('file://' + fs.realpathSync(ff)))[0].facts;
const ZW = /[\u200c\u200f\u200e]/g;
const nf = s => s.normalize('NFC').replace(ZW, ' ').replace(/ي/g, 'ی').replace(/ك/g, 'ک').toLowerCase();
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const enRe = T.map(t => {
  const base = t.en.toLowerCase().replace(/\s*\(.*?\)\s*/g, ' ').trim();
  const forms = new Set([base]); if (base.length > 3 && !base.endsWith('s')) forms.add(base + 's');
  for (const a of (t.aliases || [])) if (/^[A-Za-z0-9 \-]+$/.test(a)) forms.add(a.toLowerCase());   // نام‌های لاتین جایگزین (cAMP …)
  return new RegExp(`(?<![a-z0-9])(?:${[...forms].map(esc).join('|')})(?![a-z0-9])`, 'i');
});
const map = {}, lines = ['# پیشنهاد پیوند فکت↔اصطلاح (بازبینی لازم)\n'];
let high = 0, low = 0;
for (const f of F) {
  const hay = nf([f.q, f.a, f.anchor, ...f.clinical, ...f.exception].join(' | '));
  const hq = nf(f.q);
  const H = [], L = [];
  // high: عبارت انگلیسی دقیق (هرجا) یا نام فارسی در «سؤال» (موضوع فکت)؛ low: نام فارسی جای دیگر
  const hit = [];
  T.forEach((t, i) => {
    const fa = nf(t.fa);
    if ((t.en.length >= 4 || (t.aliases || []).length) && enRe[i].test(hay)) hit.push({ t, tier: 'H' });
    else if ((t.aliases || []).some(a => !/^[A-Za-z0-9 \-]+$/.test(a) && nf(a).length >= 4 && hq.includes(nf(a)))) hit.push({ t, tier: 'H', faLen: fa.length });
    else if (fa.length >= 5 && hq.includes(fa)) hit.push({ t, tier: 'H', faLen: fa.length });
    else if (fa.length >= 5 && hay.includes(fa)) hit.push({ t, tier: 'L', faLen: fa.length });
  });
  // اصطلاح کوتاه‌تر که داخل اصطلاح بلندتر پیدا شده حذف شود (انتشار ⊂ انتشار تسهیل‌شده)
  const kept = hit.filter(a => !hit.some(b => b !== a && nf(b.t.fa).length > nf(a.t.fa).length && nf(b.t.fa).includes(nf(a.t.fa))));
  kept.forEach(x => (x.tier === 'H' ? H : L).push(x.t.id));
  if (H.length) { map[f.id] = { high: H.slice(0, 4), low: L.slice(0, 3) }; high += H.length; }
  else if (L.length) { map[f.id] = { high: [], low: L.slice(0, 3) }; }
  low += L.length;
  if (H.length || L.length) lines.push(`- **${f.id}** ${f.q}\n  - high: ${H.map(id => T.find(t => t.id === id).en).join('، ') || '—'}\n  - low: ${L.map(id => T.find(t => t.id === id).fa).join('، ') || '—'}`);
}
fs.writeFileSync(out, JSON.stringify({ status: 'proposed', note: 'فقط high به‌صورت خودکار اعمال می‌شود؛ بازبینی کنید', links: map }, null, 1));
if (rep) fs.writeFileSync(rep, lines.join('\n'));
console.log(`✓ فکت‌های دارای پیشنهاد: ${Object.keys(map).length}/${F.length} | high: ${high} | low: ${low}`);
