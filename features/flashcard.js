// ============================================================
// features/flashcard.js — بخش Flashcard (مطالعه‌ی اصطلاحات): کارت‌های چرخان، چهار نمره، قبلی/بعدی، swipe، کشوی «سخت»، نمای لیست، مرور موعددار، باز کردن اصطلاح از چیپ چکیده؛ استخراج‌شده از app.js در V6.5.4.45 (فاز ۳، گام ۵)
// ============================================================
// فهرست بخش‌ها: ۱) import مستقیم · ۲) وابستگی‌ها (`ctx`) · ۳) بدنه‌ی منتقل‌شده (بلوک اول: صف/وضعیت مطالعه، ابزار کارت، کشوی سخت، نمای کارت و لیست، پایان جلسه، renderStudy، bindFlashcardEvents · بلوک دوم: showTermInList، openPendingTerm، چرخاندن، قبلی/بعدی، سخت، نمره، مرور) · ۴) خروجی
// بدنه دو بلوک ناپیوسته‌ی app.js (V6.5.4.44) است: بلوک اول (169 خط، 11,682 بایت؛ خط‌های ۸۸۱–۱۰۴۹) و بلوک دوم (217 خط، 10,574 بایت؛ خط‌های ۱۰۵۴–۱۲۷۰؛ بنر flip toggle هم داخل آن است)؛
// عیناً و بدون ویرایش و بدون تورفتگی اضافه (بایت‌به‌بایت قابل مقایسه). بین دو بلوک در app.js فقط بنر/خط `createTermFull(...)` بود (در app.js ماند)؛ بنر FLASHCARD هم در app.js ماند.
// جابه‌جایی خالص است: هیچ کد تازه‌ای افزوده نشده؛ فقط پوشش `createFlashcard` و `return`.
// import مستقیم: `navigate`، `applyReview`، `sessKey`، `faNum` (= `fa` از fa-digits)، `crumbHtml` (همان ارجاع‌های import شده‌ی پیشین app.js).
// وابستگی‌ها از `ctx` (محلیِ app.js): ۲۸ نام eager (همه پیش از خط فراخوانی `createFlashcard` تعریف شده‌اند؛ از جمله `openTermFull` از `createTermFull`) و `render` (تابع تنبل λ؛ چرخه با Render dispatcher که `renderStudy`/`openPendingTerm` را می‌گیرد).
// خروجی (۱۳): { setStudyMode, fcToolsHtml, closeFcPills, termHeadInner, showTermInList, openPendingTerm, renderStudy, bindFlashcardEvents, startReviewQueue, flipCurrentCard, nextCard, prevCard, toggleHardForCurrentCard }. مصرف‌کننده‌ها (فقط داخل تابع و هنگام اجرا، به‌جز موارد زیر): `createCard` (`fcToolsHtml` با λ)، `createTermFull` (`closeFcPills` با λ)، `createFactsView` (`showTermInList` با λ)، Render dispatcher، Events و GLOBAL KEYBOARD SHORTCUTS در app.js.
// state/listener: بدون `let`؛ حالت مشترک (`appState.cardFlipped`، `currentCardIndex`، `studyMode`، `sessionNum`…) در `appState` می‌ماند. ⚠️ هنگام فراخوانی `createFlashcard` یک listener کلیک روی `document` با capture ثبت می‌شود (و شش ثبت دیگر فقط داخل `bindFlashcardEvents`
//   هنگام اجرا)؛ فراخوانی در app.js بعد از `createTermFull` و در جای بلوک دومِ قبلی است تا ترتیب نسبی ثبت آن نسبت به بقیه‌ی listenerهای `document` عوض نشود.
// ============================================================

import { navigate } from '../core/router.js';
import { applyReview } from '../core/srs.js';
import { sessKey } from '../core/study-store.js';
import { fa as faNum } from '../core/fa-digits.js';
import { crumbHtml } from '../ui/shared.js';
import { openReport } from '../ui/report-sheet.js';

