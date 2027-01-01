// ============================================================
// features/quiz-logic.js — منطق آزمون: شروع/پایان/خروج/لغو، ثانیه‌شمار، ثبت و نمایش پاسخ، نهایی‌کردن جلسه؛ استخراج‌شده از app.js در V6.5.4.43 (فاز ۳، گام ۳)
// ============================================================
// فهرست بخش‌ها: ۱) import مستقیم · ۲) وابستگی‌ها (`ctx`) · ۳) بدنه‌ی منتقل‌شده (پاک‌کردن جلسه، شروع و ثانیه‌شمار، نهایی‌کردن، پایان/خروج/لغو، دو listener `document`، ثبت پاسخ، رنگ‌آمیزی پاسخ، ساعت آزمون، «بعدی») · ۴) خروجی
// بدنه (358 خط، 16,232 بایت) عیناً همان متن سه بلوک app.js (V6.5.4.42) است: «SESSION HELPERS» (خط‌های ۱۸۶۲–۱۸۷۰)، «QUIZ LOGIC» (۲۲۰۰–۲۳۷۵) و «Answer handling» (۲۳۷۸–۲۵۴۸)؛
// عمداً بدون ویرایش و بدون تورفتگی اضافه نگه داشته شده تا بایت‌به‌بایت قابل مقایسه بماند (بنرهای بخش در app.js ماند و خط `createQuizLogic(...)` جای بدنه‌ی «QUIZ LOGIC» نشست).
// جابه‌جایی خالص است: هیچ کد تازه‌ای افزوده نشده؛ فقط پوشش `createQuizLogic` و `return`.
// import مستقیم: `db`، `navigate`، `evaluateAnswer`، `acceptedFor`، `gradeFromAnswer`، `applyReview`، `pctFa` (همان ارجاع‌های import شده‌ی پیشین app.js).
// وابستگی‌ها از `ctx` (محلیِ app.js): `$`، `$$`، `appState`، `fmtTime`، `getAllViewedTerms`، `getMastery`، `getSessionProgress`، `getState`، `localDateStr`، `logActivity`، `PASS_THRESHOLD`، `putMastery`،
//   `shuffle`، `termsOfSession`، `toast`، `updateSessionProgress`، `updateState` (eager؛ همه پیش از خط فراخوانی تعریف شده‌اند) و `render` (تابع تنبل λ؛ چرخه با Render dispatcher که `paintAnswerUi`، `finalizeSession`، `clearSession` را می‌گیرد).
// خروجی: { clearSession, cancelCurrentQuiz, startQuiz, endCurrentQuiz, exitCurrentQuiz, paintAnswerUi, finalizeSession, quizElapsed }. مصرف‌کننده‌ها (فقط داخل تابع و هنگام اجرا): Events (`bindEvents`)، Render dispatcher (`postRender`، `handleRouteChange`)، صفحه‌ی آزمون (`renderQuizQuestion`، `renderQuizSummary`)
//   و `createCommandPalette` (`cancelCurrentQuiz` از طریق λ).
// state/listener: دو `let` خصوصی (`timerHandle`، `answerInFlight`) و دو ثابت `QUIZ_TICK_SVG`/`QUIZ_CROSS_SVG`؛ هیچ‌کدام بیرون از این ماژول خوانده یا نوشته نمی‌شوند. حالت مشترک (`appState.session`، `answerUi`، `quizPausedAt`…) همچنان در `appState` است.
//   ⚠️ دو listener روی `document` (`click` و `keydown`) هنگام فراخوانی `createQuizLogic` ثبت می‌شوند؛ آن فراخوانی در app.js دقیقاً جای بلوک قبلی (پیش از EXPORT / IMPORT) است تا ترتیب ثبتشان نسبت به listenerهای دیگر عوض نشود.
// ============================================================

import { db } from '../core/db.js';
import { navigate } from '../core/router.js';
import { evaluateAnswer, acceptedFor } from '../core/answer-eval.js';
import { gradeFromAnswer, applyReview } from '../core/srs.js';
import { pctFa } from '../core/fa-digits.js';

