// ====================================================================
// وِت | سیستم یادگیری دامپزشکی — app.js
// نقطه‌ی ورود برنامه: وضعیت سراسری، کمک‌تابع‌ها و لایه‌ی داده، اتصال ماژول‌ها (createX) و init.
// صفحه‌ها، رویدادها، آزمون و دستیار هوشمند در features/ هستند؛ هسته در core/، محتوا در content/، رابط مشترک در ui/.
// فهرست بخش‌ها: docs/map/index/app-index.md (خودکار). تغییرها: CHANGELOG-v6.md
// ====================================================================

import { COURSES } from './data/courses.js';
import { GENERAL_DICT } from './data/general-dict.js';
import { icon } from './ui/svg-icons.js';
import { navigate, onRouteChange } from './core/router.js';
import { initOverlayBack } from './ui/overlay-back.js';
import { initialMastery, isDue } from './core/srs.js';
import { createFocusTrap } from './ui/a11y.js';
import { createFactsView } from './features/facts-view.js';
import { createCatalog } from './content/catalog.js';
import { SESSION_SIZE as TOPIC_SESSION_SIZE } from './content/topics.js';
import { loadStudyState, onFlashcardRevealed, onListItemOpened, recordStudied, evaluateSession, itemKey } from './core/study-store.js';
import { migrateStudyModelOnce, reconcileOnLayoutChange } from './core/migrate-v7.js';
import { liquidCssVars } from './core/liquid.js';
import { startLiquidWaves } from './core/liquid-wave.js';
import { installDigitizer, pctFa } from './core/fa-digits.js';
import { bindDropdowns } from './ui/shared.js';
import { createCourseWindow } from './ui/course-window.js';
import { createHome, DEFAULT_PROFILE } from './ui/home.js';
import { createStats, normalizeGoals } from './ui/stats.js';
import { resolveMode } from './core/ai-client.js';
import { normFa } from './content/search.js';
import { enToIdMap, termKey, migrateTermKeysOnce, reKeyToCurrentIds } from './core/term-keys.js';
import { visibleCourses, findSub as findSubIn, loadLessonContent, numSessions as calcNumSessions, createJsonFetcher } from './content/loader.js';
import { requestPersist, isIosNotInstalled } from './core/backup.js';
import { APP_VERSION, APP_BUILD } from './core/version.js';

const ic = (name, size = 18, cls = '') => icon(name, size, cls);


// ============ DEXIE ============  (تعریف در core/db.js)
import { db, aidb } from './core/db.js';
import { createCommandPalette } from './features/command-palette.js';
import { createOnboarding } from './features/onboarding.js';
import { createHelp } from './features/help.js';
import { createStories } from './features/stories.js';
import { createHardProblem } from './features/hard-problem.js';
import { createCharts } from './features/charts.js';
import { createSettings } from './features/settings.js';
import { createSearch } from './features/search.js';
import { createAIChat } from './features/ai-chat.js';
import { createPersianCalendar } from './features/persian-calendar.js';
import { createAllCourses } from './features/all-courses.js';
import { createShellNav } from './features/shell-nav.js';
import { createHomePage } from './features/home.js';
import { createProgressPage } from './features/progress.js';
import { createExportImport } from './features/export-import.js';
import { createCard } from './features/card.js';
import { createDeveloper } from './features/developer.js';
import { createSessionBar } from './features/session-bar.js';
import { createTermFull } from './features/term-full.js';
import { createQuizLogic } from './features/quiz-logic.js';
import { createQuiz } from './features/quiz.js';
import { createFlashcard } from './features/flashcard.js';
import { createEvents } from './features/events.js';
import { createRenderer } from './features/renderer.js';
import { createProfile } from './features/profile.js';

// ============ CONSTANTS ============
const API_URL = 'https://api.mistral.ai/v1/chat/completions';
const MODEL_FALLBACK = ['ministral-8b-latest', 'ministral-3b-latest', 'codestral-latest'];
const SESSION_SIZE = 10;
const PASS_THRESHOLD = 0.8;
const DEFAULT_DAILY_GOAL = 10;

const LESSON_VIEWS = ['facts', 'study', 'gate1', 'gate2', 'gate3', 'bidirectional', 'stories', 'hard', 'problem', 'search', 'charts'];

const STUDY_ACTIVITY_TYPES = new Set([
  'term_reviewed', 'session_viewed', 'session_start', 'session_end', 'term_graded'
]);

// ============ HELPERS ============
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const shuffle = a => { const arr = [...a]; for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };

