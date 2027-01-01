// ============================================================
// features/card.js — کارت اصطلاح (`renderCard`)؛ استخراج‌شده از app.js در V6.5.4.38 (فاز ۳، جابه‌جایی خالص)
// ============================================================
// فهرست بخش‌ها: ۱) وابستگی‌ها (`ctx`) · ۲) بدنه‌ی منتقل‌شده (`renderCard`) · ۳) خروجی
// بدنه (70 خط، 4,856 بایت) عیناً همان متن بلوک کارت در app.js است؛ عمداً بدون ویرایش و بدون تورفتگی اضافه نگه داشته شده
// تا بایت‌به‌بایت قابل مقایسه بماند (بنر در app.js ماند و خط `createCard(...)` جای بدنه نشست).
// وابستگی‌ها (همه با createCard(ctx)؛ import مستقیم ندارد): ثابت‌های `esc` و `ic`، و اعلان‌های تابع hoisted
//   `buildTermMap`، `wrapUsage`، `termMeaningHtml`، `fmtDate`، `fcToolsHtml`؛ همه پیش از فراخوانی تعریف یا hoisted‌اند و بازتخصیص ندارند.
// خروجی: { renderCard }. مصرف‌کننده‌ها: `createHardProblem` و `createSearch` آن را در لحظه‌ی ساخت از ctx می‌گیرند (eager)
//   ← فراخوانی createCard در app.js باید پیش از آن‌ها بماند (هست)؛ پنجره‌ی اصطلاح/Sheet (`openTermFull` و …) و `termCardHtml` در factsView داخل تابع (زمان اجرا) صدایش می‌زنند.
// state/listener: `let` سطح‌بالا و listener ندارد ✅؛ به `termFullEl`/`termFullBusy`/`lastPageKey` گره نخورده است.
// ============================================================