export function createQuizLogic(ctx) {
  const { $, $$, appState, fmtTime, getAllViewedTerms, getMastery, getSessionProgress, getState, localDateStr, logActivity, PASS_THRESHOLD, putMastery, render, shuffle, termsOfSession, toast, updateSessionProgress, updateState } = ctx;
function clearSession() {
  appState.session = null;
  appState.answerUi = null;
  appState.quizPausedAt = 0;
  appState.sessionQueue = [];
  appState.currentQuestion = null;
  appState.currentOptions = null;
  appState.comboCount = 0;
}

let timerHandle = null;

async function startQuiz() {
  clearSession();
  const sessionValue = appState.quizSessionValue;
  const isAll = sessionValue === 'all-viewed';
  let termsToUse = [];

  if (isAll) {
    termsToUse = await getAllViewedTerms();
    if (!termsToUse.length) { toast('اول یک جلسه مطالعه کن، بعد آزمون', 'info'); return; }
  } else {
    const n = typeof sessionValue === 'number' ? sessionValue : -1;
    if (n < 0) { toast('اول یک جلسه انتخاب کن', 'error'); return; }
    const sp = await getSessionProgress(appState.currentSub, n);
    if (!sp.viewed) { toast('اول کارت‌های این جلسه رو ببین', 'info'); return; }
    termsToUse = termsOfSession(n);
    if (!termsToUse.length) { toast('این جلسه هنوز محتوایی نداره'); return; }
  }

  const mode = appState.view;
  const selectedMode = appState.quizStartMode || 'all';
  let questions = [];

  if (selectedMode === 'all') {
    questions = [...termsToUse];
  } else if (selectedMode === 'wrong') {
    const sid = appState.quizWrongRoundId;
    if (!sid) { toast('دوری برای مرور اشتباهات انتخاب نشده', 'error'); return; }
    const wrongAnswers = await db.answers.where({ sessionId: sid }).toArray();
    const wrongTerms = new Set(wrongAnswers.filter(a => !a.correct).map(a => a.termEn));
    questions = termsToUse.filter(t => wrongTerms.has(t.en));
    if (!questions.length) { toast('در آن دور، هیچ پاسخ غلطی ثبت نشده', 'info'); return; }
  } else if (selectedMode === 'custom') {
    const sid = appState.quizCustomRoundId;
    if (!sid) { toast('دوری برای حالت سفارشی انتخاب نشده', 'error'); return; }
    const pct = appState.quizCustomPct ?? 30;
    const roundAnswers = await db.answers.where({ sessionId: sid }).toArray();
    const wrongTerms = new Set(roundAnswers.filter(a => !a.correct).map(a => a.termEn));
    const correctTerms = new Set(roundAnswers.filter(a => a.correct).map(a => a.termEn));
    const wrongList = termsToUse.filter(t => wrongTerms.has(t.en));
    const correctList = termsToUse.filter(t => correctTerms.has(t.en));
    const addCount = Math.round(correctList.length * pct / 100);
    questions = [...wrongList, ...shuffle(correctList).slice(0, addCount)];
    if (!questions.length) { toast('سؤالی برای این حالت وجود ندارد', 'info'); return; }
  }

  questions = shuffle(questions);

  const all = await db.sessions.where({ subId: appState.currentSub }).toArray();
  let sameCombo;
  if (isAll) {
    sameCombo = all.filter(s => s.mode === mode && s.sessionNum === 'all-viewed');
  } else {
    sameCombo = all.filter(s => s.mode === mode && s.sessionNum === sessionValue);
  }
  const round = sameCombo.filter(s => !s.draft).length + 1;

  const id = await db.sessions.add({
    subId: appState.currentSub, mode,
    sessionNum: isAll ? 'all-viewed' : sessionValue,
    round,
    startTime: Date.now(), endTime: null, durationMs: 0,
    totalQuestions: questions.length, correctCount: 0, wrongCount: 0,
    currentIndex: 0, questions: questions.map(q => q.en),
    filterMode: selectedMode,
    draft: true,                       // تا «پایان» زده نشود دور ثبت‌شده حساب نمی‌شود (خروج = حذف؛ purgeDraftRounds)
    sourceRoundId: selectedMode === 'wrong' ? appState.quizWrongRoundId : selectedMode === 'custom' ? appState.quizCustomRoundId : null
  });
  holdRound(id);
  appState.session = await db.sessions.get(id);
  appState.sessionQueue = questions.map(q => q.en);
  appState.currentQuestion = null;
  appState.currentOptions = null;
  appState.comboCount = 0;
  render();
  startTimer();
}

function startTimer() {
  stopTimer();
  timerHandle = setInterval(() => {
    const el = $('#timer');
    if (!el || !appState.session || appState.session.endTime) return;
    el.textContent = fmtTime(quizElapsed(appState.session));
  }, 500);
}
function stopTimer() { if (timerHandle) { clearInterval(timerHandle); timerHandle = null; } }

async function finalizeSession(reachedEnd = false) {
  const s = appState.session;
  if (!s || s.endTime) return;
  stopTimer();
  await resumeQuizClock();
  const answers = await db.answers.where({ sessionId: s.id }).toArray();
  const correct = answers.filter(a => a.correct).length;
  const wrong = answers.length - correct;
  const endTime = Date.now();
  const durationMs = Math.max(0, endTime - s.startTime - (s.pausedMs || 0));   // زمان توقف بین پاسخ و «بعدی» حساب نمی‌شود

  const completed = reachedEnd || answers.length >= (s.totalQuestions || appState.sessionQueue.length || Infinity);   // ناقص/لغوشده در تسلط کلی حساب نمی‌شود؛ رسیدن به آخر با سؤال ردشده = کامل
  const scorePct = s.totalQuestions ? Math.round(correct / s.totalQuestions * 1000) / 10 : 0;
  await db.sessions.update(s.id, { endTime, durationMs, correctCount: correct, wrongCount: wrong, completed, scorePct, draft: false });
  s.draft = false;
  s.completed = completed;
  s.endTime = endTime;
  s.durationMs = durationMs;
  s.correctCount = correct;
  s.wrongCount = wrong;

  const sessionNum = s.sessionNum;
  if (typeof sessionNum === 'number' && sessionNum >= 0 && (correct + wrong) > 0) {
    const pct = correct / (s.totalQuestions || correct + wrong);   // سؤال بی‌پاسخ جزو مخرج است
    if (pct >= PASS_THRESHOLD) {
      const field = s.mode === 'gate1' ? 'gate1' : s.mode === 'gate2' ? 'gate2' : s.mode === 'gate3' ? 'gate3' : null;
      if (field) await updateSessionProgress(appState.currentSub, sessionNum, { [field]: true });
    }
  }

  // SRS فقط هنگام ثبت دور (به ترتیب پاسخ‌ها)؛ تا پیش از «پایان» هیچ چیزی از دور در داده‌ی یادگیری نمی‌نشیند
  for (const a of answers) {
    try {
      const grade = gradeFromAnswer(!!a.correct, a.timeSpentMs, { multipleChoice: !!a.multipleChoice });
      const masteryCur = await getMastery(s.subId, a.termEn);
      await putMastery(s.subId, a.termEn, applyReview(masteryCur, grade, a.timestamp));
    } catch (e) { console.error('mastery update failed', e); }
  }

  if ((correct + wrong) > 0) {
    const termMap = {};
    for (const a of answers) {
      if (!termMap[a.termEn]) termMap[a.termEn] = { correct: 0, wrong: 0, dates: new Set(), lastTs: 0 };
      const e = termMap[a.termEn];
      if (a.correct) { e.correct++; e.dates.add(localDateStr(a.timestamp)); }
      else e.wrong++;
      e.lastTs = Math.max(e.lastTs, a.timestamp);
    }
    for (const [termEn, info] of Object.entries(termMap)) {
      const st = await getState(appState.currentSub, termEn);
      const gate = new Set(st.gate || []);
      for (const d of info.dates) gate.add(d);
      const patch = { gate: [...gate], lastReview: Math.max(st.lastReview || 0, info.lastTs), reviewCount: (st.reviewCount || 0) + info.correct + info.wrong };
      const allSubAnswers = await db.answers.where('subId').equals(appState.currentSub).toArray();
      // افزودنی: شماره‌ی گیت‌های قبول‌شده (از همه‌ی پاسخ‌های ثبت‌شده‌ی این اصطلاح) برای برچسب «گیت n/۳»
      const passed = new Set(st.gatesPassed || []);
      for (const x of allSubAnswers) if (x.termEn === termEn && x.correct && /^gate[123]$/.test(x.mode)) passed.add(x.mode);
      if (passed.size) patch.gatesPassed = [...passed].sort();
      const allWrong = allSubAnswers.filter(x => x.termEn === termEn && !x.correct).length;
      if (allWrong >= 2) patch.isProblem = true;
      await updateState(appState.currentSub, termEn, patch);
    }
  }
  await logActivity('session_start', { subId: s.subId, mode: s.mode, sessionNum: s.sessionNum, round: s.round, filterMode: s.filterMode, totalQuestions: s.totalQuestions });
  await logActivity('session_end', { subId: appState.currentSub, mode: s.mode, sessionNum: s.sessionNum, round: s.round, correct, wrong });
}

async function endCurrentQuiz() {
  if (!confirm('آزمون پایان یابد و ذخیره شود؟')) return;
  await finalizeSession();
  if (appState.session) {
    appState.session.currentIndex = appState.sessionQueue.length;
  }
  appState.currentQuestion = null;
  appState.currentOptions = null;
  render();
}

// ---------- دور ثبت‌نشده ----------
let releaseRound = null;   // قفل دور جاری تا پاک‌سازیِ اجرای دیگرِ برنامه (تب دوم) آن را حذف نکند
function holdRound(id) {
  releaseRound?.();
  navigator.locks?.request('vet-quiz-' + id, () => new Promise(res => { releaseRound = res; }));
}
async function dropRound(sid) {
  await db.answers.where({ sessionId: sid }).delete();
  await db.sessions.delete(sid);
}
// برنامه وسط آزمون بسته شده؟ دورهای «پایان»‌نخورده حذف می‌شوند (فقط ردیف‌های دارای draft؛ داده‌ی قدیمی دست نمی‌خورد)
async function purgeDraftRounds() {
  const drafts = (await db.sessions.toArray()).filter(s => s.draft && !s.endTime);
  for (const d of drafts) {
    if (!navigator.locks) { await dropRound(d.id); continue; }
    await navigator.locks.request('vet-quiz-' + d.id, { ifAvailable: true }, async lock => { if (lock) await dropRound(d.id); });
  }
}

async function exitCurrentQuiz() {
  if (!confirm('خروج بدون ذخیره؟')) return;
  const s = appState.session;
  if (!s) return;
  await cancelCurrentQuiz();
  await logActivity('session_exit', { subId: appState.currentSub });
  if (appState.currentSub) {
    navigate('study', { subId: appState.currentSub, sessionNum: 0 });
  } else {
    navigate('home');
  }
}

async function cancelCurrentQuiz() {
  stopTimer();
  const s = appState.session;
  clearSession();
  if (s && !s.endTime) { await dropRound(s.id); releaseRound?.(); releaseRound = null; }
}

document.addEventListener('click', async e => {
  if (appState.session && e.target.closest('#quizNext')) { await advanceQuiz(); return; }
  if (appState.session && e.target.closest('#quizPrev')) { await previousQuestion(); return; }
  const opt = e.target.closest('.quiz-option');
  if (opt && appState.session) {
    const answer = opt.dataset.answer;
    const t = appState.currentQuestion;
    if (!t) return;
    const ok = answer === t.en;
    await handleAnswer(t, ok, t.en, answer);
    return;
  }
  if (e.target.closest('#quizCheck') && appState.session) {
    const t = appState.currentQuestion; if (!t) return;
    const chk = e.target.closest('#quizCheck');
    if (chk.dataset.state !== 'idle') return;                       // قبلاً بررسی شده
    const inp = $('#quizInput'); if (!inp) return;
    const rawVal = inp.value.trim();
    const mode = appState.session.mode;
    // قبولی فقط با برابری دقیق پس از «نرمال‌سازی فنی مجاز» (core/answer-eval.js)؛ هیچ fuzzy matching‌ای نیست
    const field = (mode === 'bidirectional' && inp.dataset.dir === 'en2fa') ? 'fa' : 'en';
    const expected = field === 'fa' ? t.fa : t.en;
    const ev = evaluateAnswer(rawVal, acceptedFor(t, field));
    await handleAnswer(t, ev.correct, expected, rawVal, ev);
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && appState.session) {
    // Enter داخل چت/پالت/مودال نباید پاسخ آزمون را ثبت کند
    if (e.target.closest?.('#chatPanel, #paletteOverlay, #modalOverlay, .sheet-overlay, .drawer')) return;
    if (e.target.closest?.('button')) return;               // دکمه‌ی فوکوس‌دار خودش کلیک می‌شود
    const nextBtn = document.getElementById('quizNext');
    if (nextBtn && appState.answerUi) { e.preventDefault(); nextBtn.click(); return; }
    if ($('#quizInput')) { e.preventDefault(); $('#quizCheck')?.click(); }
  }
});

let answerInFlight = false;   // دابل‌کلیک/Enter پشت‌سرهم نباید دو پاسخ ثبت کند
async function handleAnswer(t, ok, expected, userAnswer, ev = null) {
  if (answerInFlight) return;
  answerInFlight = true;
  try { await recordAnswer(t, ok, expected, userAnswer, ev); }
  finally { answerInFlight = false; }
}

async function recordAnswer(t, ok, expected, userAnswer, ev = null) {
  const s = appState.session; if (!s) return;
  if (appState.answerUi?.idx === s.currentIndex) return;   // سؤال پاسخ‌داده (برگشت با «قبلی») دوباره ثبت نمی‌شود
  pauseQuizClock();                       // V6.5.4.10: از لحظه‌ی زدن گزینه/«بررسی پاسخ» ثانیه‌شمار می‌ایستد
  const timeSpent = Date.now() - appState.questionStartTime;
  const isSkip = userAnswer === '__SKIP__';

  await db.answers.add({
    sessionId: s.id, subId: appState.currentSub, termId: t.id || null, termEn: t.en,
    questionNumber: s.currentIndex + 1,
    correct: ok ? 1 : 0,
    timeSpentMs: timeSpent,
    timestamp: Date.now(),
    userAnswer: userAnswer || '',
    normalizedAnswer: ev ? ev.normalized : undefined,         // پاسخ نرمال‌شده‌ی کاربر (برای بازبینی)
    similarity: ev ? ev.similarity : undefined,                // شباهت نوشتاری — فقط تشخیصی، معیار قبولی نیست
    expectedAnswer: expected || t.en,
    multipleChoice: !ev,                                      // ev فقط برای پاسخ تایپی هست؛ برای SRS هنگام ثبت دور
    mode: s.mode,
    round: s.round || 1,
    sessionNum: s.sessionNum
  });

  if (ok) {
    appState.comboCount = (appState.comboCount || 0) + 1;
  } else {
    appState.comboCount = 0;
  }

  appState.answerUi = { idx: s.currentIndex, en: t.en, ok, expected, userAnswer, isSkip, similarity: ev ? ev.similarity : 0, timeSpent };
  paintAnswerUi();
}

// V6.5.4.10: نمایش نتیجه‌ی پاسخ (رنگ گزینه‌ها در گیت ۱؛ در پاسخ تایپی مستطیل «بررسی پاسخ» خودش کادر نتیجه می‌شود).
// بعد از هر رندر مجدد (مثلاً تغییر تم) هم از همین‌جا دوباره کشیده می‌شود تا وضعیت پاسخ‌داده‌شده گم نشود.
function paintAnswerUi() {
  const s = appState.session, a = appState.answerUi, t = appState.currentQuestion;
  if (!s || !a || !t || a.idx !== s.currentIndex || a.en !== t.en) return;
  const { ok, expected, userAnswer, isSkip, similarity, timeSpent } = a;
  if (s.mode === 'gate1') {
    const selected = isSkip ? null : userAnswer;
    $$('.quiz-option').forEach(o => {
      o.disabled = true;
      const isCorrect = o.dataset.answer === t.en;
      const isSelected = selected !== null && o.dataset.answer === selected;
      if (!isCorrect && !isSelected) { o.classList.add('dim'); return; }
      o.classList.add(isCorrect ? 'correct' : 'wrong', isSelected ? 'picked' : 'reveal');
      const tag = document.createElement('span');
      tag.className = 'qz-tag';
      tag.dir = 'rtl';
      tag.innerHTML = `<span>${isSelected ? (isCorrect ? 'درست' : 'انتخاب تو') : 'پاسخ درست'}</span>${isCorrect ? QUIZ_TICK_SVG : QUIZ_CROSS_SVG}`;
      o.appendChild(tag);
    });
  } else {
    const inp = $('#quizInput'); if (inp) { inp.value = isSkip ? '' : (userAnswer || ''); inp.disabled = true; }
  }

  const chk = $('#quizCheck');
  if (chk) {
    chk.dataset.state = ok ? 'correct' : 'wrong';
    chk.disabled = true;
    chk.querySelector('.qc-ico').innerHTML = ok ? QUIZ_TICK_SVG : QUIZ_CROSS_SVG;
    chk.querySelector('.qc-txt').textContent = ok
      ? `درست (${fmtTime(timeSpent)})${appState.comboCount >= 3 ? ` — ${appState.comboCount} درست پیاپی!` : ''}`
      : isSkip
        ? `رد شد — پاسخ: ${expected}`
        : `پاسخ: ${expected}${similarity >= 80 ? ` — شباهت نوشتاری ${pctFa(Math.round(similarity))}؛ ولی فقط پاسخ دقیق درست حساب می‌شود` : ''}`;
  }
  $('#timer')?.classList.add('paused');
  $('#quizNext')?.classList.add('arrive');
}

// آیکون‌های اختصاصی (تیک و ضربدر) با انیمیشن رسم خط؛ استایل در theme-v64.css (.quiz-check)
const QUIZ_TICK_SVG = '<svg class="qc-svg qc-tick" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 12.8l4.9 4.9L19.5 7"/></svg>';
const QUIZ_CROSS_SVG = '<svg class="qc-svg qc-cross" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="qx1" d="M6 6l12 12"/><path class="qx2" d="M18 6L6 18"/></svg>';

// ثانیه‌شمار آزمون: بین ثبت پاسخ و «بعدی» متوقف است (کاربر دیگر سؤال را جواب نمی‌دهد)
function quizElapsed(s) {
  if (!s) return 0;
  const now = appState.quizPausedAt || Date.now();
  return Math.max(0, now - s.startTime - (s.pausedMs || 0));
}
function pauseQuizClock() { if (!appState.quizPausedAt) appState.quizPausedAt = Date.now(); }
async function resumeQuizClock() {
  const s = appState.session;
  if (!appState.quizPausedAt) return;
  const add = Date.now() - appState.quizPausedAt;
  appState.quizPausedAt = 0;
  if (s) { s.pausedMs = (s.pausedMs || 0) + add; try { await db.sessions.update(s.id, { pausedMs: s.pausedMs }); } catch (e) { console.warn(e); } }
}

let moving = false;   // دو لمس پشت‌سرهم «قبلی/بعدی» نباید دو سؤال جابه‌جا کند
async function advanceQuiz() {
  const s = appState.session;
  if (!s || moving) return;
  const nextIndex = s.currentIndex + 1;
  if (nextIndex < appState.sessionQueue.length) return showQuestion(nextIndex);

  moving = true;
  try {
    const left = s.totalQuestions - (await db.answers.where({ sessionId: s.id }).toArray()).length;
    if (left > 0 && !confirm(`${left} سؤال بی‌پاسخ مانده. آزمون پایان یابد و ذخیره شود؟`)) return;
    await finalizeSession(true);
    appState.answerUi = null;
    s.currentIndex = nextIndex;
    appState.currentQuestion = null;
    appState.currentOptions = null;
    render();
  } finally { moving = false; }
}
async function previousQuestion() {
  const s = appState.session;
  if (s && !moving && s.currentIndex > 0) await showQuestion(s.currentIndex - 1);
}
// رفتن به یک سؤال: اگر قبلاً پاسخ داده شده، همان نتیجه (فقط‌خواندنی) و ثانیه‌شمار متوقف
async function showQuestion(index) {
  const s = appState.session;
  moving = true;
  try {
    await resumeQuizClock();
    const a = (await db.answers.where({ sessionId: s.id }).toArray()).find(x => x.questionNumber === index + 1);
    await db.sessions.update(s.id, { currentIndex: index });
    s.currentIndex = index;
    appState.answerUi = a ? { idx: index, en: a.termEn, ok: !!a.correct, expected: a.expectedAnswer, userAnswer: a.userAnswer, isSkip: a.userAnswer === '__SKIP__', similarity: a.similarity || 0, timeSpent: a.timeSpentMs } : null;
    if (a) pauseQuizClock();
    appState.currentQuestion = null;
    appState.currentOptions = null;
    render({ keepScroll: true });   // V6.5.4.10: جابه‌جایی بین سؤال‌ها صفحه را به بالا نمی‌پراند
  } finally { moving = false; }
}

  return { clearSession, cancelCurrentQuiz, startQuiz, endCurrentQuiz, exitCurrentQuiz, paintAnswerUi, finalizeSession, quizElapsed, purgeDraftRounds };
}
