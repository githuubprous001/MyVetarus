// ============================================================
// features/term-full.js — پنجره‌ی کارت کامل اصطلاح (باز شدن از فهرست یا چیپ چکیده)؛ استخراج‌شده از app.js در V6.5.4.42 (فاز ۳، گام ۲)
// ============================================================
// فهرست بخش‌ها: ۱) import مستقیم · ۲) وابستگی‌ها (`ctx`) · ۳) بدنه‌ی منتقل‌شده (شش `let` خصوصی، بستن، بلندگو، رنگ‌آمیزی، باز کردن) · ۴) `isTermFullFor` (تازه) · ۵) خروجی
// بدنه (53 خط، 4,605 بایت) عیناً همان متن بلوک پنجره‌ی کارت کامل در app.js (V6.5.4.41، خط‌های ۱۰۴۹–۱۱۰۱) است؛ عمداً بدون ویرایش و بدون تورفتگی اضافه نگه داشته شده
// تا بایت‌به‌بایت قابل مقایسه بماند (بنر بخش در app.js ماند و خط `createTermFull(...)` جای بدنه نشست).
// ⚠️ جابه‌جایی خالص نیست: فقط `isTermFullFor` تازه است (جایگزین خواندن مستقیم `termFullBusy`/`termFullEl` در postRender که حالا خصوصی‌اند؛ منطقش عیناً همان عبارت قبلی است).
// import مستقیم: `createFocusTrap` (ui/a11y.js).
// وابستگی‌ها از `ctx` (محلیِ app.js): `appState`، `esc`، `ic`، `forceSpeak`، `getState`، `updateState`، `renderCard`، `factsView` (eager؛ همه پیش از خط فراخوانی تعریف شده‌اند)
//   و `closeFcPills` (تابع تنبل λ؛ چرخه با بخش Flashcard که `openTermFull` را می‌گیرد).
// خروجی: { openTermFull, closeTermFull, isTermFullFor }. مصرف‌کننده‌ها (فقط داخل تابع و هنگام اجرا): `createFactsView` (openTermCard/closeTermCard از طریق λ)، `showTermInList`،
//   `openPendingTerm`، postRender (Render dispatcher) و بخش Events در app.js.
// state/listener: شش `let` خصوصی (`termFullEl`، `termFullRel`، `termFullPrev`، `termFullSpeakTok`، `termFullSpeakTimer`، `termFullBusy`) + ثابت `TERM_FULL_SPEAK_GAP_MS`؛
//   هیچ‌کدام بیرون از این ماژول خوانده یا نوشته نمی‌شوند؛ listener `keydown` روی `document` فقط هنگام باز بودن پنجره ثبت و هنگام بستن برداشته می‌شود (نه هنگام بارگذاری).
// ============================================================

import { createFocusTrap } from '../ui/a11y.js';
import { openReport } from '../ui/report-sheet.js';