export function createFlashcard(ctx) {
  const { SESSION_SIZE, appState, buildTermMap, currentTopicInfo, esc, factsView, getAllStates, getDueTerms, getMastery, getState, getStudyState, ic, logActivity, markCardStudied, openTermFull, putMastery, recordTermStudy, refreshSessionBar, render, renderEmptyState, renderSessionBar, sessLbl, sessionOfTerm, termMeaningHtml, termsOfSession, tk, toast, updateState, wrapUsage } = ctx;
function currentStudyQueue() { return termsOfSession(appState.sessionNum); }
function currentStudyTerm() {
  const q = currentStudyQueue();
  return q[appState.currentCardIndex] || null;
}

function ensureStudyState() {
  const key = `${appState.currentSub}::${appState.sessionNum}`;
  if (appState.lastStudyKey !== key) {
    appState.lastStudyKey = key;
    appState.currentCardIndex = 0;
    appState.cardFlipped = false;
    appState.studySessionEnded = false;
    appState.studyReviewStarted = false;
    appState.sessionReviewedTerms = new Set();
    appState.sessionViewedLogged = false;
  }
  const q = currentStudyQueue();
  if (appState.currentCardIndex >= q.length) appState.currentCardIndex = Math.max(0, q.length - 1);
}

function setStudyMode(mode) {
  appState.studyMode = mode === 'list' ? 'list' : 'flashcard';
  localStorage.setItem('vet-study-mode', appState.studyMode);
  appState.cardFlipped = false;
  render();
}

// ============ v5: Flashcard actions ============
// V6.4.4: آیکون‌های «تلفظ | چکیده‌های مرتبط | سخت» داخل خود کارت‌اند (fcToolsHtml)؛ زیر کارت فقط «قبلی | بعدی» (و مربع‌های نمره بعد از دیدن پاسخ)
function fcToolsHtml(term, s) {
  const nRel = term.id ? factsView.relatedCount(term.id) : 0;
  const hard = !!s?.isHard;
  const hardLabel = hard ? 'حذف سخت' : 'سخت';
  // ترتیب DOM = از راست به چپ در صفحه‌ی راست‌چین: بلندگو، چکیده‌های مرتبط، گزارش مشکل، سخت
  return `<div class="fc-tools" data-fc-tools dir="rtl">
    <button type="button" class="fc-tool fc-speak term-pronounce" data-pronounce-btn="${esc(term.en)}" title="تلفظ" aria-label="تلفظ">${ic('volume2', 30)}</button>
    ${nRel ? `<span class="fc-tool-wrap"><button type="button" class="fc-tool fc-pill fc-related" data-fc-pill="related" data-fc-term="${esc(term.id)}" aria-expanded="false" aria-label="چکیده‌های مرتبط (${faNum(nRel)})">${ic('layers', 30)}<span class="fc-pill-label">چکیده‌های مرتبط</span></button><span class="fc-badge" aria-hidden="true">${faNum(nRel)}</span></span>` : ''}
    ${term.id ? `<button type="button" class="fc-tool fc-pill fc-report" data-fc-pill="report" data-fc-term="${esc(term.id)}" aria-expanded="false" aria-label="گزارش مشکل این اصطلاح">${ic('reportIssue', 30)}<span class="fc-pill-label">گزارش مشکل</span></button>` : ''}
    <button type="button" class="fc-tool fc-pill fc-hard${hard ? ' on' : ''}" data-fc-pill="hard" aria-expanded="false" aria-label="${hard ? 'حذف علامت سخت' : 'علامت‌گذاری به‌عنوان سخت'}">${ic(hard ? 'flagOff' : 'flag', 30)}<span class="fc-pill-label">${hardLabel}</span></button>
  </div>`;
}

function renderFlashcardActions(term, index, total, s) {
  const flipped = appState.cardFlipped;
  const prevBtnHtml = `<button class="btn" data-flashcard-prev ${index === 0 ? 'disabled' : ''}>${ic('chevronRight', 16)} قبلی</button>`;
  const navHtml = `
    <div class="flashcard-nav-row two">
      ${prevBtnHtml}
      <button class="btn primary" data-flashcard-next>بعدی ${ic('chevronLeft', 16)}</button>
    </div>`;

  if (!flipped) return navHtml;

  return `
    <div class="grade-group" role="group" aria-label="درجه یادآوری">
      <button class="btn grade-btn grade-easy" data-grade="4" title="آسان" aria-keyshortcuts="4">آسان</button>
      <button class="btn grade-btn grade-good" data-grade="3" title="خوب" aria-keyshortcuts="3">خوب</button>
      <button class="btn grade-btn grade-hard" data-grade="2" title="سخت" aria-keyshortcuts="2">سخت</button>
      <button class="btn grade-btn grade-again" data-grade="1" title="فراموشی" aria-keyshortcuts="1">فراموشی</button>
    </div>${navHtml}
  `;
}

// V6.4.4: کشوی آیکون‌های کارت — کلیک اول متن را باز می‌کند (کشو)، کلیک دوم روی همان کشو کار را انجام می‌دهد؛
// کلیک بیرون از آن، کشو را می‌بندد. هیچ‌کدام کارت را نمی‌چرخانند و به کارت بعدی نمی‌برند.
function closeFcPills(except) {
  document.querySelectorAll('.fc-pill[aria-expanded="true"]').forEach(b => {
    if (b === except) return;
    b.setAttribute('aria-expanded', 'false'); b.classList.remove('open');
  });
}
function onFcPillClick(b) {
  if (b.getAttribute('aria-expanded') !== 'true') {
    closeFcPills(b);
    b.setAttribute('aria-expanded', 'true'); b.classList.add('open');
    return;
  }
  if (b.dataset.fcPill === 'related') { closeFcPills(); factsView.openSheet('term', b.dataset.fcTerm); }
  else if (b.dataset.fcPill === 'report') { closeFcPills(); openReport({ subId: appState.currentSub, kind: 'term', code: b.dataset.fcTerm }); }
  else toggleHardForCurrentCard();   // V6.4.7: کشوی «سخت» بعد از ثبت باز می‌ماند تا بشود برش داشت
}
if (typeof document !== 'undefined') {
  // فاز capture: حتی اگر عنصری stopPropagation کند، کلیک بیرون کشو را می‌بندد (کلیک روی خود کشو بسته نمی‌شود)
  document.addEventListener('click', (e) => { closeFcPills(e.target.closest?.('.fc-pill') || null); }, true);
}

async function renderFlashcardView(terms, stateMap) {
  if (appState.studySessionEnded) {
    return renderStudyEndScreen(terms, stateMap);
  }
  const q = currentStudyQueue();
  const total = q.length;
  const idx = appState.currentCardIndex;
  const term = q[idx];
  if (!term) return renderEmptyState({ icon: 'fileText', title: 'کارتی برای نمایش نیست', description: 'این جلسه خالی است.' });
  const s = stateMap[tk(appState.currentSub, term.en)] || {};
  const flipped = appState.cardFlipped;

  const labels = { transparent: 'قابل حدس', semi: 'نیمه‌قابل حدس', opaque: 'حفظی' };
  const tooltips = {
    transparent: 'معنی این اصطلاح از خود کلمه انگلیسی قابل حدس است',
    semi: 'معنی این اصطلاح تا حدی از کلمه قابل حدس است',
    opaque: 'معنی این اصطلاح قراردادی است و باید حفظ شود'
  };

  const termMap = buildTermMap();
  const usageWrapped = term.usage ? wrapUsage(term.usage, term.dict || {}, termMap, term.en, term.fa, term.contextMeaning) : '';

  return `
    <div class="flashcard-container" data-term="${esc(term.en)}">
      <div class="flashcard-progress">
        <span>${idx + 1} از ${total}</span>
        <div class="flashcard-progress-bar">
          <div class="flashcard-progress-fill" style="width:${((idx + 1) / total * 100)}%"></div>
        </div>
      </div>
      <div class="flashcard ${flipped ? 'flipped' : ''}" role="button" tabindex="0" aria-pressed="${flipped}" data-flipped="${flipped}" aria-label="کارت ${esc(term.en)}">
        <div class="flashcard-face flashcard-front">
          <div class="term-en">${esc(term.en)}</div>
          ${fcToolsHtml(term, s)}
        </div>
        <div class="flashcard-face flashcard-back">
          <div class="term-fa">${esc(term.fa)}</div>
          ${usageWrapped ? `<div class="flashcard-usage">${usageWrapped}</div>${termMeaningHtml(term, termMap, { skipMainWhenDef: true })}` : ''}
          ${term.mnemonic ? `<div class="flashcard-mnemonic">${esc(term.mnemonic)}</div>` : ''}
          ${term.id ? `<span class="fact-id">${esc(term.id)}</span>` : ''}
          <div class="fc-bottom-row"><span class="fc-labels" dir="ltr"><span class="badge ${term.type}" title="${esc(tooltips[term.type] || '')}">${labels[term.type] || term.type}</span>${s.isProblem ? `<span class="badge problem" title="این اصطلاح مشکل‌دار است (چند بار غلط جواب داده شده)">${ic('alertTriangle', 10)} مشکل‌دار</span>` : ''}</span>${fcToolsHtml(term, s)}</div>
        </div>
      </div>
      <div class="flashcard-actions">
        ${renderFlashcardActions(term, idx, total, s)}
      </div>
    </div>
  `;
}

// V6.4.5: سرتیتر هر گروه (جلسه) در لیست اصطلاحات — یک قالب مشترک برای رندر و به‌روزرسانی زنده‌ی بعد از باز کردن ردیف.
//  'all'    (آیکون کتاب باز)  : «جلسه n   x از y باز شده · مطالعه‌شده ✔»          — V6.4.7.5: عیناً قالب چکیده‌ها (با «·»، تیک سمت چپ متن)
//  'random' (آیکون تاس)       : «جلسه n   ✔ جلسه مطالعه‌شده»                         — «x از y باز شده» ندارد؛ فقط وقتی جلسه مطالعه‌شده است
//  'single' (لیست یک جلسه)    : «x از y باز شده   ✔ جلسه مطالعه‌شده»                  — همان متن قبلی؛ فقط تیک راست‌تر و بدون «·»
function termHeadKind(termCount) { return appState.sessionNum === 'random' ? 'random' : termCount > SESSION_SIZE ? 'all' : 'single'; }
function termHeadInner(kind, sObj, opened, total, done) {
  const tick = '<span class="lg-tick" aria-hidden="true">✔</span>';
  if (kind === 'random') return `${sObj ? sessLbl(sObj.sessionNum) : ''}${done ? `<small class="lg-done">${tick}جلسه مطالعه‌شده</small>` : ''}`;
  // V6.4.7.5: حالت «کتاب باز» دقیقاً همان قالب سرتیتر چکیده‌ها (facts-view.js): «جلسه n  x از y باز شده · مطالعه‌شده ✔» — یک <small>، نقطه‌ی «·»، تیک سمت چپ متن
  if (kind === 'all') return `${sessLbl(sObj.sessionNum)} <small class="lg-count">${opened} از ${total} باز شده</small>${done ? `<small class="lg-done">${tick}مطالعه‌شده</small>` : ''}`;   // V6.4.7.10: بدون «·»، تیک سمت راستِ «مطالعه‌شده»
  return `<span class="lg-count">${opened} از ${total} باز شده</span>${done ? `<span class="lg-done">${tick}جلسه مطالعه‌شده</span>` : ''}`;
}

function renderListView(terms, stateMap, sst) {
  const groups = new Map();
  for (const t of terms) { const sObj = sessionOfTerm(appState.currentSub, t.id); const k = sObj ? sObj.key : 'x'; if (!groups.has(k)) groups.set(k, { sObj, list: [] }); groups.get(k).list.push(t); }
  const labels = { transparent: 'قابل حدس', semi: 'نیمه‌قابل حدس', opaque: 'حفظی' };
  const kind = termHeadKind(terms.length);
  // V6.4.7.5: بالای لیستِ «کتاب باز» تعداد کل اصطلاحات مبحث، با همان کلاس/قالب «۴۰ چکیده» در لیست چکیده‌ها
  const countHtml = kind === 'all' ? `<div class="fact-count" role="status">${terms.length} اصطلاح</div>` : '';
  return countHtml + `<div class="term-list" data-term-list>` + [...groups.values()].map(({ sObj, list }) => {
    const opened = list.filter(t => sst.opened.has(`term::${appState.currentSub}::${t.id}`)).length;
    const done = sObj && sst.sessions.has(sessKey('term', appState.currentSub, sObj.key));
    const inner = (sObj || kind === 'single') ? termHeadInner(kind, sObj, opened, list.length, done) : '';
    const head = kind === 'single' ? `<div class="list-progress" role="status">${inner}</div>` : (inner ? `<h2 class="list-group">${inner}</h2>` : '');
    return `${head}<ul class="fact-rows">${list.map(t => {
      const isOp = sst.opened.has(`term::${appState.currentSub}::${t.id}`);
      const st = stateMap[tk(appState.currentSub, t.en)];
      return `<li><button type="button" class="term-row${isOp ? ' is-opened' : ''}" data-term-open="${esc(t.id)}" aria-label="${esc(t.en)} — ${esc(t.fa)}${isOp ? ' — باز شده' : ''}">
        <span class="term-row-tags" dir="rtl"><span class="fact-id">${esc(t.id)}</span>${st?.isHard ? `<span class="term-row-hard" title="سخت">${ic('flag', 13)}</span>` : ''}<span class="badge ${t.type}">${labels[t.type] || t.type}</span></span>
        <span class="term-row-en" dir="ltr">${esc(t.en)}</span>
        <span class="term-row-fa">${esc(t.fa)}</span></button></li>`;
    }).join('')}</ul>`;
  }).join('') + `</div>`;
}

// V6.4.7.34: کلیک روی مستطیل اصطلاحِ مرتبطِ پایین یک چکیده ← صفحه‌ی اصطلاحات (مبحث/جلسه‌ی همان اصطلاح) در حالت «لیست» و باز شدن پنجره‌ی کارت همان اصطلاح
// (دقیقاً مثل کلیک روی ردیفش در لیست؛ شمارش «باز شده» و مطالعه هم ثبت می‌شود). بازشدن واقعی بعد از ساخت صفحه در postRender انجام می‌شود (appState.pendingTermOpen).
function showTermInList(termId) {
  const term = appState.lesson?.lookups?.termsById.get(termId); if (!term || !appState.currentSub) return;
  const sObj = sessionOfTerm(appState.currentSub, termId);
  const idx = (appState.lesson?.terms || []).findIndex(x => x.id === termId);
  const n = sObj ? sObj.sessionNum : Math.max(0, Math.floor(idx / SESSION_SIZE));   // (بدون مدل: فقط پیش‌فرض)
  appState.studyMode = 'list'; localStorage.setItem('vet-study-mode', 'list');
  appState.sessionNum = n; appState.cardFlipped = false;
  appState.pendingTermOpen = termId;
  if (!navigate('study', { subId: appState.currentSub, sessionNum: n })) { appState.view = 'study'; render(); }   // اگر نشانی همین است، رویداد مسیر نمی‌آید
  return openTermFull(term);   // V6.5.4.16 (بند ۱۳): کارت بلافاصله باز می‌شود، لیست در پس‌زمینه ساخته می‌شود (postRender آن را نمی‌بندد؛ کلیک ردیف فقط ثبتِ «باز شده» را انجام می‌دهد)
}
function openPendingTerm() {
  const id = appState.pendingTermOpen; if (!id) return;
  appState.pendingTermOpen = null;
  const row = [...document.querySelectorAll('.term-row[data-term-open]')].find(r => r.dataset.termOpen === id);
  if (row) { row.scrollIntoView?.({ block: 'center' }); row.click(); return; }
  const t = appState.lesson?.lookups?.termsById.get(id); if (t) openTermFull(t);
}

function renderStudyEndScreen(terms, stateMap) {
  const viewedCount = terms.filter(t => stateMap[tk(appState.currentSub, t.en)]?.viewed).length;
  const allViewed = viewedCount === terms.length;
  return `
    <div class="flashcard-container">
      <div class="session-complete-card">
        <h3><span class="session-complete-icon" aria-hidden="true">${ic('checkCircle', 26)}</span>${allViewed ? 'جلسه کامل شد' : 'جلسه را تمام کردی'}</h3>
        <div class="session-complete-actions">
          ${allViewed ? `<button class="btn primary lg" data-start-gate="gate1">شروع گیت ۱ ${ic('chevronLeft', 16)}</button>` : ''}
          <button class="btn lg review-start" data-restart-study>شروع مرور ${ic('refreshCw', 16)}</button>
        </div>
      </div>
    </div>
  `;
}

async function renderStudy() {
  ensureStudyState();
  const terms = termsOfSession(appState.sessionNum);
  if (!terms.length) {
    return `<div class="container">${await renderSessionBar(appState.currentSub)}${renderEmptyState({
      icon: 'bookOpen',
      title: 'این جلسه هنوز محتوایی نداره',
      description: 'یک جلسه دیگه رو امتحان کن یا اول درس رو باز کن.'
    })}</div>`;
  }
  const states = await getAllStates();
  const map = {}; states.forEach(s => map[s.key] = s);
  const sessionBar = await renderSessionBar(appState.currentSub);
  const sst = await getStudyState();
  const ti = currentTopicInfo();

  const studyContent = appState.studyMode === 'flashcard'
    ? await renderFlashcardView(terms, map)
    : renderListView(terms, map, sst);

  return `
    <div class="container">
      ${ti ? crumbHtml({ backAttrs: `data-go-course="${esc(ti.m.courseId)}"`, backLabel: ti.m.course.name, aria: 'بازگشت به پنجره‌ی درس', title: ti.t.name, titleTag: 'span' }) : ''}
      ${sessionBar}
      <div class="study-mode-toggle">
        <button class="${appState.studyMode === 'flashcard' ? 'active' : ''}" data-study-mode="flashcard">${ic('layers', 14)} فلش‌کارت</button>
        <button class="${appState.studyMode === 'list' ? 'active' : ''}" data-study-mode="list">${ic('list', 14)} لیست</button>
      </div>
      ${studyContent}
    </div>
  `;
}

function bindFlashcardEvents() {
  const fc = document.querySelector('.flashcard');
  if (fc) {
    fc.addEventListener('click', (e) => {
      if (e.target.closest('[data-fc-tools]')) return;   // V6.4.4: آیکون‌های داخل کارت کارت را نمی‌چرخانند
      if (e.target.closest('.tooltip-target, .plain-word')) return;   // V6.4.7 (بند ۹): کلیک روی کلمات جمله‌ی انگلیسی فقط معنی را نشان می‌دهد؛ کارت نمی‌چرخد
      flipCurrentCard();
    });
    fc.querySelectorAll('[data-fc-pill]').forEach(b => b.addEventListener('click', (e) => { e.stopPropagation(); onFcPillClick(b); }));
    fc.addEventListener('keydown', (e) => {
      if (e.target.closest('[data-fc-tools]')) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        flipCurrentCard();
      }
    });
    let touchStartX = 0, touchStartY = 0;
    fc.addEventListener('touchstart', (e) => {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }, { passive: true });
    fc.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) < 50 || Math.abs(dy) > Math.abs(dx)) return;
      if (dx > 0) prevCard();
      else if (appState.cardFlipped) nextCard();
    });
  }

  const actionsBox = document.querySelector('.flashcard-actions');
  if (actionsBox) {
    actionsBox.addEventListener('click', async (e) => {
      if (e.target.closest('[data-flashcard-prev]')) { prevCard(); return; }
      if (e.target.closest('[data-flashcard-next]')) { nextCard(); return; }
      if (e.target.closest('[data-flashcard-hard]')) { toggleHardForCurrentCard(); return; }
      const gradeBtn = e.target.closest('[data-grade]');
      if (gradeBtn) {
        const grade = parseInt(gradeBtn.dataset.grade, 10);
        await applyGradeAndAdvance(grade);
      }
    });
  }
}

