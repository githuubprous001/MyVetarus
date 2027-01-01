// ============================================================
// features/quiz.js — صفحه‌ی آزمون: دیالوگ شروع (سه Dropdown زنجیره‌ای درس ← مبحث ← جلسه)، وضعیت جلسه و حالت‌های اجرا، رندر سؤال و خلاصه‌ی آزمون؛ استخراج‌شده از app.js در V6.5.4.44 (فاز ۳، گام ۴)
// ============================================================
// فهرست بخش‌ها: ۱) import مستقیم · ۲) وابستگی‌ها (`ctx`) · ۳) بدنه‌ی منتقل‌شده (renderQuiz، ثابت‌ها و کمک‌های Dropdown، دیالوگ شروع، انتخاب درس/مبحث/جلسه + ثبت سه onDropdownChange، وضعیت جلسه، گزینه‌های دور، رندر سؤال، خلاصه) · ۴) خروجی
// بدنه (396 خط، 22,428 بایت) عیناً همان متن دو بخش app.js (V6.5.4.43) است: «QUIZ» (خط‌های ۱۲۷۲–۱۲۷۷؛ renderQuiz) و «صفحه‌ی شروع آزمون» (۱۲۸۰–۱۶۶۸)؛
// عمداً بدون ویرایش و بدون تورفتگی اضافه نگه داشته شده تا بایت‌به‌بایت قابل مقایسه باشد (بنرهای دو بخش در app.js ماند و خط `createQuiz(...)` جای بدنه‌ی بخش دوم نشست).
// جابه‌جایی خالص است: هیچ کد تازه‌ای افزوده نشده؛ فقط پوشش `createQuiz` و `return`.
// import مستقیم: `db`، `pctFa`، `dropdownHtml`، `onDropdownChange` (همان ارجاع‌های import شده‌ی پیشین app.js).
// وابستگی‌ها از `ctx` (محلیِ app.js): `$`، `appState`، `currentTerms`، `esc`، `fmtTime`، `getNumSessions`، `getSessionProgress`، `ic`، `loadLesson`، `renderEmptyState`، `sessLbl`، `shuffle`، `termsOfSession` (eager؛ همه پیش از خط فراخوانی تعریف شده‌اند)
//   و `quizElapsed` (تابع تنبل λ؛ خروجیِ `createQuizLogic` است که پایین‌تر در app.js ساخته می‌شود، پس eager به TDZ می‌خورد).
// خروجی: { renderQuiz, updateQuizSessionStatus }. مصرف‌کننده‌ها (فقط داخل تابع و هنگام اجرا): Render dispatcher (`renderQuiz`) و Events (`updateQuizSessionStatus`).
// state/listener: بدون `let`؛ حالت مشترک (`appState.quizPick`، `quizSessionValue`، `quizTerms`، `quizStartMode`…) در `appState` می‌ماند. ⚠️ سه ثبت `onDropdownChange` برای سه Dropdown این صفحه هنگام فراخوانی `createQuiz` انجام می‌شود؛
//   آن فراخوانی در app.js دقیقاً جای بدنه‌ی قبلی است تا ترتیب ثبتشان نسبت به بقیه‌ی کدهای سطح‌ماژول عوض نشود.
// ============================================================

import { db } from '../core/db.js';
import { pctFa } from '../core/fa-digits.js';
import { dropdownHtml, onDropdownChange } from '../ui/shared.js';