function localDateStr(ts = Date.now()) {
  const d = new Date(ts);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function fmtTime(ms) {
  const s = Math.floor(ms / 1000), m = Math.floor(s / 60), h = Math.floor(m / 60);
  return h > 0 ? `${h}:${String(m % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}` : `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}
function fmtDate(ts) { return ts ? new Date(ts).toLocaleString('fa-IR') : '—'; }

function toast(msg, type = '', ms = 2500) {
  const wrap = $('#toastWrap'); if (!wrap) return;
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.setAttribute('role', 'status');
  el.setAttribute('aria-live', 'polite');
  // V6.5.4.8: آیکون چک (✔ ✓) همیشه اول متن = سمت راست؛ اگر آخر متن آمده باشد به ابتدا می‌آید. جهت toast همیشه راست‌به‌چپ است.
  el.dir = 'rtl';
  const tickAtEnd = /^([\s\S]*?)\s*([✔✓])$/u.exec(String(msg));
  el.textContent = tickAtEnd ? `${tickAtEnd[2]} ${tickAtEnd[1]}` : msg;
  wrap.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 300); }, ms);
}

// ============ Empty / Error / Loading ============
function renderEmptyState({ icon: iconName = 'inbox', title, description, action }) {
  return `
    <div class="empty-state" role="status">
      <div class="empty-state-icon">${ic(iconName, 48)}</div>
      <h3>${esc(title || '')}</h3>
      ${description ? `<p>${esc(description)}</p>` : ''}
      ${action ? `<button class="btn primary" data-empty-action="${esc(action.id || '')}">${esc(action.label || 'ادامه')}</button>` : ''}
    </div>
  `;
}

document.addEventListener('click', (e) => {
  const action = e.target.closest('[data-empty-action]');
  if (!action) return;
  e.preventDefault();
  const id = action.dataset.emptyAction;
  if (id === 'gotoStudy') {
    if (appState.currentSub) navigate('study', { subId: appState.currentSub, sessionNum: 0 });
    else navigate('home');
  } else if (id === 'gotoHome') {
    navigate('home');
  } else if (id === 'clearFilters') {
    ['fText', 'fType', 'fHard', 'fProblem', 'fGate', 'fSession'].forEach(f => {
      const el = $('#' + f); if (el) el.value = '';
    });
    runSearch();
  } else if (id === 'retry') {
    render();
  }
});

// ============ THEME / TTS ============
function toggleTheme() {
  appState.theme = appState.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', appState.theme);
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  if (themeMeta) themeMeta.content = appState.theme === 'dark' ? '#070615' : '#f4f5fb';
  localStorage.setItem('vet-theme', appState.theme);
  const btn = $('#themeBtn');
  if (btn) btn.innerHTML = ic(appState.theme === 'dark' ? 'moon' : 'sun', 18);
}

function toggleTTS() {
  appState.tts = !appState.tts;
  $('#ttsBtn')?.classList.toggle('active', appState.tts);
  toast(appState.tts ? 'تلفظ روشن شد' : 'تلفظ خاموش شد');
}

// ============ TTS ============
let ttsVoice = null;
function initTTS() {
  if (!('speechSynthesis' in window)) return;
  const load = () => {
    const vs = speechSynthesis.getVoices();
    ttsVoice = vs.find(v => v.lang.startsWith('en-US')) || vs.find(v => v.lang.startsWith('en')) || vs[0];
  };
  load();
  speechSynthesis.onvoiceschanged = load;
}
function forceSpeak(text, onEnd) {
  if (!('speechSynthesis' in window)) { toast('مرورگر از تلفظ پشتیبانی نمی‌کند', 'error'); return; }
  if (!text) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US'; u.rate = 0.85;
  if (ttsVoice) u.voice = ttsVoice;
  if (onEnd) { u.onend = onEnd; u.onerror = onEnd; }   // V6.4.7.25: برای زنجیره‌ی «اصطلاح ← دو ثانیه مکث ← عبارت» در پنجره‌ی کارت اصطلاح
  speechSynthesis.speak(u);
}

// ============ STATE ============
const appState = {
  view: 'home',
  currentCourse: null,
  currentSub: null,
  lesson: null,
  sessionNum: 0,
  storyIdx: 0,
  theme: 'dark',
  tts: false,
  session: null,
  sessionQueue: [],
  currentQuestion: null,
  currentOptions: null,
  questionStartTime: 0,
  drawerOpen: false,
  focusMode: false,
  chatFullscreen: false,
  chartSessionNum: 'all',
  quizStartMode: 'all',
  quizWrongRoundId: null,
  quizCustomRoundId: null,
  quizCustomPct: 30,
  quizSessionValue: 0,
  quizPick: null,   // V6.5.4.11: انتخاب زنجیره‌ای درس ← مبحث ← جلسه در صفحه‌ی شروع آزمون { view, courseId, topicId, local }
  quizTerms: [],
  studyMode: 'flashcard',
  pendingTermOpen: null,
  currentCardIndex: 0,
  cardFlipped: false,
  lastStudyKey: null,
  comboCount: 0,
  sidebarCollapsed: false,
  // Phase 1 additions
  randomQueue: null,
  randomQueueSubId: null,
  studySessionEnded: false,
  studyReviewStarted: false,
  sessionReviewedTerms: null,
  sessionViewedLogged: false,
  facts: null,
  models: [],
  currentTopicId: null,
  curriculum: 'default',
};

// ============ DEXIE HELPERS ============
// نگاشت en→id هر درس (برای کلید پایدار B9)
const termMaps = new Map();
const registerTerms = (subId, terms) => termMaps.set(subId, enToIdMap(terms));
const tk = (subId, termEn) => termKey(subId, termEn, termMaps.get(subId));
const tid = (subId, termEn) => termMaps.get(subId)?.get(termEn) || null;

async function getState(subId, termEn) {
  const key = tk(subId, termEn);
  let s = await db.states.get(key);
  if (!s) { s = { key, subId, termId: tid(subId, termEn), termEn, isHard: false, isProblem: false, lastReview: 0, reviewCount: 0, viewed: false, gate: [] }; await db.states.put(s); }
  return s;
}
async function updateState(subId, termEn, patch) {
  const s = await getState(subId, termEn);
  const u = { ...s, ...patch };
  await db.states.put(u); return u;
}
async function getAllStates() { return db.states.toArray(); }

async function getSessionProgress(subId, sessionNum) {
  const key = `${subId}::${sessionNum}`;
  let sp = await db.sessionProgress.get(key);
  if (!sp) { sp = { key, subId, sessionNum, viewed: false, gate1: false, gate2: false, gate3: false }; await db.sessionProgress.put(sp); }
  return sp;
}
async function updateSessionProgress(subId, sessionNum, patch) {
  const sp = await getSessionProgress(subId, sessionNum);
  const u = { ...sp, ...patch, updatedAt: Date.now() };
  await db.sessionProgress.put(u); return u;
}
async function getAllSessionProgress(subId) { return db.sessionProgress.where({ subId }).toArray(); }

async function logActivity(type, payload) {
  try { await db.activity.add({ type, payload: JSON.stringify(payload || {}), timestamp: Date.now() }); } catch (e) {}
}

// ---- Phase 3: mastery helpers ----
async function getMastery(subId, termEn) {
  const key = tk(subId, termEn);
  return (await db.mastery.get(key)) || { key, subId, termId: tid(subId, termEn), termEn, ...initialMastery() };
}
async function putMastery(subId, termEn, m) {
  const key = tk(subId, termEn);
  await db.mastery.put({ ...m, key, subId, termId: tid(subId, termEn), termEn });
}
async function getAllMastery(subId) { return db.mastery.where({ subId }).toArray(); }

async function getDueTerms(subId) {
  const all = await getAllMastery(subId);
  const now = Date.now();
  const due = all.filter(m => isDue(m, now));
  const dueIds = new Set(due.map(m => m.termId).filter(Boolean)), dueEn = new Set(due.map(m => m.termEn));
  return currentTerms().filter(t => (t.id && dueIds.has(t.id)) || dueEn.has(t.en));
}

async function countDueToday(subId) {
  if (!subId) return 0;
  // درسِ بارگذاری‌شده: دقیقاً همان فهرستی که دکمه‌ی مرور باز می‌کند (رکوردِ اصطلاحِ حذف‌شده شمرده نمی‌شود)
  if (subId === appState.currentSub && currentTerms().length) return (await getDueTerms(subId)).length;
  return (await getAllMastery(subId)).filter(m => isDue(m)).length;
}

async function aiGet(key) { const r = await aidb.settings.get(key); return r ? r.value : null; }
async function aiSet(key, value) { await aidb.settings.put({ key, value }); }
async function aiGetAllChat() { return aidb.chat.orderBy('timestamp').toArray(); }
async function aiAddChat(role, content, extra = {}) {
  await aidb.chat.add({
    role,
    content,
    timestamp: Date.now(),
    tool_calls: extra.tool_calls || null,
    tool_name: extra.tool_name || null,
    tool_call_id: extra.tool_call_id || null
  });
}
async function aiClearChat() { await aidb.chat.clear(); }

// ============ FILE EXISTENCE ============
const fileExistsCache = new Map();
async function fileExists(url) {
  if (fileExistsCache.has(url)) return fileExistsCache.get(url);
  try {
    if ('caches' in window) {
      const cached = await caches.match(url);
      if (cached) { fileExistsCache.set(url, true); return true; }
    }
  } catch (e) {}
  if (!navigator.onLine) { fileExistsCache.set(url, false); return false; }
  try {
    const r = await fetch(url, { method: 'HEAD' });
    const ok = r.ok;
    fileExistsCache.set(url, ok);
    return ok;
  } catch (e) { fileExistsCache.set(url, false); return false; }
}
// درس‌های JSON (data/lessons/<id>/…): fetchJson با حافظه‌ی نهان؛ همه‌ی بارگذاری‌های محتوا از همین وابستگی‌ها می‌گذرند
const fetchJson = createJsonFetcher(u => fetch(u));
const contentDeps = { fileExists: u => fileExists(u), importer: u => import(u), fetchJson };

// ============ V6.4: مطالعه‌ی یکتا / مبحث‌ها (توابع lazy؛ پیش از init فراخوانی نمی‌شوند) ============
// V6.4.3: شمارنده‌ی نسخه — اگر هنگام بارگذاری، ثبت تازه‌ای invalidate کرد، نتیجه‌ی کهنه دوباره در کش ننشیند
// (قبلاً «studyCache ||= await …» بعد از invalidate، وضعیت قدیمی را کش می‌کرد و ربع مطالعه‌ی حلقه خالی می‌ماند)
let studyCache = null, studyVer = 0;
const getStudyState = async () => {
  if (studyCache) return studyCache;
  const v = studyVer; const st = await loadStudyState(db);
  if (v === studyVer) studyCache = st;
  return st;
};
const invalidateStudy = () => { studyCache = null; studyVer++; };
const allTopics = () => (appState.models || []).flatMap(m => m.topics.map(t => ({ t, m })));
const courseOfTopic = topicId => allTopics().find(x => x.t.id === topicId)?.m.courseId || null;
function topicOfSessionNum(subId, n) { return allTopics().find(({ t }) => t.subId === subId && t.termSessions.some(s => s.sessionNum === n)) || null; }
function termSessionObj(subId, n) { for (const { t } of allTopics()) if (t.subId === subId) { const x = t.termSessions.find(s => s.sessionNum === n); if (x) return x; } return null; }
function sessionOfTerm(subId, termId) { for (const { t } of allTopics()) if (t.subId === subId) { const x = t.termSessions.find(s => s.ids.includes(termId)); if (x) return x; } return null; }
function sessionOfFact(subId, fid) { for (const { t } of allTopics()) if (t.subId === subId) { const x = t.factSessionsAll.find(s => s.ids.includes(fid)); if (x) return x; } return null; }
// شماره‌ی (سراسریِ پایدار) جلسه‌ی اصطلاح از روی مدل مبحث‌ها — هرگز از ایندکس ÷ ۱۰ (مبحث‌ها مرز ده‌تایی ندارند)
function termSessionNum(subId, termId) {
  const x = sessionOfTerm(subId, termId); if (x) return x.sessionNum;
  const i = (appState.lesson?.terms || []).findIndex(t => t.id === termId);
  return Math.max(0, Math.floor(i / TOPIC_SESSION_SIZE));
}
// شمار جلسه‌های اصطلاحِ یک زیردرس = مجموع جلسه‌های مبحث‌هایش (شماره‌ها ۰ تا n-۱ پیوسته‌اند)
function numTermSessionsOf(subId, termCount) {
  const ts = allTopics().filter(({ t }) => t.subId === subId);
  if (ts.length) return ts.reduce((a, { t }) => a + t.termSessions.length, 0);
  return calcNumSessions(termCount, TOPIC_SESSION_SIZE);
}
// برچسب جلسه: شماره‌ی محلی در مبحث (۱ تا تعداد جلسات مبحث)؛ شماره‌ی قدیمی سراسری فقط شناسه‌ی داخلی است
function sessLbl(n, withTopic = false) {
  const sub = appState.currentSub; const hit = typeof n === 'number' ? topicOfSessionNum(sub, n) : null;
  if (!hit) return typeof n === 'number' ? `جلسه ${n + 1}` : String(n);
  const local = hit.t.termSessions.findIndex(s => s.sessionNum === n) + 1;
  return withTopic ? `${hit.t.name} · جلسه ${local}` : `جلسه ${local}`;
}

const factsView = createFactsView({
  db, appState, esc, toast, renderEmptyState,
  render: opts => render(opts),
  appVersion: APP_VERSION,
  navigate: (...a) => navigate(...a),
  // V6.5.4.15 (بند ۱۱): کلیک روی چیپ اصطلاح در پنجره‌ی چکیده‌ی مرتبط ← همان کارتِ پنجره‌ی لیست اصطلاحات (بدون کادر مرور/آخرین و بدون سه دکمه‌ی پایین)
  termCardHtml: async id => { const t = appState.lesson?.lookups?.termsById.get(id); if (!t) return ''; return renderCard(t, await getState(appState.currentSub, t.en), { sheet: true }); },
  openTermCard: id => { const t = appState.lesson?.lookups?.termsById.get(id); return t ? openTermFull(t) : undefined; },   // V6.5.4.21 (بند ۷): «بازگشت به پیوندها» پنجره‌ی کارت اصطلاحِ زیرین را برمی‌گرداند
  closeTermCard: () => closeTermFull(),
  openTermChip: id => { const t = appState.lesson?.lookups?.termsById.get(id); if (t) { openTermFull(t); return recordTermStudy(t, 'open'); } },
  showTermInList: id => showTermInList(id),   // V6.4.7.34: چیپ اصطلاحِ پایین چکیده ← لیست اصطلاحات + پنجره‌ی همان اصطلاح
  study: {
    getState: () => getStudyState(),
    // مبحث می‌تواند چند بخش چکیده را جمع کند (فیزیولوژی ۱): هر شماره‌ی بخشِ عضوِ مبحث (مثلاً پیوند قدیمی …/s2/…) به همان مبحث می‌رسد
    topic: async (subId, section) => { await getModels(); const hit = allTopics().find(({ t }) => t.subId === subId && (t.factSection === section || (t.factSections || []).includes(section))); return hit ? { topic: hit.t, courseId: hit.m.courseId, courseName: hit.m.course.name } : null; },
    sessionOfFact: (subId, fid) => sessionOfFact(subId, fid),
    termSession: (subId, termId) => termSessionNum(subId, termId),
    canonSection: (subId, sec) => { const hit = allTopics().find(({ t }) => t.subId === subId && (t.factSection === sec || (t.factSections || []).includes(sec))); return hit ? hit.t.factSection : sec; },
    reveal: async (session, fid) => { const r = await onFlashcardRevealed(db, { item: fid, session, courseId: courseOfTopic(session.topicId) }); invalidateStudy(); await afterStudyEvent('fact', session, r, fid, 'reveal'); return r; },
    open: async (session, fid) => { const r = await onListItemOpened(db, { item: fid, session, courseId: courseOfTopic(session.topicId) }); invalidateStudy(); await afterStudyEvent('fact', session, r, fid, 'open'); return r; },
    // V6.4.7.6: رسیدن به انتهای چکیده‌های یک جلسه در فلش‌کارت (تب «جلسه‌ها») = جلسه‌ی مطالعه‌شده؛ مثل باز شدن همه‌ی ردیف‌ها در لیست، همه‌ی شناسه‌ها برای همان روز مطالعه‌شده ثبت می‌شوند
    finish: async session => { const courseId = courseOfTopic(session.topicId); await recordStudied(db, { kind: session.kind, subId: session.subId, itemIds: [...new Set(session.ids)], courseId, topicId: session.topicId, sessionKey: session.key }); const r = await evaluateSession(db, session, { courseId }); invalidateStudy(); await afterStudyEvent('fact', session, r, null, 'finish'); return r; },
  },
});

// ============ LESSON LOADING ============
const DEV_MODE = new URLSearchParams(location.search).has('dev');
const findSub = id => findSubIn(COURSES, id);
const shownCourses = () => visibleCourses(COURSES, { dev: DEV_MODE });

// ---- V6.4: کاتالوگ محتوا + پروفایل + اهداف ----
const catalog = createCatalog({ courses: COURSES, fileExists: p => fileExists(p), importer: u => import(u), fetchJson, dev: DEV_MODE, getCurriculum: () => appState.curriculum });
async function getModels() { const m = await catalog.models(); appState.models = m; return m; }
const getQuizSessions = () => db.sessions.toArray();
async function getProfile() {
  let p = null; try { p = JSON.parse((await aiGet('profile')) || 'null'); } catch {}
  if (!p || typeof p !== 'object' || !p.username) {
    p = { ...DEFAULT_PROFILE, ...(p || {}), username: 'user_' + Math.random().toString(36).slice(2, 8) };
    await aiSet('profile', JSON.stringify(p));
  }
  return { ...DEFAULT_PROFILE, ...p };
}
async function getGoals() {
  try {
    const raw = await aiGet('goals');
    if (raw) return normalizeGoals(JSON.parse(raw));
    const legacy = parseInt(await aiGet('daily_goal'), 10);      // هدف روزانه‌ی قدیمی (onboarding) → هدف اصطلاحات
    const g = normalizeGoals(null); if (Number.isFinite(legacy) && legacy > 0) g.terms.daily = legacy; return g;
  } catch { return normalizeGoals(null); }
}
async function saveGoals(g) { await aiSet('goals', JSON.stringify(normalizeGoals(g))); }

const courseWindow = createCourseWindow({ catalog: { model: async id => { await getModels(); return catalog.model(id); } }, getStudyState, navigate: (...a) => navigate(...a), ic, renderEmptyState });
const homeUi = createHome({ catalog, getStudyState, getProfile, navigate: (...a) => navigate(...a), ic, esc, renderEmptyState, factsView, db });
const statsUi = createStats({ getModels, getStudyState, getQuizSessions, getGoals, saveGoals, ic, toast });

async function loadLesson(subId) {
  const info = findSub(subId);
  if (!info || (!DEV_MODE && (info.sub.status || 'ready') === 'hidden')) throw new Error('درس یافت نشد');
  if (appState.lesson && appState.currentSub === subId) return appState.lesson;
  try {
    const lesson = await loadLessonContent(info.sub, contentDeps);
    appState.facts = lesson.features.facts ? { ...lesson.factsMeta, facts: lesson.facts } : null;
    appState.lookups = lesson.lookups;
    registerTerms(subId, lesson.terms);
    factsView.reset();
    appState.lesson = lesson;
    appState.currentSub = subId;
    appState.currentCourse = info.course.id;
    appState.currentSubStatus = info.sub.status || 'ready';
    appState.dev = DEV_MODE;
    lesson.name = info.sub.name;
    return lesson;
  } catch (e) {
    if (e.code === 'empty' || e.message === 'empty') {
      toast('این درس هنوز محتوایی نداره — به‌زودی اضافه می‌شه', 'info');
      await logActivity('lesson_empty', { subId });
      throw new Error('empty');
    }
    console.error('loadLesson error', e);
    await logActivity('error_load_lesson', { subId, msg: e.message });
    toast('بارگذاری نشد، دوباره تلاش کن', 'error');
    throw e;
  }
}

function currentTerms() { return appState.lesson?.terms || []; }
function currentStories() { return appState.lesson?.stories || []; }

function getNumSessions() {
  return numTermSessionsOf(appState.currentSub, currentTerms().length);   // شماره‌گذاری سراسری (۰..N-۱) — شناسه‌ی پایدار جلسه؛ از مدل مبحث‌ها (جلسه‌ی آخر هر مبحث ممکن است کمتر از ۱۰ باشد)
}

// مبحثِ محدوده‌ی مطالعه‌ی جاری (از شماره‌ی جلسه؛ برای «همه/تصادفی» آخرین مبحث)
function currentTopicInfo() {
  const sub = appState.currentSub;
  if (typeof appState.sessionNum === 'number') { const hit = topicOfSessionNum(sub, appState.sessionNum); if (hit) { appState.currentTopicId = hit.t.id; return hit; } }
  return allTopics().find(({ t }) => t.id === appState.currentTopicId && t.subId === sub) || allTopics().find(({ t }) => t.subId === sub) || null;
}

function termsOfSession(sessionNum) {
  const byId = appState.lesson?.lookups?.termsById;
  if (sessionNum === 'all') { const ti = currentTopicInfo(); return ti ? ti.t.terms : currentTerms(); }
  if (sessionNum === 'random') {
    const ti = currentTopicInfo(); const pool = ti ? ti.t.terms : currentTerms();
    if (!appState.randomQueue || appState.randomQueueSubId !== appState.currentSub || appState.randomQueueTopic !== appState.currentTopicId) {
      appState.randomQueue = shuffle(pool).slice(0, SESSION_SIZE); appState.randomQueueSubId = appState.currentSub; appState.randomQueueTopic = appState.currentTopicId;
    }
    return appState.randomQueue;
  }
  if (typeof sessionNum !== 'number') return [];
  const sObj = termSessionObj(appState.currentSub, sessionNum);
  if (sObj && byId) return sObj.ids.map(id => byId.get(id)).filter(Boolean);
  const start = sessionNum * SESSION_SIZE;
  return currentTerms().slice(start, start + SESSION_SIZE);
}

async function getAllViewedTerms() {
  const numSessions = getNumSessions();
  const out = [];
  for (let i = 0; i < numSessions; i++) {
    const sp = await getSessionProgress(appState.currentSub, i);
    if (sp.viewed) out.push(...termsOfSession(i));
  }
  return out;
}

// رویداد مطالعه‌ی بعد از ثبت یکتا (هر سه جدول): سازگاری با مدل قدیمی (states.viewed / sessionProgress.viewed که گیت‌ها را باز می‌کند)
async function afterStudyEvent(kind, session, r, itemId, how) {
  try {
    if (kind === 'term') {
      const term = appState.lesson?.lookups?.termsById.get(itemId);
      if (term && how === 'reveal') {
        const st = await getState(session.subId, term.en); const first = !st.viewed;
        await updateState(session.subId, term.en, { viewed: true, lastReview: Date.now(), reviewCount: (st.reviewCount || 0) + 1 });
        await logActivity('term_reviewed', { subId: session.subId, termEn: term.en, firstEverView: first });
      }
      if (r?.complete) {
        for (const id of session.ids) { const t = appState.lesson?.lookups?.termsById.get(id); if (t) { const st = await getState(session.subId, t.en); if (!st.viewed) await updateState(session.subId, t.en, { viewed: true, lastReview: Date.now() }); } }
        const sp = await getSessionProgress(session.subId, session.sessionNum);
        if (!sp.viewed) await updateSessionProgress(session.subId, session.sessionNum, { viewed: true });
        if (r.newlyCompleted) await logActivity('session_viewed', { subId: session.subId, sessionNum: session.sessionNum });
      }
    } else if (r?.newlyCompleted) await logActivity('fact_session_completed', { subId: session.subId, key: session.key });
  } catch (e) { console.warn('afterStudyEvent', e); }
}
// V6.4.3: ثبت هم‌زمان یک کارت (مثلاً «نمایش پاسخ» و بلافاصله «بعدی») یک‌بار انجام می‌شود تا «جلسه کامل شد» دوبار اعلام نشود
const termStudyInflight = new Map();
function recordTermStudy(term, how) {
  const subId = appState.currentSub; const k = `${how}::${subId}::${term.id}`;
  if (termStudyInflight.has(k)) return termStudyInflight.get(k);
  const p = (async () => {
    const sess = sessionOfTerm(subId, term.id); if (!sess) return null;
    const courseId = courseOfTopic(sess.topicId);
    const r = how === 'open' ? await onListItemOpened(db, { item: term.id, session: sess, courseId }) : await onFlashcardRevealed(db, { item: term.id, session: sess, courseId });
    invalidateStudy(); await afterStudyEvent('term', sess, r, term.id, how);
    return { ...r, session: sess };
  })().finally(() => termStudyInflight.delete(k));
  termStudyInflight.set(k, p); return p;
}
// V6.4.3: رد شدن از یک فلش‌کارت با «بعدی» (حتی بدون چرخاندن) = مطالعه‌ی همان کارت؛ هر کارت تک‌به‌تک و یکتا در آمار و حلقه‌ی جلسه حساب می‌شود
async function markCardStudied(term) {
  if (!term || !appState.currentSub) return null;
  const st = await getStudyState();
  if (st.studied.has(itemKey('term', appState.currentSub, term.id))) return null;
  const r = await recordTermStudy(term, 'reveal');
  if (r?.newlyCompleted) toast('این جلسه مطالعه‌شده ثبت شد ✔', 'success');
  return r;
}
// ============ PROGRESS ============
async function computeLessonProgress(subId) {
  const info = findSub(subId);
  if (!info) return 0;
  let termCount = 0;
  try { termCount = (await loadLessonContent(info.sub, contentDeps)).terms.length; } catch (e) { return 0; }
  if (!termCount) return 0;
  try { await getModels(); } catch {}
  const numSessions = Math.max(1, numTermSessionsOf(subId, termCount));
  const sp = await getAllSessionProgress(subId);
  const total = numSessions * 4;
  let done = 0;
  for (const s of sp) {
    if (typeof s.sessionNum !== 'number' || s.sessionNum < 0 || s.sessionNum >= numSessions) continue;
    if (s.viewed) done++;
    if (s.gate1) done++;
    if (s.gate2) done++;
    if (s.gate3) done++;
  }
  return Math.min(100, Math.round((done / total) * 100));
}

// ============ STREAK (Phase 1: local date + study-only) ============
async function computeStreak() {
  const all = await db.activity.toArray();
  const days = new Set();
  for (const a of all) {
    if (STUDY_ACTIVITY_TYPES.has(a.type)) days.add(localDateStr(a.timestamp));
  }
  if (!days.size) return 0;

  const today = localDateStr();
  const yesterday = localDateStr(Date.now() - 86400000);
  let anchor = days.has(today) ? today : (days.has(yesterday) ? yesterday : null);
  if (!anchor) return 0;

  let streak = 0;
  const d = new Date(anchor + 'T12:00:00');
  while (days.has(localDateStr(d.getTime()))) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

async function getActiveDays() {
  const all = await db.activity.toArray();
  const set = new Set();
  for (const a of all) {
    if (STUDY_ACTIVITY_TYPES.has(a.type)) set.add(localDateStr(a.timestamp));
  }
  return set;
}

// ============ ACHIEVEMENTS ============
const ACHIEVEMENTS = [
  { id: 'first_view', icon: '👀', title: 'اولین نگاه', check: async () => (await getAllStates()).some(s => s.viewed) },
  { id: 'first_gate', icon: '🎯', title: 'اولین گیت', check: async () => (await db.sessionProgress.toArray()).some(s => s.gate1 || s.gate2 || s.gate3) },
  { id: 'session_done', icon: '✅', title: 'جلسه کامل', check: async () => (await db.sessionProgress.toArray()).some(s => s.viewed && s.gate1 && s.gate2 && s.gate3) },
  { id: 'streak_3', icon: '🔥', title: '۳ روز پیوسته', check: async () => (await computeStreak()) >= 3 },
  { id: 'streak_7', icon: '⭐', title: '۷ روز پیوسته', check: async () => (await computeStreak()) >= 7 },
  { id: 'hard_5', icon: '⚑', title: '۵ اصطلاح سخت', check: async () => (await getAllStates()).filter(s => s.isHard).length >= 5 },
  { id: 'consolidated_10', icon: '💎', title: '۱۰ تثبیت‌شده', check: async () => {
    const all = await db.mastery.toArray();
    return all.filter(m => m.interval >= 7).length >= 10;
  } }
];
async function computeAchievements() {
  const out = [];
  for (const a of ACHIEVEMENTS) {
    try { out.push({ ...a, unlocked: await a.check() }); }
    catch (e) { out.push({ ...a, unlocked: false }); }
  }
  return out;
}

// ============ جستجوی یکپارچه (اصطلاح + چکیده) ============
function searchFacts(q, limit = 50) {
  const n = normFa(q); if (!n) return [];
  return (appState.facts?.facts || []).filter(f =>
    normFa([f.q, f.a, f.anchor, f.id, ...(f.clinical || []), ...(f.exception || [])].join(' ')).includes(n)).slice(0, limit);
}

// ============ TOOLTIP ============
let tipHideTimer = null;
const TIP_GAP = 10, TIP_GAP_FLASHCARD = TIP_GAP / 10;   // V6.4.7.16: فاصله‌ی راهنما تا کلمه روی فلش‌کارت ۶۰٪ کمتر شد (۲٫۵ ← ۱px؛ قبلاً TIP_GAP / 4)
// V6.4.7.1 (بند ۵): کلمه‌ی کلیک‌شده ۱۵٪ بزرگ می‌شود (.word-active) تا وقتی راهنما بسته شود
let activeWordEl = null;
function setActiveWord(el) {
  if (activeWordEl && activeWordEl !== el) activeWordEl.classList.remove('word-active');
  activeWordEl = el || null;
  if (el) el.classList.add('word-active');
}
function showTipBox(target) {
  const html = target.dataset.tip; if (!html) return;
  let box = document.getElementById('tooltip');
  if (!box) { box = document.createElement('div'); box.className = 'tooltip'; box.id = 'tooltip'; document.body.appendChild(box); }
  box.innerHTML = html;
  box.classList.toggle('tooltip-fc', !!target.closest('.flashcard, [data-sheet="term-full"]'));   // V6.4.7.16: متن ترجمه‌ی داخل راهنمای فلش‌کارت ۳۰٪ بزرگ‌تر (بقیه‌ی جاها دست‌نخورده)
  const tId = tid(appState.currentSub, target.dataset.pronounce || '');
  const nRel = tId ? factsView.relatedCount(tId) : 0;
  if (nRel) box.insertAdjacentHTML('beforeend', `<button class="tooltip-related" data-related-term="${esc(tId)}">📎 چکیده‌های مرتبط (${nRel})</button>`);
  box.classList.add('show');
  const bw = box.offsetWidth, bh = box.offsetHeight;
  const r = target.getBoundingClientRect();
  const gap = target.closest('.flashcard, [data-sheet="term-full"]') ? TIP_GAP_FLASHCARD : TIP_GAP;   // V6.4.7.10: پشت فلش‌کارت و کارت بازشده‌ی لیست اصطلاحات فاصله‌ی راهنما تا کلمه یکی است (V6.4.7.16: ۱px)
  let left = r.left + r.width / 2 - bw / 2;
  let top = r.top - bh - gap;
  if (left < 8) left = 8;
  if (left + bw > window.innerWidth - 8) left = window.innerWidth - bw - 8;
  if (top < 8) top = r.bottom + gap;
  if (top + bh > window.innerHeight - 8) top = window.innerHeight - bh - 8;
  box.style.left = left + 'px';
  box.style.top = top + 'px';
  clearTimeout(tipHideTimer);
  tipHideTimer = setTimeout(hideTipBox, 6000);
}
function hideTipBox() { clearTimeout(tipHideTimer); const box = document.getElementById('tooltip'); if (box) box.classList.remove('show'); setActiveWord(null); }

document.addEventListener('click', (e) => {
  const rel = e.target.closest('[data-related-term]');
  if (rel) { e.preventDefault(); hideTipBox(); factsView.openSheet('term', rel.dataset.relatedTerm); return; }
  const target = e.target.closest('.tooltip-target, .plain-word');
  if (target) {
    e.preventDefault();
    setActiveWord(target);   // اول بزرگ می‌شود، بعد جای راهنما از اندازه‌ی نهایی کلمه محاسبه می‌شود
    if (target.dataset.tip) showTipBox(target);
    else {   // کلمه‌ی بدون معنی ثبت‌شده: فقط بزرگ می‌شود و راهنمای قبلی بسته می‌شود
      const old = document.getElementById('tooltip'); if (old) old.classList.remove('show');
      clearTimeout(tipHideTimer); tipHideTimer = setTimeout(hideTipBox, 6000);
    }
    if (appState.tts) {
      const txt = target.dataset.pronounce || target.textContent.trim();
      forceSpeak(txt);
    }
    return;
  }
  if (!e.target.closest('.tooltip')) hideTipBox();
});
document.addEventListener('scroll', hideTipBox, true);

// ============ WRAP ============
// اصطلاح‌های درس که داخل یک تکه‌متن آمده‌اند (بلندترین و زودترین تطبیق؛ هم‌پوشانی حذف می‌شود) — مشترک بین wrapUsage، wrapStory و «معنی فارسی» پشت کارت
function findTermMatches(tok, termMap) {
  const all = [];
  for (const term of termMap.values()) {
    const re = new RegExp('\\b' + term.en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'gi');
    let m;
    while ((m = re.exec(tok)) !== null) {
      all.push({ start: m.index, end: m.index + m[0].length, term, text: m[0] });
    }
  }
  all.sort((a, b) => a.start - b.start || (b.end - b.start) - (a.end - a.start));
  const filtered = [];
  let cursor = 0;
  for (const m of all) {
    if (m.start >= cursor) { filtered.push(m); cursor = m.end; }
  }
  return filtered;
}

// V6.4.7.23 (بند ۱۱): معنی فارسی عبارت انگلیسی، همان که با کلیک روی عبارت در پنجره‌ی راهنما دیده می‌شود، پشت فلش‌کارت هم نوشته می‌شود:
// معنی اصطلاحِ خودِ کارت در این زمینه (contextMeaning) + معنی اصطلاح‌های دیگرِ درس که داخل همان جمله آمده‌اند («اصطلاحات مرتبط»).
// V6.4.7.27: زیر معنیِ اصلی، «تعریف» اصطلاح (definition) هم نوشته می‌شود؛ اگر خالی یا عیناً مثل معنی باشد نمی‌آید.
// V6.5.4.8: روی فلش‌کارت (opts.skipMainWhenDef) اگر «تعریف» هست، ترجمه‌ی فارسیِ بالای خط‌چین (تکراری) و خود خط‌چین نمی‌آید.
function termMeaningHtml(term, termMap, opts = {}) {
  const main = term.contextMeaning || term.fa || '';
  const def = String(term.definition || '').trim();
  const showDef = !!def && def !== main;
  const hideMain = !!opts.skipMainWhenDef && showDef;
  const seen = new Set([String(term.en || '').toLowerCase()]);
  const rel = [];
  for (const tok of String(term.usage || '').split(/(<[^>]+>)/)) {
    if (tok.startsWith('<')) continue;
    for (const m of findTermMatches(tok, termMap)) {
      const k = m.term.en.toLowerCase();
      if (seen.has(k)) continue;
      seen.add(k); rel.push(m.term);
    }
  }
  const extras = termExtrasHtml(term);
  if (!main && !showDef && !rel.length && !extras) return '';
  return `<div class="fc-meaning${hideMain ? ' fc-meaning-nomain' : ''}" dir="rtl" aria-label="معنی فارسی">
      ${main && !hideMain ? `<div class="fc-meaning-main">${term.senseLabel ? `<span class="fc-sense-label">(${esc(term.senseLabel)})</span> ` : ''}${esc(main)}</div>` : ''}
      ${showDef ? `<div class="fc-meaning-def"><span class="fc-meaning-def-label">تعریف:</span> ${esc(def)}</div>` : ''}
      ${rel.map(t => `<div class="fc-meaning-rel"><bdi dir="ltr" class="ltr-run">${esc(t.en)}</bdi><span>${esc(t.fa)}</span></div>`).join('')}
      ${extras}
    </div>`;
}

// V6.5.0 (درس‌های JSON): فیلدهای اختیاری اصطلاح — مخفف، نام‌ها/معادل‌های دیگر، جمع، صورت‌ها و معنی‌های دیگر. فقط اگر در داده باشند.
function termExtrasHtml(term) {
  const group = (label, vals, ltr = true) => {
    // مخفف می‌تواند شیء {short, full} باشد
    const v = (Array.isArray(vals) ? vals : [vals]).map(x => (x?.short ? [x.short, x.full].filter(Boolean).join(' — ') : x)).filter(x => x != null && String(x).trim() !== '');
    return v.length ? `<span class="fc-x"><b>${label}</b> ${v.map(x => (ltr ? `<bdi dir="ltr" class="ltr-run">${esc(x)}</bdi>` : `<span>${esc(x)}</span>`)).join('، ')}</span>` : '';
  };
  const line = [
    group('مخفف', term.abbr), group('نام‌های دیگر', term.aliases), group('معادل‌های دیگر', term.faAliases, false),
    group('جمع', term.plural), group('صورت‌ها', [...(term.forms || []), ...(term.variants || [])]),
  ].filter(Boolean).join('');
  const senses = (term.moreSenses || []).map(m => `<div class="fc-sense"><b>${esc(m.label || '')}</b> ${esc(m.fa || '')}${m.definition ? ` — ${esc(m.definition)}` : ''}</div>`).join('');
  return (line ? `<div class="fc-extras">${line}</div>` : '') + senses;
}

function wrapUsage(usage, dict, termMap, currentTermEn, currentTermFa, currentContextMeaning) {
  const tokens = usage.split(/(<[^>]+>)/);
  return tokens.map(tok => {
    if (tok.startsWith('<')) return tok;
    const filtered = findTermMatches(tok, termMap);
    const placeholders = [];
    let result = '';
    let pos = 0;
    for (const m of filtered) {
      result += tok.slice(pos, m.start);
      const isCurrent = m.term.en.toLowerCase() === (currentTermEn || '').toLowerCase();
      const meaning = isCurrent ? (currentContextMeaning || currentTermFa || m.term.fa) : m.term.fa;
      const inner = `<div class="tooltip-section context">${esc(meaning)}</div>`;
      const idx = placeholders.length;
      placeholders.push({ text: m.text, termEn: m.term.en, inner });
      result += `\u0001T${idx}\u0001`;
      pos = m.end;
    }
    result += tok.slice(pos);
    result = result.split(/(\s+|[.,;:!?()"—-])/).map(w => {
      if (!w || /^\s+$/.test(w) || /^[.,;:!?()"—-]$/.test(w)) return w;
      if (/^\u0001T\d+\u0001$/.test(w)) return w;
      if (w.startsWith('&') || !/[\p{L}\p{N}]/u.test(w)) return w;   // نیم‌نویسه‌ی HTML (&nbsp …) و توکن‌های بدون حرف/رقم دست نمی‌خورند
      const pron = w.replace(/[^a-zA-Z]/g, '');
      const clean = w.toLowerCase().replace(/[^a-z-]/g, '');
      const literal = clean ? (dict[clean] || GENERAL_DICT[clean]) : '';
      // V6.4.7.1 (بند ۵): کلمه‌ای که معنی ثبت‌شده ندارد هم span می‌شود تا کلیک رویش کارت را نچرخاند (فقط بدون tooltip)
      if (!literal) return `<span class="plain-word no-meaning" data-pronounce="${esc(pron)}">${w}</span>`;
      const inner = `<div class="tooltip-section literal">${esc(literal)}</div>`;
      return `<span class="plain-word" data-tip="${esc(inner)}" data-pronounce="${esc(pron)}">${w}</span>`;
    }).join('');
    for (let i = 0; i < placeholders.length; i++) {
      const ph = placeholders[i];
      const span = `<span class="tooltip-target" data-tip="${esc(ph.inner)}" data-pronounce="${esc(ph.termEn)}">${ph.text}</span>`;
      result = result.replace(`\u0001T${i}\u0001`, () => span);   // تابع: متن ممکن است $& داشته باشد
    }
    return result;
  }).join('');
}

function wrapStory(html, dict) {
  const termMap = buildTermMap();
  const tokens = html.split(/(<[^>]+>)/);
  return tokens.map(tok => {
    if (tok.startsWith('<')) return tok;
    const filtered = findTermMatches(tok, termMap);
    const placeholders = [];
    let result = '';
    let pos = 0;
    for (const m of filtered) {
      result += tok.slice(pos, m.start);
      const inner = `<div class="tooltip-section context">${esc(m.term.fa)}</div>`;
      const idx = placeholders.length;
      placeholders.push({ text: m.text, termEn: m.term.en, inner });
      result += `\u0001T${idx}\u0001`;
      pos = m.end;
    }
    result += tok.slice(pos);
    result = result.split(/(\s+|[.,;:!?()"—])/).map(w => {
      if (!w || /^\s+$/.test(w) || /^[.,;:!?()"—]$/.test(w)) return w;
      if (/^\u0001T\d+\u0001$/.test(w)) return w;
      const clean = w.toLowerCase().replace(/[^a-z-]/g, '');
      if (!clean) return w;
      const literal = dict[clean] || GENERAL_DICT[clean];
      if (!literal) return w;
      const inner = `<div class="tooltip-section literal">${esc(literal)}</div>`;
      const pron = w.replace(/[^a-zA-Z]/g, '');
      return `<span class="plain-word" data-tip="${esc(inner)}" data-pronounce="${esc(pron)}">${w}</span>`;
    }).join('');
    for (let i = 0; i < placeholders.length; i++) {
      const ph = placeholders[i];
      const span = `<span class="tooltip-target" data-tip="${esc(ph.inner)}" data-pronounce="${esc(ph.termEn)}">${ph.text}</span>`;
      result = result.replace(`\u0001T${i}\u0001`, () => span);   // تابع: متن ممکن است $& داشته باشد
    }
    return result;
  }).join('');
}

function buildTermMap() {
  const map = new Map();
  currentTerms().forEach(t => map.set(t.en.toLowerCase(), { en: t.en, fa: t.fa }));
  return map;
}

// ============ RENDER: Drawer (v5: no home, no progress, no close X) ============
const { renderBottomNav, renderDrawer, renderTopbar } = createShellNav({ LESSON_VIEWS, appState, esc, findSub, ic });

// ============ BOTTOM NAV (v5: home left, more right) ============
// (بدنه‌ی منوی پایین — renderBottomNav — در features/shell-nav.js است؛ از createShellNav(...) در بخش «RENDER: Drawer» بالا می‌آید)

// ============ PERSIAN CALENDAR ============
const { renderCalendar } = createPersianCalendar({ esc, localDateStr });

// ============ HOME ============
const { renderHome } = createHomePage({ appState, backupBannerHtml: (...a) => backupBannerHtml(...a), countDueToday, esc, getModels, getStudyState, homeUi, ic, statsUi });

// ============ ALL COURSES ============
const { renderAllCourses } = createAllCourses({ esc, getModels, getStudyState, shownCourses });


// ============ PROGRESS ============
const { renderProgress } = createProgressPage({ appState, computeAchievements, computeStreak, countDueToday, currentTerms, esc, getActiveDays, getAllMastery, ic, renderCalendar, statsUi });

// ============ SESSION BAR ============
const { renderSessionBar, refreshSessionBar, bindSessionBarEvents } = createSessionBar({ $$, appState, currentTopicInfo, esc, getSessionProgress, getStudyState, ic });

// ============ CARD ============
const { renderCard } = createCard({ buildTermMap, esc, fcToolsHtml: (...a) => fcToolsHtml(...a), fmtDate, ic, termMeaningHtml, wrapUsage });

// ============ FLASHCARD ============
// (بدنه‌ی Flashcard در features/flashcard.js است؛ از createFlashcard(...) پایین‌تر، بعد از createTermFull، می‌آید)

// کارت کامل اصطلاح (باز شدن از فهرست)
const { openTermFull, closeTermFull, isTermFullFor } = createTermFull({ appState, esc, ic, forceSpeak, getState, updateState, renderCard, factsView, closeFcPills: (...a) => closeFcPills(...a) });

const { setStudyMode, fcToolsHtml, closeFcPills, termHeadInner, showTermInList, openPendingTerm, renderStudy, bindFlashcardEvents, startReviewQueue, flipCurrentCard, nextCard, prevCard, toggleHardForCurrentCard } = createFlashcard({ SESSION_SIZE, appState, buildTermMap, currentTopicInfo, esc, factsView, getAllStates, getDueTerms, getMastery, getState, getStudyState, ic, logActivity, markCardStudied, openTermFull, putMastery, recordTermStudy, refreshSessionBar, render: (...a) => render(...a), renderEmptyState, renderSessionBar, sessLbl, sessionOfTerm, termMeaningHtml, termsOfSession, tk, toast, updateState, wrapUsage });

// ============ QUIZ ============
// (بدنه‌ی renderQuiz در features/quiz.js است؛ از createQuiz(...) در بخش «صفحه‌ی شروع آزمون» پایین‌تر می‌آید)

// ============ V6.5.4.11: صفحه‌ی شروع آزمون — سه Dropdown اختصاصیِ زنجیره‌ای (درس ← مبحث ← جلسه) ============
const { renderQuiz, updateQuizSessionStatus } = createQuiz({ $, appState, currentTerms, esc, fmtTime, getNumSessions, getSessionProgress, ic, loadLesson, quizElapsed: (...a) => quizElapsed(...a), renderEmptyState, sessLbl, shuffle, termsOfSession });

// ============ STORIES ============
const { renderStories } = createStories({ appState, currentStories, currentTerms, esc, renderEmptyState, wrapStory });

// ============ HARD / PROBLEM ============
const { renderHardOrProblem } = createHardProblem({ appState, currentTerms, getAllStates, renderCard, renderEmptyState, tk });

// ============ SEARCH ============
const { renderSearch, runSearch, bindSearchInputs } = createSearch({ $, $$, appState, bindCardActions: (...a) => bindCardActions(...a), currentTerms, db, esc, factsView, getAllStates, getNumSessions, renderCard, renderEmptyState, searchFacts, sessLbl, termSessionNum, tk });

// ============ CHARTS ============
const { renderCharts, drawCharts } = createCharts({ appState, db, esc, getNumSessions, pctFa, sessLbl });

// ============ AI CHAT — فراخوانی createAIChat ============
// ⚠️ پیش از SETTINGS و COMMAND PALETTE: createSettings مقدار currentAiMode و createCommandPalette مقدار openChatPanel را هنگام فراخوانی می‌گیرند (خطر TDZ). بدنه در features/ai-chat.js است.
const { apiBase, askModel, buildAIContext, currentAiMode, openChatPanel, sendPendingReports, testApiKey, toggleChatPanel, updateFab } = createAIChat({ $, $$, aiAddChat, aiClearChat, aiGet, aiGetAllChat, aiSet, API_URL, appState, closeModal, computeAchievements, computeLessonProgress, computeStreak, contentDeps, countDueToday, currentTerms, DEV_MODE, esc, findSub, getAllMastery, getAllStates, getDueTerms, ic, logActivity, MODEL_FALLBACK, openModalWithFocus, shownCourses, showStatus: (...a) => showStatus(...a), tk, updateState });

// ============ SETTINGS ============
// ============ حریم خصوصی و سلب مسئولیت (۱۴) ============
const { renderPrivacy, renderSettings } = createSettings({ aiGet, currentAiMode, esc, ic, resolveMode });

// ============ OFFLINE PREP ============
const { renderDeveloper, bindDeveloperEvents } = createDeveloper({ $, $$, APP_BUILD, APP_VERSION, aiGet, appState, currentAiMode, esc, forceSpeak, ic, logActivity, testApiKey, toast });

// ============ DEVELOPER ============
// (بدنه‌ی صفحه‌ی توسعه‌دهنده — renderDeveloper، renderLogs، bindDeveloperEvents، runTest — در features/developer.js است؛ از createDeveloper(...) زیر بنر «OFFLINE PREP» بالا می‌آید)

// ============ AI CHAT ============
// (بدنه‌ی چت هوشمند — buildAIContext، حالت AI، confirmToolAction، executeTool، sendChat و رندر چت — در features/ai-chat.js است؛ از createAIChat(...) در بخش «AI CHAT — فراخوانی» پیش از SETTINGS بالا می‌آید)

// ============ RENDER DISPATCHER ============
// (بدنه‌ی رندر صفحه‌ها — حفظ اسکرول، render، postRender، renderContentByView — در features/renderer.js است؛ از createRenderer(...) در بخش «ROUTE HANDLER» پایین‌تر، بعد از createEvents، می‌آید)

// ============ SEARCH DEBOUNCE ============
// (بدنه‌ی جستجوی تأخیری — searchDebounceTimer و bindSearchInputs — در features/search.js است؛ از createSearch(...) در بخش SEARCH بالا می‌آید)

// ============ CARD ACTIONS ============
// (بدنه‌ی speakTextFor و bindCardActions در features/events.js است؛ از createEvents(...) پایین‌تر، بعد از createHelp، می‌آید)

// ============ ONLINE STATUS ============
function updateOnlineStatus() {
  const badge = $('#offlineBadge');
  if (!badge) return;
  badge.classList.toggle('show', !navigator.onLine);
}

// ============ DRAWER HELPERS ============
let drawerTrapRelease = null;

function setDrawerOpen(open) {
  appState.drawerOpen = open;
  const drawer = $('.drawer');
  const overlay = $('#drawerOverlay');
  if (open) {
    drawer?.classList.add('open');
    overlay?.classList.add('show');
    if (!drawerTrapRelease && drawer) {
      drawerTrapRelease = createFocusTrap(drawer);
    }
  } else {
    drawer?.classList.remove('open');
    overlay?.classList.remove('show');
    if (drawerTrapRelease) { drawerTrapRelease(); drawerTrapRelease = null; }
  }
}

// ============ MODAL HELPERS ============
let modalTrapRelease = null;
let modalOnClose = null;   // هر راهِ بستن (دکمه، پس‌زمینه، Esc، برگشت) از closeModal می‌گذرد و همین را صدا می‌زند

function openModalWithFocus(overlay, initialFocus, onClose) {
  const replaced = modalOnClose; modalOnClose = onClose || null; replaced?.();
  overlay.classList.add('show');
  modalTrapRelease = createFocusTrap(overlay.querySelector('.modal'), { initialFocus });
}

function closeModal() {
  const overlay = $('#modalOverlay');
  if (!overlay) return;
  overlay.classList.remove('show');
  if (modalTrapRelease) { modalTrapRelease(); modalTrapRelease = null; }
  const done = modalOnClose; modalOnClose = null; done?.();
}

// ============ SESSION HELPERS ============
// (بدنه‌ی clearSession در features/quiz-logic.js است؛ از createQuizLogic(...) در بخش «QUIZ LOGIC» پایین‌تر می‌آید)

// ============ EVENTS ============
// (بدنه‌ی bindEvents، fillDataHealth، backupBannerHtml، showStatus و openLesson در features/events.js است؛ از createEvents(...) پایین‌تر، بعد از createHelp، می‌آید)

// ============ QUIZ LOGIC ============
// (بدنه‌ی منطق آزمون — clearSession، startQuiz، ثانیه‌شمار، finalizeSession، پایان/خروج/لغو، ثبت و نمایش پاسخ و دو listener روی document — در features/quiz-logic.js است؛ دو listener همین‌جا هنگام فراخوانی ثبت می‌شوند)
const { clearSession, cancelCurrentQuiz, startQuiz, endCurrentQuiz, exitCurrentQuiz, paintAnswerUi, finalizeSession, quizElapsed, purgeDraftRounds } = createQuizLogic({ $, $$, appState, fmtTime, getAllViewedTerms, getMastery, getSessionProgress, getState, localDateStr, logActivity, PASS_THRESHOLD, putMastery, render: (...a) => render(...a), shuffle, termsOfSession, toast, updateSessionProgress, updateState });

// ============ EXPORT / IMPORT ============
const { exportJSON, exportXLSX, importJSON } = createExportImport({ APP_VERSION, aiGet, appState, factsView, getModels, invalidateStudy, logActivity, render: (...a) => render(...a), runTermMigration, toast });

// ============ CHAT PANEL ============
// (بدنه‌ی پنل چت — toggleChatPanel، openChatPanel، bindChatEvents، updateFab — در features/ai-chat.js است؛ از createAIChat(...) در بخش «AI CHAT — فراخوانی» پیش از SETTINGS بالا می‌آید)

// ============ COMMAND PALETTE ============
const { openPalette, closePalette } = createCommandPalette({ $, $$, ic, esc, toast, appState, render: (...a) => render(...a), toggleTheme, toggleTTS, currentTerms, termSessionNum, factsView, shownCourses, searchFacts, openChatPanel, cancelCurrentQuiz: (...a) => cancelCurrentQuiz(...a), openLesson: (...a) => openLesson(...a), exportJSON });

// ============ ONBOARDING ============
const { checkOnboarding } = createOnboarding({ $, ic, aiGet, aiSet, isIosNotInstalled, openModalWithFocus, closeModal });

// ============ HELP (راهنما) ============
const { showHelpModal } = createHelp({ $, closeModal, esc, ic, openModalWithFocus });

// ============ EVENTS — فراخوانی ============
const { bindEvents, openLesson, bindCardActions, backupBannerHtml, showStatus } = createEvents({ $, $$, aiSet, apiBase, appState, askModel, bindFlashcardEvents, bindSearchInputs, bindSessionBarEvents, buildAIContext, cancelCurrentQuiz, clearSession, currentAiMode, drawCharts, endCurrentQuiz, exitCurrentQuiz, exportJSON, exportXLSX, factsView, findSub, forceSpeak, getNumSessions, getState, getStudyState, ic, importJSON, loadLesson, logActivity, openTermFull, recordTermStudy, refreshSessionBar, render: (...a) => render(...a), sendPendingReports, setDrawerOpen, setStudyMode, showHelpModal, shownCourses, startQuiz, startReviewQueue, termHeadInner, testApiKey, toast, toggleTTS, toggleTheme, updateFab, updateQuizSessionStatus, updateState });

// ============ ROUTE HANDLER ============
const { renderProfile } = createProfile({ aiSet, esc, getProfile, ic, toast });
const { render, handleRouteChange } = createRenderer({ $, LESSON_VIEWS, appState, bindDeveloperEvents, bindEvents, cancelCurrentQuiz, clearSession, closeTermFull, courseWindow, drawCharts, esc, factsView, findSub, getModels, homeUi, ic, isTermFullFor, openLesson, openPendingTerm, paintAnswerUi, renderAllCourses, renderBottomNav, renderCharts, renderDeveloper, renderDrawer, renderEmptyState, renderHardOrProblem, renderHome, renderPrivacy, renderProfile, renderProgress, renderQuiz, renderSearch, renderSettings, renderStories, renderStudy, renderTopbar, runSearch, shownCourses, statsUi, toast, updateOnlineStatus });

// ============ UPDATE BANNER ============
function showUpdateBanner(onApply) {
  const banner = document.getElementById('updateBanner');
  const btn = document.getElementById('updateNow');
  if (!banner || !btn) return;
  btn.onclick = onApply;
  banner.classList.add('show');
}
function hideUpdateBanner() {
  document.getElementById('updateBanner')?.classList.remove('show');
}

// ============ GLOBAL KEYBOARD SHORTCUTS ============
document.addEventListener('keydown', (e) => {
  if (appState.view !== 'study' || appState.studyMode !== 'flashcard') return;
  if (e.target.matches('input, textarea, select, [contenteditable="true"]')) return;
  if (document.getElementById('paletteOverlay')) return;
  if (document.getElementById('modalOverlay')?.classList.contains('show')) return;

  if (e.key === ' ' && e.target.closest?.('[data-fc-tools]')) return;   // V6.4.4: Space روی آیکون کارت = کلیک همان آیکون
  if (e.key === 'Escape' && document.querySelector('.fc-pill[aria-expanded="true"]')) { closeFcPills(); return; }
  if (e.key !== 'Escape' && !document.querySelector('.flashcard')) return;   // V6.4.7.11: وقتی فلش‌کارتی نمایش داده نمی‌شود، میانبرهای کارت کاری نکنند
  if (e.key === ' ') {
    e.preventDefault();
    flipCurrentCard();
  } else if (e.key === 'ArrowRight') {   // V6.5.4.7: صفحه راست‌به‌چپ است؛ دکمه‌ی «قبلی» سمت راست و «بعدی» سمت چپ است، پس کلیدها هم‌جهت با دکمه‌ها شدند
    e.preventDefault();
    prevCard();
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault();
    if (appState.cardFlipped) nextCard();
  } else if (e.key === 'h' || e.key === 'H') {
    toggleHardForCurrentCard();
  } else if (e.key === 'Escape') {
    if ($('#chatPanel')?.classList.contains('open') || appState.drawerOpen) return;   // Esc همان لایه را می‌بندد
    setStudyMode('list');
  }
});

// ============ MIGRATION: کلید پایدار اصطلاح (B9) ============
async function prefillTermMaps() {
  for (const c of COURSES) for (const s of c.subs) {
    if (termMaps.has(s.id) || (!DEV_MODE && (s.status || 'ready') === 'hidden')) continue;
    try { registerTerms(s.id, (await loadLessonContent(s, contentDeps)).terms); } catch (e) { if (e?.code !== 'empty') console.warn('prefill failed', s.id, e); }
  }
}
async function runTermMigration() {
  try {
    await prefillTermMaps();
    const r = await migrateTermKeysOnce(db, termMaps);
    if (!r.skipped) await logActivity('migration_term_ids', { migrated: r.migrated, orphans: r.orphans });
    if (r.orphans) console.warn(`migration: ${r.orphans} ردیف بدون اصطلاح متناظر (نگه داشته شد)`);
    // V6.5.1: قالب شناسه‌ی اصطلاح‌ها عوض شده (مثلاً physio1: PY1-T001 ← T-PY1-001)؟ پیشرفت را با واژه‌ی انگلیسی به شناسه‌ی فعلی ببر
    const k = await reKeyToCurrentIds(db, termMaps);
    if (!k.skipped && (k.moved || k.conflicts)) { await logActivity('migration_term_id_format', { moved: k.moved, conflicts: k.conflicts }); if (k.conflicts) console.warn(`migration: ${k.conflicts} ردیف کلید جدید از قبل داشت (بازنویسی نشد)`); }
  } catch (e) { console.error('term migration failed — داده دست‌نخورده ماند', e); }
}

// ============ INIT ============
async function init() {
  try {
    initTTS();
    const savedTheme = localStorage.getItem('vet-theme');
    if (savedTheme) appState.theme = savedTheme;
    document.documentElement.setAttribute('data-theme', appState.theme);
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) themeMeta.content = appState.theme === 'dark' ? '#070615' : '#f4f5fb';

    appState.studyMode = localStorage.getItem('vet-study-mode') === 'list' ? 'list' : 'flashcard';
    appState.sidebarCollapsed = localStorage.getItem('vet-sidebar-collapsed') === 'true';

    await runTermMigration();
    try { await purgeDraftRounds(); } catch (e) { console.warn('draft rounds cleanup failed', e); }
    try { appState.curriculum = (await aiGet('curriculum')) || 'default'; } catch {}
    try { const ms = await getModels(); const r = await migrateStudyModelOnce(db, ms); if (r.migrated) console.info('study model migrated', r); } catch (e) { console.warn('study migration failed', e); }
    // V6.5.3: چینش جلسه‌ها عوض شده؟ (جلسه‌های چکیده‌ی بدون سطح، فیزیولوژی ۱ یک مبحث) ← جلسه‌هایی که همه‌ی چکیده‌هایشان قبلاً مطالعه شده کامل ثبت می‌شوند
    try { const ms = await getModels(); const r = await reconcileOnLayoutChange(db, ms); if (r.reconciled) { invalidateStudy(); console.info('session layout reconciled', r); } } catch (e) { console.warn('session layout reconcile failed', e); }
    // ارقام فارسی، ترجیح حرکت، Dropdown و ماژول‌های رابط (یک‌بار)
    document.documentElement.style.cssText += liquidCssVars();
    startLiquidWaves();   // V6.4.7: سطح آبِ فیزیکی در لبه‌ی نوارهای مایع (core/liquid-wave.js)
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const applyMotion = () => { document.documentElement.dataset.motion = mq?.matches ? 'reduce' : 'full'; if (mq?.matches) homeUi.stopCarousel(); else if (appState.view === 'home') homeUi.restartCarousel(); };
    applyMotion(); mq?.addEventListener?.('change', applyMotion);
    bindDropdowns(); courseWindow.bind(); statsUi.bindGoals();
    installDigitizer(document.body);
    sendPendingReports();
    window.addEventListener('online', () => sendPendingReports());
    await logActivity('app_open', { version: APP_VERSION });
    requestPersist().then(r => { if (r.supported && !r.persisted) console.warn('storage not persisted — remind user to back up'); });

    if (!location.hash || location.hash === '#') {
      history.replaceState(null, '', location.pathname + '#/');
    }

    initOverlayBack();   // V6.5.4.5 (بند ۱۲): Back پنجره‌ی باز را می‌بندد
    onRouteChange(handleRouteChange);

    await handleRouteChange();

    await updateFab();

    const fab = document.getElementById('chatFab');
    if (fab) fab.addEventListener('click', () => toggleChatPanel());

    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);
    updateOnlineStatus();

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openPalette();
        return;
      }
      if (e.key === 'Escape') {
        if (document.getElementById('paletteOverlay')) { closePalette(); return; }
        const overlay = $('#modalOverlay');
        if (overlay?.classList.contains('show')) { closeModal(); return; }
        const chatPanel = $('#chatPanel');
        if (chatPanel?.classList.contains('open')) {
          chatPanel.classList.remove('open', 'fullscreen');
          $('#chatFab')?.classList.remove('active');
          appState.chatFullscreen = false;
          return;
        }
        if (appState.drawerOpen) { setDrawerOpen(false); return; }
      }
    });

    setTimeout(() => { checkOnboarding(); }, 400);
  
    if ('serviceWorker' in navigator) {
      const hadController = !!navigator.serviceWorker.controller;
      let refreshing = false;

      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (refreshing || !hadController) return;
        refreshing = true;
        location.reload();
      });

      try {
        const reg = await navigator.serviceWorker.register('./sw.js');

        const promptUpdate = (worker) => {
          if (!worker) return;
          showUpdateBanner(() => {
            worker.postMessage({ type: 'SKIP_WAITING' });
            hideUpdateBanner();
          });
        };

        if (reg.waiting && navigator.serviceWorker.controller) {
          promptUpdate(reg.waiting);
        }

        reg.addEventListener('updatefound', () => {
          const newWorker = reg.installing;
          newWorker?.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              promptUpdate(newWorker);
            }
          });
        });
      } catch (e) { /* silent */ }
    }

    document.getElementById('updateDismiss')?.addEventListener('click', hideUpdateBanner);
  } catch (e) {
    console.error('init failed', e);
    const appEl = document.getElementById('app');
    if (appEl) {
      appEl.innerHTML = `<div style="padding:40px;text-align:center;color:var(--text);font-family:'Vazirmatn',sans-serif">
        <h2 style="margin-bottom:16px">خطا در راه‌اندازی</h2>
        <pre style="direction:ltr;text-align:left;white-space:pre-wrap;font-size:12px;color:var(--text-3);max-width:600px;margin:0 auto;background:var(--bg-2);padding:16px;border-radius:12px;overflow:auto">${esc(e.message)}\n${esc(e.stack || '')}</pre>
      </div>`;
    }
  }
}

init();