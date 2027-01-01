// ============================================================
// features/search.js — صفحه‌ی «جستجو» (فیلتر اصطلاح‌ها + نتیجه‌ی چکیده‌ها) و جستجوی تأخیری؛ استخراج‌شده از app.js در V6.5.4.30 (فاز ۳، جابه‌جایی خالص)
// ============================================================
// فهرست بخش‌ها (به ترتیب در بدنه):
//   ۱) renderSearch: قالب صفحه (فیلدهای #fText و #fType/#fHard/#fProblem/#fGate/#fSession + بخش گیت پیشرفته + #searchResults)
//   ۲) populateGateRounds: پر کردن فهرست «کدام دور؟» از db.sessions (فقط داخلی؛ از runSearch)
//   ۳) runSearch: اعمال فیلترها روی اصطلاح‌ها و رندر نتیجه (+ بخش «چکیده‌ها» با searchFacts)
//   ۴) searchDebounceTimer + bindSearchInputs: بستن input (تأخیر ۲۵۰ms) و change فیلترها به runSearch (قبلاً بخش SEARCH DEBOUNCE)
//
// نکته‌ی جابه‌جایی: بدنه (۱۴۲ خط از `async function renderSearch` تا پایان `runSearch`، یک خط خالی، و ۱۴ خط `let searchDebounceTimer`
// تا پایان `bindSearchInputs`) عیناً همان متن دو بلوک app.js است؛ عمداً بدون هیچ ویرایش و بدون تورفتگی اضافه نگه داشته شده تا
// متن بایت‌به‌بایت قابل مقایسه بماند. دو بلوک جدا بودند (۲۲۷۰–۲۴۱۳ و ۳۱۷۰–۳۱۸۵ در V6.5.4.29)؛ اینجا پشت‌سرهم آمده‌اند.
// وابستگی‌ها: ۱۶ مورد از app.js با createSearch(ctx) (الگوی features/charts.js)؛ هیچ‌کدام بازتخصیص ندارند
//   ($ $$ esc tk appState factsView ثابت‌اند؛ db واردات ثابت است؛ بقیه اعلان تابع‌اند و hoist می‌شوند).
// خروجی به بیرون: { renderSearch, runSearch, bindSearchInputs }
//   renderSearch ← RENDER DISPATCHER (`case 'search'`)؛ runSearch ← همان case (setTimeout) و listener «clearFilters» در بخش Empty/Error/Loading؛
//   bindSearchInputs ← bindEvents در EVENTS.
// state مشترک: ندارد (searchDebounceTimer فقط داخل همین ماژول است). Listenerها: همه روی عناصری که renderSearch می‌سازد (input/change) و
//   روی دکمه‌های چکیده‌ی نتیجه؛ هیچ listener سطح ماژول/سراسری ندارد.
// ============================================================

import { passedGateCount } from '../core/progress.js';