// ============ v5: flip toggle ============
async function flipCurrentCard() {
  appState.cardFlipped = !appState.cardFlipped;
  const el = document.querySelector('.flashcard');
  if (el) { el.classList.toggle('flipped', appState.cardFlipped); el.setAttribute('aria-pressed', String(appState.cardFlipped)); el.dataset.flipped = String(appState.cardFlipped); }
  await updateFlashcardActions();

  if (appState.cardFlipped) {
    const term = currentStudyTerm();
    if (term) {
      (async () => {
        const r = await recordTermStudy(term, 'reveal');
        await refreshSessionBar();
        if (r?.newlyCompleted) {
          toast('این جلسه مطالعه‌شده ثبت شد ✔', 'success');
        }
      })();
    }
  }
}

async function updateFlashcardActions() {
  const actions = document.querySelector('.flashcard-actions');
  if (!actions) return;
  const q = currentStudyQueue();
  const idx = appState.currentCardIndex;
  const term = q[idx];
  if (!term) return;
  const state = await getState(appState.currentSub, term.en);
  actions.innerHTML = renderFlashcardActions(term, idx, q.length, state);
}

async function nextCard() {
  const q = currentStudyQueue();
  try { await markCardStudied(q[appState.currentCardIndex]); } catch (e) { console.warn('markCardStudied', e); }   // پیش از رندر تا حلقه/CTA همان لحظه درست باشند
  if (appState.currentCardIndex < q.length - 1) {
    appState.currentCardIndex++;
    appState.cardFlipped = false;
    render({ keepScroll: true });
    return;
  }
  appState.studySessionEnded = true;
  render({ keepScroll: true });
}