export function createQuiz(ctx) {
  const { $, appState, currentTerms, esc, fmtTime, getNumSessions, getSessionProgress, ic, loadLesson, quizElapsed, renderEmptyState, sessLbl, shuffle, termsOfSession } = ctx;
async function renderQuiz(mode) {
  const terms = currentTerms();
  if (!terms.length) return `<div class="container">${renderEmptyState({ icon: 'fileText', title: 'محتوایی برای آزمون نیست', description: 'اول یک درس رو باز کن.' })}</div>`;
  if (!appState.session) return renderStartDialog(mode);
  return renderQuizQuestion(appState.session.mode);
}

const QZ_PH = { course: 'درس مورد نظر را انتخاب کنید', topic: 'مبحث مورد نظر را انتخاب کنید', session: 'جلسه مورد نظر را انتخاب کنید' };
const QZ_MODE_LABEL = { gate1: 'گیت ۱', gate2: 'گیت ۲', gate3: 'گیت ۳', bidirectional: 'دوطرفه' };
// درس‌هایی که حداقل یک مبحثِ دارای جلسه‌ی اصطلاح دارند (درس‌های «فقط چکیده» آزمون ندارند)
const quizCourses = () => (appState.models || []).map(m => ({ m, topics: m.topics.filter(t => (t.termSessions || []).length) })).filter(x => x.topics.length);
const quizTopicsOf = courseId => quizCourses().find(x => x.m.courseId === courseId)?.topics || [];
const quizTopicOf = (courseId, topicId) => quizTopicsOf(courseId).find(t => t.id === topicId) || null;
const quizCourseOptions = () => quizCourses().map(({ m }) => ({ value: m.courseId, label: m.course.name }));
const quizTopicOptions = courseId => quizTopicsOf(courseId).map(t => ({ value: t.id, label: t.name }));
// جلسه‌ی مطالعه‌شده قفل باز دارد و جلسه‌ی مطالعه‌نشده قفل بسته و متن کم‌رنگ
async function quizSessionOptions(topic) {
  return Promise.all((topic?.termSessions || []).map(async (s, i) => {
    const open = !!(await getSessionProgress(topic.subId, s.sessionNum)).viewed;
    return { value: String(i), label: `جلسه ${i + 1}`, cls: open ? 'qz-open' : 'qz-locked', icon: `<span class="qz-lock" role="img" aria-label="${open ? 'باز' : 'قفل'}">${ic(open ? 'unlock' : 'lock', 18)}</span>` };
  }));
}
const NO_ROUND = 'هیچ دوری ثبت نشده';
const roundLabel = s => `دور ${s.round || 1} — ${s.correctCount || 0} درست / ${s.wrongCount || 0} غلط`;
function quizFieldHtml(kind, icon, id, options, value, fresh) {
  return `<div class="qz-field${fresh ? ' is-new' : ''}" data-qz-field="${kind}"><span class="qz-ico" aria-hidden="true">${ic(icon, 20)}</span>${dropdownHtml({ id, value: value ?? '', label: QZ_PH[kind], placeholder: QZ_PH[kind], options })}</div>`;
}

async function renderStartDialog(mode) {
  // انتخاب قبلی فقط وقتی می‌ماند که همین نوع آزمون باشد و درس بارگذاری‌شده با مبحث انتخاب‌شده بخواند
  let pick = appState.quizPick;
  if (pick && (pick.view !== mode || (pick.topicId && quizTopicOf(pick.courseId, pick.topicId)?.subId !== appState.currentSub))) pick = null;
  if (pick && !quizCourses().some(x => x.m.courseId === pick.courseId)) pick = null;
  const from = appState.quizOrigin;
  if (!pick && from?.view === mode) {
    for (const { m, topics } of quizCourses()) {
      for (const t of topics.filter(x => x.subId === from.subId)) {
        const local = t.termSessions.findIndex(x => x.sessionNum === from.sessionNum);
        if (local >= 0) { pick = { view: mode, courseId: m.courseId, topicId: t.id, local }; appState.quizSessionValue = from.sessionNum; }
      }
    }
  }
  appState.quizPick = pick || { view: mode, courseId: null, topicId: null, local: null };
  pick = appState.quizPick;
  const topic = pick.topicId ? quizTopicOf(pick.courseId, pick.topicId) : null;
  const stage = topic ? 3 : (pick.courseId ? 2 : 1);   // ۱: فقط درس · ۲: مبحث هم آمده · ۳: جلسه هم آمده
  const f2 = pick.courseId ? quizFieldHtml('topic', 'layers', 'qzTopic', quizTopicOptions(pick.courseId), topic?.id, false) : '';
  const f3 = topic ? quizFieldHtml('session', 'list', 'qzSession', await quizSessionOptions(topic), pick.local !== null ? String(pick.local) : '', false) : '';
  const restOpen = pick.local !== null && !!topic;

  return `
    <div class="container">
      <div class="quiz-view qz-view" id="qzRoot" data-qz-stage="${stage}">
        <div class="qz-bg" aria-hidden="true"><i></i><i></i><i></i></div>
        <div class="modal-title qz-title" id="qzTitle">${QZ_MODE_LABEL[mode]}</div>

        <div class="qz-fields">
          ${quizFieldHtml('course', 'bookOpen', 'qzCourse', quizCourseOptions(), pick.courseId, false)}
          <div class="qz-slot" id="qzSlotTopic">${f2}</div>
          <div class="qz-slot" id="qzSlotSession">${f3}</div>
        </div>

        <div class="qz-rest${restOpen ? ' is-open' : ''}" id="qzRest"${restOpen ? '' : ' hidden'}>
          <div id="quizSessionStatusBox"></div>

          <div id="quizStartOptions" style="display:none">
            <label class="modal-label qz-modes-label">حالت اجرا</label>

            <div class="option-row selected" data-opt="all">
              <div class="option-radio"></div>
              <div style="flex:1">
                <div class="option-label">همه اصطلاحات</div>
                <div class="option-desc" id="allTermsDesc">تمام اصطلاحات انتخاب‌شده پرسیده می‌شود</div>
              </div>
            </div>

            <div class="option-row" data-opt="wrong">
              <div class="option-radio"></div>
              <div style="flex:1">
                <div class="option-label">مرور اشتباهات</div>
                <div class="option-desc">فقط سؤالاتی که در یک دور مشخص غلط زدی</div>
              </div>
              <div class="option-detail">
                <div id="wrongRoundBox"></div>
              </div>
            </div>

            <div class="option-row" data-opt="custom">
              <div class="option-radio"></div>
              <div style="flex:1">
                <div class="option-label">حالت سفارشی</div>
                <div class="option-desc">انتخاب دور + افزودن درصدی از سؤالات درست همان دور</div>
              </div>
              <div class="option-detail">
                <div id="customRoundBox"></div>
                <div class="slider-wrap">
                  <div class="slider-label"><span>سؤالات درست اضافه‌شده</span><span id="customCorrectPct">${pctFa('۳۰')}</span></div>
                  <input type="range" class="slider" id="customCorrectSlider" min="0" max="100" value="30">
                </div>
              </div>
            </div>
          </div>

          <div class="quiz-actions qz-actions">
            <button class="btn primary lg" id="startQuiz" disabled>${ic('rocket', 18)} شروع آزمون</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

// نمایش/پنهان‌کردن مرحله‌ها با انیمیشن (بدون رندر دوباره‌ی صفحه تا جای اسکرول و بازبودن Dropdownها نپرد)
function qzSetSlot(slotId, html) {
  const slot = $('#' + slotId); if (!slot) return;
  if (!html) { slot.innerHTML = ''; return; }
  slot.innerHTML = html;
  const fld = slot.querySelector('.qz-field'); if (fld) fld.classList.add('is-new');
}
function qzSetStage(n) { const r = $('#qzRoot'); if (r) r.dataset.qzStage = String(n); }
function qzHideRest() {
  const rest = $('#qzRest'); if (!rest) return;
  rest.classList.remove('is-open'); rest.hidden = true;
  const sb = $('#startQuiz'); if (sb) sb.disabled = true;
  const box = $('#quizSessionStatusBox'); if (box) box.innerHTML = '';
  const ob = $('#quizStartOptions'); if (ob) ob.style.display = 'none';
}
function qzSetDdLabel(id, text) {
  const d = document.querySelector(`[data-vdd="${id}"]`); if (!d) return;
  d.querySelector('[data-vdd-btn]')?.classList.remove('is-ph');
  const l = d.querySelector('.vdd-label'); if (l) l.textContent = text;
  d.closest('.qz-field')?.classList.add('is-picked');
}

async function quizPickCourse(courseId) {
  if (!quizCourses().some(x => x.m.courseId === courseId)) return;
  const old = appState.quizPick || {};
  if (old.courseId === courseId && old.topicId) { qzSetDdLabel('qzCourse', quizCourseOptions().find(o => o.value === courseId)?.label || ''); return; }
  appState.quizPick = { view: appState.view, courseId, topicId: null, local: null };
  qzSetDdLabel('qzCourse', quizCourseOptions().find(o => o.value === courseId)?.label || '');
  document.querySelectorAll('[data-vdd="qzCourse"] .vdd-opt').forEach(o => o.setAttribute('aria-selected', String(o.dataset.value === courseId)));
  qzHideRest(); qzSetSlot('qzSlotSession', '');
  qzSetSlot('qzSlotTopic', quizFieldHtml('topic', 'layers', 'qzTopic', quizTopicOptions(courseId), '', true));
  qzSetStage(2);
}
async function quizPickTopic(topicId) {
  const pick = appState.quizPick; if (!pick?.courseId) return;
  const topic = quizTopicOf(pick.courseId, topicId); if (!topic) return;
  try { await loadLesson(topic.subId); } catch { return; }       // درسِ این مبحث (زیردرس) بارگذاری می‌شود؛ اصطلاحات و جلسه‌ها از آن می‌آید
  const sub = $('.drawer-sub'); if (sub && appState.lesson?.name) sub.textContent = appState.lesson.name;
  appState.quizPick = { view: appState.view, courseId: pick.courseId, topicId, local: null };
  qzSetDdLabel('qzTopic', topic.name);
  document.querySelectorAll('[data-vdd="qzTopic"] .vdd-opt').forEach(o => o.setAttribute('aria-selected', String(o.dataset.value === topicId)));
  qzHideRest();
  qzSetSlot('qzSlotSession', quizFieldHtml('session', 'list', 'qzSession', await quizSessionOptions(topic), '', true));
  qzSetStage(3);
}
async function quizPickSession(value) {
  const pick = appState.quizPick; if (!pick?.topicId) return;
  const topic = quizTopicOf(pick.courseId, pick.topicId); const i = parseInt(value, 10);
  const sess = topic?.termSessions?.[i]; if (!sess) return;
  appState.quizPick = { ...pick, local: i };
  appState.quizSessionValue = sess.sessionNum;
  qzSetDdLabel('qzSession', `جلسه ${i + 1}`);
  document.querySelectorAll('[data-vdd="qzSession"] .vdd-opt').forEach(o => o.setAttribute('aria-selected', String(o.dataset.value === String(i))));
  const rest = $('#qzRest'); if (rest) { rest.hidden = false; requestAnimationFrame(() => rest.classList.add('is-open')); }
  await updateQuizSessionStatus();
}
onDropdownChange('qzCourse', v => quizPickCourse(v));
onDropdownChange('qzTopic', v => quizPickTopic(v));
onDropdownChange('qzSession', v => quizPickSession(v));
onDropdownChange('wrongRoundSelect', v => pickRound('wrongRoundSelect', 'quizWrongRoundId', v));
onDropdownChange('customRoundSelect', v => pickRound('customRoundSelect', 'quizCustomRoundId', v));
function pickRound(id, key, v) {
  appState[key] = v ? parseInt(v, 10) : null;
  const d = document.querySelector(`[data-vdd="${id}"]`); if (!d) return;
  d.querySelectorAll('.vdd-opt').forEach(o => {
    o.setAttribute('aria-selected', String(o.dataset.value === v));
    if (o.dataset.value === v) d.querySelector('.vdd-label').textContent = o.textContent;
  });
}

async function updateQuizSessionStatus() {
  const box = $('#quizSessionStatusBox');
  const startBtn = $('#startQuiz');
  const optionsBox = $('#quizStartOptions');
  const pick = appState.quizPick;
  if (!box || !startBtn || !pick || pick.local === null) return;
  const topic = quizTopicOf(pick.courseId, pick.topicId);
  const sessObj = topic?.termSessions?.[pick.local];
  if (!sessObj) return;
  const n = sessObj.sessionNum;
  appState.quizSessionValue = n;

  const sp = await getSessionProgress(appState.currentSub, n);
  const singleTerms = termsOfSession(n);
  appState.quizTerms = singleTerms;
  if (!singleTerms.length) {
    box.innerHTML = `<div class="session-locked"><div class="session-locked-icon">${ic('info', 26)}</div><div class="session-locked-title">این جلسه خالیه</div><div class="session-locked-text">برای این جلسه هنوز اصطلاحی ثبت نشده.</div></div>`;
    startBtn.disabled = true;
    if (optionsBox) optionsBox.style.display = 'none';
    return;
  }
  if (!sp.viewed) {
    box.innerHTML = `<div class="session-locked"><div class="qz-lock-big" aria-hidden="true">${ic('lock', 52)}</div><div class="session-locked-title">اول فلش کارت این جلسه رو کامل ببین</div><div class="session-locked-text">برای فعال شدن آزمون این جلسه، ابتدا باید کل آن را مطالعه کنید.</div></div>`;
    startBtn.disabled = true;
    if (optionsBox) optionsBox.style.display = 'none';
    return;
  }
  box.innerHTML = '';
  startBtn.disabled = false;
  if (optionsBox) optionsBox.style.display = 'block';
  appState.sessionNum = n;
  const hasRounds = await populateRoundSelectors(n);
  setCustomDisabled(optionsBox, !hasRounds);
  const desc = $('#allTermsDesc');
  if (desc) desc.textContent = `تمام ${singleTerms.length} اصطلاح این جلسه`;
}

function setCustomDisabled(optionsBox, disabled) {
  if (!optionsBox) return;
  const customRow = optionsBox.querySelector('[data-opt="custom"]');
  if (!customRow) return;
  customRow.classList.toggle('disabled', disabled);
  if (disabled && appState.quizStartMode === 'custom') {
    appState.quizStartMode = 'all';
    optionsBox.querySelectorAll('.option-row').forEach(x => x.classList.toggle('selected', x.dataset.opt === 'all'));
  }
}

async function populateRoundSelectors(sessionNum) {
  const mode = appState.view;
  const all = await db.sessions.where({ subId: appState.currentSub }).toArray();
  let rounds;
  if (sessionNum === 'all-viewed') {
    const numSessions = getNumSessions();
    rounds = all.filter(s => {
      if (s.mode !== mode || !s.endTime) return false;
      if (s.sessionNum === 'all-viewed') return true;
      return typeof s.sessionNum === 'number' && s.sessionNum >= 0 && s.sessionNum < numSessions;
    });
  } else {
    rounds = all.filter(s => s.mode === mode && s.sessionNum === sessionNum && s.endTime);
  }
  rounds.sort((a, b) => {
    const sa = (a.sessionNum === 'all-viewed' || a.sessionNum == null) ? 999 : a.sessionNum;
    const sb = (b.sessionNum === 'all-viewed' || b.sessionNum == null) ? 999 : b.sessionNum;
    return sa - sb || (a.round || 1) - (b.round || 1);
  });

  const opts = rounds.length ? rounds.map(s => ({ value: s.id, label: roundLabel(s) })) : [{ value: '', label: NO_ROUND }];
  for (const [box, id] of [['#wrongRoundBox', 'wrongRoundSelect'], ['#customRoundBox', 'customRoundSelect']]) {
    const el = $(box); if (el) el.innerHTML = dropdownHtml({ id, value: opts[0].value, label: 'انتخاب دور', options: opts });
  }
  if (rounds.length) {
    appState.quizWrongRoundId = rounds[0].id;
    appState.quizCustomRoundId = rounds[0].id;
  } else {
    appState.quizWrongRoundId = null;
    appState.quizCustomRoundId = null;
  }
  return rounds.length > 0;
}

// راهنمای گیت ۲: هر کلمه یک ردیف؛ کلمه‌ی ۴ حرفی و بلندتر دو حرف اولش پیداست، کوتاه‌تر بدون راهنما
function hintRows(en) {
  return String(en).trim().split(/\s+/).map(word => {
    let shown = (word.match(/\p{L}/gu) || []).length >= 4 ? 2 : 0;
    const chars = [...word].map(c => (/[\p{L}\p{N}]/u.test(c) ? (shown-- > 0 ? c : '_') : c));
    return `<span class="qz-hint-row">${esc(chars.join(' '))}</span>`;
  }).join('');
}

async function renderQuizQuestion(mode) {
  const session = appState.session;
  if (!session) return renderStartDialog(mode);
  if (session.currentIndex >= appState.sessionQueue.length) return renderSummary();
  const allTerms = currentTerms();
  const termMap = {}; allTerms.forEach(t => termMap[t.en] = t);
  const t = termMap[appState.sessionQueue[session.currentIndex]];
  if (!t) { session.currentIndex++; return renderQuizQuestion(mode); }
  if (!appState.currentQuestion || appState.currentQuestion.en !== t.en) {
    appState.currentQuestion = t;
    appState.questionStartTime = Date.now();
    if (mode === 'gate1') {
      // گزینه‌های هر سؤال نگه داشته می‌شوند تا با «قبلی» همان چیدمان برگردد
      session.optionSets ||= {};
      appState.currentOptions = session.optionSets[session.currentIndex] ||= shuffle([t, ...shuffle(allTerms.filter(x => x.en !== t.en)).slice(0, 3)]);
    } else {
      appState.currentOptions = null;
    }
  }
  const number = session.currentIndex + 1;
  const progress = Math.round((number / session.totalQuestions) * 100);
  const elapsed = quizElapsed(session);
  const roundNum = session.round || 1;
  const sessionLabel = (session.sessionNum === 'all-viewed') ? 'همه جلسات' : sessLbl(session.sessionNum ?? 0, true);

  const comboHtml = appState.comboCount >= 3
    ? `<div class="combo-badge">🔥 ${appState.comboCount} درست پیاپی</div>`
    : '';

  // «قبلی» (راست) و «بعدی» (چپ، همیشه فعال)؛ زیر آن‌ها «پایان» و «خروج». در پاسخ تایپی «بررسی پاسخ» زیر کادر جواب است
  const quizNav = `
      <div class="quiz-nav" id="quizNav" role="group" aria-label="جابه‌جایی بین سؤال‌ها">
        <button type="button" class="btn quiz-prev" id="quizPrev"${session.currentIndex ? '' : ' disabled'}>${ic('chevronRight', 19)} قبلی</button>
        <button type="button" class="btn primary quiz-next" id="quizNext">${esc(number >= appState.sessionQueue.length ? 'پایان و مرور' : 'بعدی')} ${ic('chevronLeft', 19)}</button>
      </div>
      <div class="qz-end">
        <button type="button" class="btn qz-finish" id="endQuiz">${ic('flag', 17)} پایان آزمون</button>
        <button type="button" class="btn qz-leave" id="exitQuiz">${ic('x', 17)} خروج</button>
      </div>`;
  const answerSlot = `
      <div class="qz-answer"><button type="button" class="btn quiz-check" id="quizCheck" data-state="idle" aria-live="polite"><span class="qc-ico" aria-hidden="true"></span><span class="qc-txt">بررسی پاسخ</span></button></div>`;
  let body = '';
  let prompt = 'کدام گزینه، معادل انگلیسی صحیح است؟';   // پرسش کوتاه بالای سؤال (هم‌رنگ برچسب قبلی «گام …»)
  if (mode === 'gate1') {
    const options = appState.currentOptions || [];
    body = `
      <div class="quiz-question">${esc(t.fa)}</div>
      <div class="quiz-options">${options.map(o => `<button class="quiz-option en" data-answer="${esc(o.en)}">${esc(o.en)}</button>`).join('')}</div>
      ${quizNav}`;
  } else if (mode === 'gate2') {
    prompt = 'معادل انگلیسی را با کمک حروف راهنما بنویس.';
    body = `<div class="quiz-question">${esc(t.fa)}</div><div class="hint-text" dir="ltr">${hintRows(t.en)}</div>
      <input class="quiz-input en" id="quizInput" dir="ltr" placeholder="معادل انگلیسی..." autocomplete="off">
      ${answerSlot}
      ${quizNav}`;
  } else if (mode === 'gate3') {
    prompt = 'معادل انگلیسی را از حفظ بنویس.';
    body = `<div class="quiz-question">${esc(t.fa)}</div>
      <input class="quiz-input en" id="quizInput" dir="ltr" placeholder="..." autocomplete="off">
      ${answerSlot}
      ${quizNav}`;
  } else {
    const dir = (session.currentIndex % 2 === 0) ? 'en2fa' : 'fa2en';
    const q = dir === 'en2fa' ? t.en : t.fa;
    prompt = dir === 'en2fa' ? 'معنی فارسی را بنویس.' : 'معادل انگلیسی را بنویس.';
    body = `<div class="quiz-question ${dir === 'en2fa' ? 'en' : ''}">${esc(q)}</div>
      <input class="quiz-input ${dir === 'en2fa' ? '' : 'en'}" id="quizInput"${dir === 'en2fa' ? '' : ' dir="ltr"'} placeholder="..." autocomplete="off" data-dir="${dir}">
      ${answerSlot}
      ${quizNav}`;
  }

  return `
    <div class="container">
      <div class="quiz-view">
        <div class="quiz-top">
          <div class="quiz-top-left"><span class="round-info">${sessionLabel} — دور ${roundNum} — سؤال ${number} از ${session.totalQuestions}</span></div>
          <span class="timer-badge${appState.quizPausedAt ? ' paused' : ''}" id="timer">${fmtTime(elapsed)}</span>
        </div>
        <div class="quiz-progress">
          <div class="quiz-progress-bar"><div class="quiz-progress-fill" style="width:${progress}%"></div></div>
          <div class="quiz-progress-text">${number}/${session.totalQuestions}</div>
        </div>
        <div class="quiz-step">${prompt}</div>
        ${comboHtml}
        ${body}
      </div>
    </div>
  `;
}

async function renderSummary() {
  const session = appState.session;
  if (!session) return '';
  const answers = await db.answers.where({ sessionId: session.id }).toArray();
  answers.sort((a, b) => a.questionNumber - b.questionNumber);   // با رد کردن و برگشت، ترتیب ثبت با ترتیب سؤال فرق دارد
  const total = session.totalQuestions || answers.length;
  const correct = answers.filter(a => a.correct).length;
  const wrong = answers.length - correct;
  const skipped = total - answers.length;
  const pct = total ? Math.round((correct / total) * 100) : 0;
  const avg = answers.length ? Math.round(answers.reduce((a, b) => a + b.timeSpentMs, 0) / answers.length) : 0;
  const sessionLabel = (session.sessionNum === 'all-viewed') ? 'همه جلسات' : sessLbl(session.sessionNum ?? 0, true);

  const terms = currentTerms();
  const termMap = {}; terms.forEach(t => termMap[t.en] = t);

  const reviewItems = answers.map((a, i) => {
    const t = termMap[a.termEn];
    return {
      num: a.questionNumber || i + 1,
      en: a.termEn,
      fa: t?.fa || '',
      correct: !!a.correct,
      userAnswer: a.userAnswer,
      expected: a.expectedAnswer || a.termEn,
      skipped: a.userAnswer === '__SKIP__'
    };
  });

  return `
    <div class="container">
      <div class="quiz-view">
        <div class="round-info">${sessionLabel} — دور ${session.round || 1}</div>
        <div class="quiz-question">🎉 آزمون کامل شد!</div>
        <div class="summary-grid">
          <div class="summary-item"><div class="summary-item-value">${pctFa(pct)}</div><div class="summary-item-label">درصد درست</div></div>
          <div class="summary-item"><div class="summary-item-value" style="color:var(--success)">${correct}</div><div class="summary-item-label">درست</div></div>
          <div class="summary-item"><div class="summary-item-value" style="color:var(--danger)">${wrong}</div><div class="summary-item-label">غلط</div></div>
          <div class="summary-item"><div class="summary-item-value">${fmtTime(session.durationMs || quizElapsed(session))}</div><div class="summary-item-label">زمان</div></div>
          <div class="summary-item"><div class="summary-item-value">${avg}ms</div><div class="summary-item-label">میانگین</div></div>
          <div class="summary-item"><div class="summary-item-value">${total}</div><div class="summary-item-label">کل</div></div>
        </div>

        ${skipped ? `<div style="font-size:var(--fs-xs);color:var(--text-3);margin-bottom:var(--s-3);text-align:center">${skipped} سؤال بی‌پاسخ</div>` : ''}

        <div class="quiz-review">
          <div class="quiz-review-title">${ic('fileText', 16)} بازبینی سؤالات</div>
          ${reviewItems.map(r => `
            <div class="review-item ${r.correct ? 'correct' : 'wrong'}">
              <div class="review-num">${r.num}</div>
              <div class="review-body">
                <div class="review-term en">${esc(r.en)}<span style="color:var(--text-3);margin-right:var(--s-2);font-weight:400">${esc(r.fa)}</span></div>
                <div class="review-answers">
                  <span>پاسخ تو: <b>${r.skipped ? '— رد شد —' : esc(r.userAnswer || '—')}</b></span>
                  ${!r.correct ? `<span style="color:var(--success)">درست: <b>${esc(r.expected)}</b></span>` : ''}
                </div>
              </div>
            </div>
          `).join('')}
        </div>

        <div class="quiz-actions" style="margin-top:var(--s-5)">
          <button class="btn" id="backToStudy">بازگشت به مطالعه</button>
          <button class="btn primary" id="goCharts">دیدن نمودارها</button>
        </div>
      </div>
    </div>
  `;
}

  return { renderQuiz, updateQuizSessionStatus };
}