export function createSearch(ctx) {
  const { $, $$, appState, bindCardActions, currentTerms, db, esc, factsView, getAllStates, getNumSessions, renderCard, renderEmptyState, searchFacts, sessLbl, termSessionNum, tk } = ctx;
async function renderSearch() {
  const numSessions = getNumSessions();
  const sessionOpts = ['<option value="">همه جلسات</option>']
    .concat([...Array(numSessions).keys()].map(n => `<option value="${n}">${sessLbl(n, true)}</option>`))
    .join('');
  return `
    <div class="container">
      <div class="filter-grid">
        <input class="filter-input" id="fText" placeholder="جستجو...">
        <select class="filter-select" id="fType"><option value="">همه انواع</option><option value="transparent">قابل حدس</option><option value="semi">نیمه‌قابل حدس</option><option value="opaque">حفظی</option></select>
        <select class="filter-select" id="fHard"><option value="">همه</option><option value="hard">فقط سخت</option><option value="not-hard">غیر سخت</option></select>
        <select class="filter-select" id="fProblem"><option value="">همه</option><option value="prob">مشکل‌دار</option><option value="not-prob">غیر مشکل‌دار</option></select>
        <select class="filter-select" id="fGate">
          <option value="">همه گیت‌ها</option>
          <option value="0">تثبیت‌نشده</option>
          <option value="1">در گیت (ساده)</option>
          <option value="inGateAdv">در گیت (پیشرفته)</option>
          <option value="3">تثبیت‌شده</option>
        </select>
        <select class="filter-select" id="fSession">${sessionOpts}</select>
      </div>
      <div class="gate-adv-wrap" id="gateAdvWrap">
        <div>
          <label class="gate-adv-label">کدام گیت؟</label>
          <select class="filter-select" id="fGateWhich" style="width:100%">
            <option value="gate1">گیت ۱</option>
            <option value="gate2">گیت ۲</option>
            <option value="gate3">گیت ۳</option>
            <option value="bidirectional">دوطرفه</option>
          </select>
        </div>
        <div>
          <label class="gate-adv-label">کدام دور؟</label>
          <select class="filter-select" id="fGateRound" style="width:100%"><option value="">—</option></select>
        </div>
        <div>
          <label class="gate-adv-label">نمایش</label>
          <select class="filter-select" id="fGateResult" style="width:100%">
            <option value="all">همه سؤالات</option>
            <option value="correct">فقط درست‌ها</option>
            <option value="wrong">فقط غلط‌ها</option>
          </select>
        </div>
      </div>
      <div id="searchResults"></div>
    </div>
  `;
}

async function populateGateRounds() {
  const gate = $('#fGateWhich')?.value;
  if (!gate) return;
  const sessions = await db.sessions.where({ subId: appState.currentSub }).toArray();
  const completed = sessions.filter(s => s.mode === gate && s.endTime)
    .sort((a, b) => {
      const sa = (a.sessionNum === 'all-viewed' || a.sessionNum == null) ? 999 : a.sessionNum;
      const sb = (b.sessionNum === 'all-viewed' || b.sessionNum == null) ? 999 : b.sessionNum;
      return sa - sb || ((a.round || 1) - (b.round || 1));
    });
  const roundSel = $('#fGateRound');
  if (roundSel) roundSel.innerHTML = completed.length
    ? completed.map(s => {
        const sess = (s.sessionNum === 'all-viewed' || s.sessionNum == null) ? 'همه' : sessLbl(s.sessionNum ?? 0);
        return `<option value="${s.id}">${sess} — دور ${s.round || 1} — ${s.correctCount || 0} درست / ${s.wrongCount || 0} غلط</option>`;
      }).join('')
    : '<option value="">دوری ثبت نشده</option>';
}

async function runSearch() {
  const text = ($('#fText')?.value || '').toLowerCase().trim();
  const type = $('#fType')?.value || '';
  const hardF = $('#fHard')?.value || '';
  const probF = $('#fProblem')?.value || '';
  const gateF = $('#fGate')?.value || '';
  const sessionF = $('#fSession')?.value || '';

  const showAdv = gateF === 'inGateAdv';
  $('#gateAdvWrap')?.classList.toggle('show', showAdv);
  if (showAdv) await populateGateRounds();

  let allowedTermSet = null;
  if (showAdv) {
    const sid = parseInt($('#fGateRound')?.value || '', 10);
    const resultFilter = $('#fGateResult')?.value || 'all';
    if (sid) {
      const answers = await db.answers.where({ sessionId: sid }).toArray();
      const set = new Set();
      for (const a of answers) {
        if (resultFilter === 'correct' && !a.correct) continue;
        if (resultFilter === 'wrong' && a.correct) continue;
        set.add(a.termEn);
      }
      allowedTermSet = set;
    } else {
      allowedTermSet = new Set();
    }
  }

  const states = await getAllStates();
  const map = {}; states.forEach(s => map[s.key] = s);
  const allTerms = currentTerms();
  const sessionIdxFrom = sessionF === '' ? -1 : parseInt(sessionF, 10);

  const list = allTerms.filter((t, idx) => {
    if (text && !t.en.toLowerCase().includes(text) && !t.fa.includes(text) && !String(t.id || '').toLowerCase().includes(text)) return false;
    if (type && t.type !== type) return false;
    const s = map[tk(appState.currentSub, t.en)] || {};
    if (hardF === 'hard' && !s.isHard) return false;
    if (hardF === 'not-hard' && s.isHard) return false;
    if (probF === 'prob' && !s.isProblem) return false;
    if (probF === 'not-prob' && s.isProblem) return false;
    if (sessionIdxFrom >= 0) {
      if (termSessionNum(appState.currentSub, t.id) !== sessionIdxFrom) return false;
    }
    const g = passedGateCount(s);
    if (gateF === '0' && g !== 0) return false;
    if (gateF === '1' && (g < 1 || g >= 3)) return false;
    if (gateF === '3' && g < 3) return false;
    if (showAdv && allowedTermSet && !allowedTermSet.has(t.en)) return false;
    return true;
  });

  const box = $('#searchResults');
  if (!box) return;
  if (!list.length) {
    box.innerHTML = renderEmptyState({
      icon: 'search',
      title: 'نتیجه‌ای یافت نشد',
      description: 'فیلترها رو پاک کن یا عبارت دیگری امتحان کن.',
      action: { label: 'پاک کردن فیلترها', id: 'clearFilters' }
    });
  } else {
    box.innerHTML = `<div style="margin-bottom:var(--s-3);color:var(--text-3);font-size:var(--fs-xs)">${list.length} نتیجه</div><div class="cards-grid">${list.map(t => renderCard(t, map[tk(appState.currentSub, t.en)])).join('')}</div>`;
  }
  if (text && appState.facts?.facts?.length && !type && !hardF && !probF && !gateF && sessionF === '') {
    const fr = searchFacts(text, 30);
    if (fr.length) box.insertAdjacentHTML('beforeend', `<h3 class="palette-section-title" style="margin-top:var(--s-5)">چکیده‌ها (${fr.length})</h3>
      <ul class="fact-rows">${fr.map(f => `<li><button class="fact-row" data-open-fact="${esc(f.id)}"><span class="fact-row-q">${esc(f.q)}</span><span class="fact-id">${esc(f.id)}</span></button></li>`).join('')}</ul>`);
    $$('[data-open-fact]', box).forEach(b => b.addEventListener('click', () => factsView.openSheet('fact', b.dataset.openFact)));
  }
  bindCardActions();
}

let searchDebounceTimer = null;
function bindSearchInputs() {
  const textInput = $('#fText');
  if (textInput) {
    textInput.addEventListener('input', () => {
      clearTimeout(searchDebounceTimer);
      searchDebounceTimer = setTimeout(runSearch, 250);
    });
  }
  ['#fType', '#fHard', '#fProblem', '#fGate', '#fSession', '#fGateWhich', '#fGateRound', '#fGateResult'].forEach(sel => {
    const el = $(sel);
    if (el) el.addEventListener('change', runSearch);
  });
}
  return { renderSearch, runSearch, bindSearchInputs };
}