function prevCard() {
  if (appState.currentCardIndex > 0) {
    appState.currentCardIndex--;
    appState.cardFlipped = false;
    render({ keepScroll: true });
  }
}

async function toggleHardForCurrentCard() {
  const term = currentStudyTerm();
  if (!term) return;
  const s = await getState(appState.currentSub, term.en);
  const nowHard = !s.isHard;
  await updateState(appState.currentSub, term.en, { isHard: nowHard });
  toast(nowHard ? 'سخت علامت زده شد' : 'از سخت‌ها حذف شد', 'success');
  // V6.4.7: به‌جای رندر دوباره‌ی کل صفحه (که کشو را می‌بست و صفحه را می‌پراند) فقط خود دکمه‌ی «سخت» به‌روز می‌شود؛
  // کشو (open) و موقعیت اسکرول دست‌نخورده می‌مانند. خارج از حالت فلش‌کارت همان رندر قبلی.
  if (!syncHardPill(nowHard)) render({ keepScroll: true });
}
function syncHardPill(isHard) {
  const pills = document.querySelectorAll('.fc-pill.fc-hard'); if (!pills.length) return false;   // دکمه روی هر دو روی کارت هست
  pills.forEach(b => {
    b.classList.toggle('on', isHard);
    b.setAttribute('aria-label', isHard ? 'حذف علامت سخت' : 'علامت‌گذاری به‌عنوان سخت');
    const svg = b.querySelector('svg'); if (svg) svg.outerHTML = ic(isHard ? 'flagOff' : 'flag', 30);
    const lab = b.querySelector('.fc-pill-label'); if (lab) lab.textContent = isHard ? 'حذف سخت' : 'سخت';
  });
  return true;
}