import { passedGateCount } from '../core/progress.js';
export function createCard(ctx) {
  const { buildTermMap, esc, fcToolsHtml, fmtDate, ic, termMeaningHtml, wrapUsage } = ctx;
function renderCard(t, s, opts = {}) {   // opts.sheet (V6.5.4.15): کارت داخل پنجره‌ی چکیده‌ی مرتبط — مثل opts.full ولی بدون کادر «مرور/آخرین» و بدون سه دکمه‌ی پایین؛ opts.full (V6.4.7.25): نسخه‌ی پنجره‌ی لیست اصطلاحات — بدون بلندگو/سخت بالا؛ ردیف ابزار فلش‌کارت پایین کارت
  s = s || {};
  if (opts.sheet) opts = { ...opts, full: true };
  const safeEn = esc(t.en);
  const labels = { transparent: 'قابل حدس', semi: 'نیمه‌قابل حدس', opaque: 'حفظی' };
  const tooltips = {
    transparent: 'معنی این اصطلاح از خود کلمه انگلیسی قابل حدس است',
    semi: 'معنی این اصطلاح تا حدی از کلمه قابل حدس است',
    opaque: 'معنی این اصطلاح قراردادی است و باید حفظ شود'
  };
  const termMap = buildTermMap();
  const usageWrapped = wrapUsage(t.usage || '', t.dict || {}, termMap, t.en, t.fa, t.contextMeaning);
  const gateCount = passedGateCount(s);
  const gateBadge = gateCount >= 1
    ? `<span class="badge ${gateCount >= 3 ? 'consolidated' : 'gate'}">${gateCount >= 3 ? ic('checkCircle', 10) + ' ' : ''}گیت ${'۱۲۳'[gateCount - 1]}/۳</span>`
    : '';
  const hardBadge = s.isHard ? `<span class="badge hard">${ic('flag', 10)} سخت</span>` : '';
  const problemBadge = s.isProblem ? `<span class="badge problem">${ic('alertTriangle', 10)} مشکل‌دار</span>` : '';
  const phraseBadge = t.isPhrase ? `<span class="badge phrase">فعل مرکب</span>` : '';
  // V6.4.7.34 (پنجره‌ی کارت اصطلاح در لیست): برچسب «سخت» بین «قابل حدس/حفظی» و «مشکل‌دار» نمی‌نشیند؛ زیر «قابل حدس/حفظی» (وقتی تکی است) یا زیر «مشکل‌دار» (وقتی با آن می‌آید) قرار می‌گیرد.
  const typeBadge = `<span class="badge ${t.type}" title="${esc(tooltips[t.type] || '')}">${labels[t.type] || t.type}</span>`;
  let badgesHtml;
  if (opts.full && s.isHard) {
    const row = [typeBadge, phraseBadge, gateBadge, problemBadge].filter(Boolean);
    const col = s.isProblem ? row.length : 1;   // ستون برچسب بالای «سخت»: «مشکل‌دار» (آخرین در ردیف) یا «قابل حدس/حفظی» (اولین)
    badgesHtml = `<div class="card-badges card-badges-stack" style="--hard-col:${col}">${row.join('')}<span class="badge hard card-hard-under">${ic('flag', 10)} سخت</span></div>`;
  } else {
    badgesHtml = `<div class="card-badges">${typeBadge}${phraseBadge}${gateBadge}${hardBadge}${problemBadge}</div>`;
  }
  const codeHtml = t.id ? `<span class="fact-id">${esc(t.id)}</span>` : '';   // کد اصطلاح (تسک ۵)، هم‌شکل کد چکیده
  const mnemonic = t.mnemonic ? `<div class="card-section"><div class="card-section-label">لنگر</div><div class="mnemonic">${esc(t.mnemonic)}</div></div>` : '';
  return `
    <div class="term-card ${s.isHard ? 'is-hard' : ''} ${s.isProblem ? 'is-problem' : ''}" data-term="${safeEn}">
      ${opts.full
        // V6.5.4.14 (بند ۱۰): پنجره‌ی کارت اصطلاح — ردیف اول: اصطلاح انگلیسی (چپ) و ترجمه‌ی فارسی (راست)؛ ردیف دوم: همه‌ی برچسب‌ها (چپ)
        ? `<div class="card-header card-header-full">
        <div class="term-en-row"><div class="term-en">${safeEn}</div></div>
        <div class="term-fa">${esc(t.fa)}</div>
        ${badgesHtml}
      </div>`
        : `<div class="card-header">
        <div class="card-title-block">
          <div class="term-en-row">
            <div class="term-en">${safeEn}</div>
            <button class="term-pronounce" data-pronounce-btn="${safeEn}" title="تلفظ" aria-label="تلفظ">${ic('volume2', 14)}</button>
          </div>
          <div class="term-fa">${esc(t.fa)}</div>
        </div>
        ${badgesHtml}
      </div>`}
      <div class="card-section">
        <div class="card-section-content en">${usageWrapped}</div>
        ${t.usage ? termMeaningHtml(t, termMap, opts.full ? { skipMainWhenDef: true } : {}) : ''}
      </div>
      ${mnemonic}
      <div class="card-section" style="font-size:var(--fs-2xs);color:var(--text-3);display:flex;gap:var(--s-3);flex-wrap:wrap">${opts.sheet ? '' : `
        <span>مرور: ${s.reviewCount || 0}</span>
        <span>آخرین: ${fmtDate(s.lastReview)}</span>`}
        ${codeHtml}
      </div>
      ${opts.sheet ? '' : opts.full
        ? `<div class="fc-bottom-row term-full-tools">${fcToolsHtml(t, s).replace('data-pronounce-btn=', 'data-tf-speak=')}</div>`
        : `<div class="card-actions">
        <button class="btn sm ${s.isHard ? 'warning' : ''}" data-toggle-hard="${safeEn}">
          ${ic(s.isHard ? 'flagOff' : 'flag', 14)} ${s.isHard ? 'حذف' : 'سخت'}
        </button>
      </div>`}
    </div>
  `;
}
  return { renderCard };
}