export function createTermFull(ctx) {
  const { appState, esc, ic, forceSpeak, getState, updateState, renderCard, factsView, closeFcPills } = ctx;
// V6.4.7.25: بدون دکمه‌ی «بستن» (بستن با کلیک بیرون پنجره یا Esc)؛ ردیف ابزار پایین کارت = همان «بلندگو | چکیده‌های مرتبط | سخت» پشت فلش‌کارت.
let termFullEl = null, termFullRel = null, termFullPrev = null, termFullSpeakTok = 0, termFullSpeakTimer = null;
function stopTermFullSpeech() { termFullSpeakTok++; clearTimeout(termFullSpeakTimer); termFullSpeakTimer = null; }
function closeTermFull() { termFullBusy = null; stopTermFullSpeech(); try { speechSynthesis?.cancel?.(); } catch {} termFullRel?.(); termFullRel = null; termFullEl?.remove(); termFullEl = null; document.removeEventListener('keydown', onTermFullKey, true); if (!document.querySelector('.sheet-overlay')) termFullPrev?.focus?.(); termFullPrev = null; }
function onTermFullKey(e) { if (e.key === 'Escape') { e.stopPropagation(); closeTermFull(); } }
// بلندگو: اول خودِ اصطلاح، بعد (۱ ثانیه بعد از پایان خواندن آن) عبارت/جمله‌ی انگلیسیِ همان کارت — V6.4.7.34: مکث ۲ ← ۱ ثانیه (نصف)
const TERM_FULL_SPEAK_GAP_MS = 1000;
function speakTermFull(term) {
  stopTermFullSpeech();
  const phrase = termFullEl?.querySelector('.card-section-content.en')?.textContent.replace(/\s+/g, ' ').trim() || '';
  const tok = termFullSpeakTok;
  let went = false;
  const next = () => {
    if (went || tok !== termFullSpeakTok) return; went = true;
    if (!phrase) return;
    termFullSpeakTimer = setTimeout(() => { if (tok === termFullSpeakTok) forceSpeak(phrase); }, TERM_FULL_SPEAK_GAP_MS);
  };
  forceSpeak(term.en, next);
  setTimeout(next, 8000);   // اگر مرورگر رویداد پایان نداد
}
async function paintTermFull(term, openPill) {
  const st = await getState(appState.currentSub, term.en);
  const sheet = termFullEl?.querySelector('.sheet-body'); if (!sheet) return;
  sheet.innerHTML = renderCard(term, st, { full: true });
  if (openPill) { const b = sheet.querySelector(`[data-fc-pill="${openPill}"]`); if (b) { b.setAttribute('aria-expanded', 'true'); b.classList.add('open'); } }
}
let termFullBusy = null;
async function openTermFull(term) {
  if (termFullBusy === term.id || (termFullEl && termFullEl.isConnected && termFullEl.dataset.tid === term.id)) return;   // V6.5.4.16 (بند ۱۳): همین کارت همین الآن باز است یا در حال بازشدن است
  closeTermFull(); termFullPrev = document.activeElement; termFullBusy = term.id;
  const st = await getState(appState.currentSub, term.en);
  if (termFullBusy !== term.id) return;   // در این فاصله بسته/جایگزین شد
  termFullBusy = null;
  const ov = document.createElement('div'); ov.className = 'sheet-overlay'; ov.dataset.sheet = 'term-full'; ov.dataset.tid = term.id;
  ov.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" tabindex="-1" aria-label="کارت ${esc(term.en)}"><div class="sheet-body">${renderCard(term, st, { full: true })}</div></div>`;
  ov.addEventListener('click', async e => {
    if (e.target === ov) return closeTermFull();
    if (e.target.closest('[data-tf-speak]')) { e.stopPropagation(); closeFcPills(); return speakTermFull(term); }
    const b = e.target.closest('[data-fc-pill]');
    if (!b) return;
    e.stopPropagation();
    if (b.getAttribute('aria-expanded') !== 'true') { closeFcPills(b); b.setAttribute('aria-expanded', 'true'); b.classList.add('open'); return; }
    if (b.dataset.fcPill === 'related') { closeFcPills(); factsView.openSheet('term', term.id); return; }
    if (b.dataset.fcPill === 'report') { closeFcPills(); openReport({ subId: appState.currentSub, kind: 'term', code: term.id }); return; }
    const cur = await getState(appState.currentSub, term.en);
    await updateState(appState.currentSub, term.en, { isHard: !cur.isHard });
    await paintTermFull(term, 'hard');   // کشوی «سخت» بعد از ثبت باز می‌ماند (مثل فلش‌کارت)
    // علامت «سخت» ردیف لیست زیر پنجره را همان‌جا به‌روز می‌کنیم (render() کل پنجره را می‌بندد: postRender → closeTermFull)
    const row = document.querySelector(`.term-row[data-term-open="${CSS.escape(term.id)}"] .term-row-tags`);
    if (row) { row.querySelector('.term-row-hard')?.remove(); if (!cur.isHard) row.insertAdjacentHTML('afterbegin', `<span class="term-row-hard" title="سخت">${ic('flag', 13)}</span>`); }
  });
  document.body.appendChild(ov); termFullEl = ov; document.addEventListener('keydown', onTermFullKey, true);
  termFullRel = createFocusTrap(ov.querySelector('.sheet'), { initialFocus: () => ov.querySelector('.sheet') });
}

// V6.5.4.42: تنها کد تازه‌ی این ماژول؛ postRender می‌پرسد «کارت همین اصطلاح همین الآن باز است یا در حال بازشدن است؟» (همان عبارت قبلیِ postRender)
function isTermFullFor(pend) { return termFullBusy === pend || termFullEl?.dataset.tid === pend; }

  return { openTermFull, closeTermFull, isTermFullFor };
}