async function applyGradeAndAdvance(grade) {
  const term = currentStudyTerm();
  if (!term || !appState.currentSub) return;
  const current = await getMastery(appState.currentSub, term.en);
  const updated = applyReview(current, grade);
  await putMastery(appState.currentSub, term.en, updated);
  await logActivity('term_graded', { subId: appState.currentSub, termEn: term.en, grade });
  await refreshSessionBar();
  await nextCard();
}

async function startReviewQueue() {
  if (!appState.currentSub) return;
  const due = await getDueTerms(appState.currentSub);
  if (!due.length) { toast('فعلاً مروری موعد نرسیده', 'info'); return; }
  appState.randomQueue = due;
  appState.randomQueueSubId = appState.currentSub;
  appState.sessionNum = 'random';
  appState.currentCardIndex = 0;
  appState.cardFlipped = false;
  appState.studySessionEnded = false;
  appState.studyReviewStarted = false;
  appState.sessionReviewedTerms = new Set();
  appState.sessionViewedLogged = false;
  appState.studyMode = 'flashcard';
  navigate('study', { subId: appState.currentSub, sessionNum: 'random' });
}

  return { setStudyMode, fcToolsHtml, closeFcPills, termHeadInner, showTermInList, openPendingTerm, renderStudy, bindFlashcardEvents, startReviewQueue, flipCurrentCard, nextCard, prevCard, toggleHardForCurrentCard };
}
