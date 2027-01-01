// ============================================================
// features/ai-chat.js — چت هوشمند (دستیار AI): زمینه‌ی مدل، حالت AI، ابزارهای agent، sendChat و پنل چت؛ استخراج‌شده از app.js در V6.5.4.31 (فاز ۳، جابه‌جایی خالص)
// ============================================================
// فهرست بخش‌ها (به ترتیب در بدنه):
//   ۱) AI CHAT: buildAIContext (زمینه‌ی متنی برای «خلاصه‌ی هوشمند» خانه)
//   ۲) v6: حالت AI (توکن وِت | کلید شخصی | هیچ): apiBase، currentAiMode، askModel، sendPendingReports، lessonsForSearch، testApiKey
//   ۳) v5: confirm helper: confirmToolAction (پنجره‌ی تأیید ابزارهای تغییردهنده)
//   ۴) v5: executeTool: getDueFactsList، executeTool (همه‌ی ابزارهای agent)
//   ۵) v5: sendChat with agentic loop: localAnswer، sendChat، appendBubble، removeBubble، renderChatPanel، renderChatSetup، bindChatSetupEvents، loadChatIntoPanel
//   ۶) CHAT PANEL (بلوک جدا در app.js): toggleChatPanel، openChatPanel، bindChatEvents، updateFab
//
// نکته‌ی جابه‌جایی: بدنه (۴۷۳ خط از `async function buildAIContext` تا پایان `loadChatIntoPanel` — با بنرهای فرعی «v6: حالت AI»، «v5: confirm helper»، «v5: executeTool»، «v5: sendChat» داخل خودش — یک خط خالی، و ۴۷ خط از `toggleChatPanel` تا پایان `updateFab`)
// عیناً همان متن دو بلوک app.js است؛ عمداً بدون ویرایش و بدون تورفتگی اضافه نگه داشته شده تا بایت‌به‌بایت قابل مقایسه بماند.
// دو بلوک جدا بودند (۲۴۶۰–۲۹۳۲ و ۳۸۴۰–۳۸۸۶ در V6.5.4.30)؛ اینجا پشت‌سرهم آمده‌اند (بنرهای AI CHAT و CHAT PANEL در app.js ماندند).
// وابستگی‌ها: ۲۱ مورد مستقیم import (ai-client، agent-tools، fact-srs، content/search، content/loader، srs، markdown، core/db)
//   و ۳۰ مورد از app.js با createAIChat(ctx) (الگوی features/charts.js)؛ هیچ‌کدام بازتخصیص ندارند
//   (`$ $$ API_URL DEV_MODE MODEL_FALLBACK appState contentDeps esc findSub ic shownCourses tk` ثابت‌اند؛ بقیه اعلان تابع‌اند و hoist می‌شوند).
// خروجی به بیرون: { apiBase, askModel, buildAIContext, currentAiMode, openChatPanel, sendPendingReports, testApiKey, toggleChatPanel, updateFab }
//   currentAiMode ← createSettings (مقدار eager) و Developer و EVENTS؛ openChatPanel ← createCommandPalette (eager)؛
//   testApiKey ← Developer و EVENTS؛ buildAIContext/askModel ← «خلاصه‌ی هوشمند» در EVENTS؛ apiBase ← EVENTS (ذخیره‌ی توکن)؛
//   updateFab ← EVENTS و INIT؛ sendPendingReports ← EVENTS و INIT؛ toggleChatPanel ← INIT (کلیک #chatFab).
// ⚠️ ترتیب فراخوانی (TDZ): چون createSettings و createCommandPalette مقدار currentAiMode و openChatPanel را هنگام فراخوانی می‌گیرند،
//   createAIChat باید در app.js **پیش از** آن دو فراخوانی شود (بخش «AI CHAT — فراخوانی» پیش از SETTINGS).
// state مشترک: ندارد (appState.chatFullscreen را همین ماژول می‌نویسد؛ `let` سطح‌بالا ندارد). Listenerها: ۱۴ مورد، همه روی عناصر پنل
//   و پنجره‌ی تأیید؛ هیچ listener سطح ماژول/سراسری ندارد.
// ============================================================

import { resolveMode, chatCompletion, runAgent, matchLocalIntent, matchSimpleIntent, formatLocalAnswer, flushOutbox, fetchMe, AiError, AI_ERRORS, systemPromptFor } from '../core/ai-client.js';
import { toolsForMessages } from '../core/agent-tools.js';
import { countDueFactsToday, loadFactMaps, counters as factCounters, toggleHard as toggleFactHard, isFactDue } from '../core/fact-srs.js';
import { searchContent, getContent } from '../content/search.js';
import { loadLessonContent } from '../content/loader.js';
import { masteryLevel } from '../core/srs.js';
import { renderMarkdown } from '../ui/markdown.js';
import { db } from '../core/db.js';
import { passedGateCount } from '../core/progress.js';

export function createAIChat(ctx) {
  const { $, $$, aiAddChat, aiClearChat, aiGet, aiGetAllChat, aiSet, API_URL, appState, closeModal, computeAchievements, computeLessonProgress, computeStreak, contentDeps, countDueToday, currentTerms, DEV_MODE, esc, findSub, getAllMastery, getAllStates, getDueTerms, ic, logActivity, MODEL_FALLBACK, openModalWithFocus, shownCourses, showStatus, tk, updateState } = ctx;
async function buildAIContext(question) {
  const q = question.toLowerCase();
  const terms = currentTerms();
  const states = await getAllStates();
  const map = {}; states.forEach(s => map[s.key] = s);
  const info = appState.currentSub ? findSub(appState.currentSub) : null;
  for (const t of terms) {
    if (q.includes(t.en.toLowerCase()) || q.includes(t.fa)) {
      const s = map[tk(appState.currentSub, t.en)] || {};
      const wrongs = await db.answers.where({ subId: appState.currentSub, termEn: t.en }).toArray();
      const wrongList = wrongs.filter(a => !a.correct).slice(-5);
      const wrongInfo = wrongList.length ? `\nاشتباهات اخیر کاربر:\n${wrongList.map(a => `  - نوشت: "${a.userAnswer || '—'}" | درست: "${a.expectedAnswer || t.en}"`).join('\n')}` : '';
      return `اصطلاح: ${t.en}\nمعنی: ${t.fa}\nمرور: ${s.reviewCount || 0}\nسخت: ${s.isHard ? 'بله' : 'خیر'}\nمشکل‌دار: ${s.isProblem ? 'بله' : 'خیر'}${wrongInfo}`;
    }
  }
  if (/سخت/.test(q)) {
    const list = terms.filter(t => map[tk(appState.currentSub, t.en)]?.isHard);
    return `اصطلاحات سخت (${list.length}):\n${list.map(t => `- ${t.en} (${t.fa})`).join('\n')}`;
  }
  if (/مشکل/.test(q)) {
    const list = terms.filter(t => map[tk(appState.currentSub, t.en)]?.isProblem);
    return `اصطلاحات مشکل‌دار (${list.length}):\n${list.map(t => `- ${t.en} (${t.fa})`).join('\n')}`;
  }
  if (/آمار|پیشرفت|درصد|چند/.test(q)) {
    const sessions = (await db.sessions.where({ subId: appState.currentSub }).toArray()).filter(s => s.endTime);
    const allMastery = await getAllMastery(appState.currentSub);
    const consolidated = allMastery.filter(m => m.interval >= 7).length;
    const hardN = terms.filter(t => map[tk(appState.currentSub, t.en)]?.isHard).length;
    const probN = terms.filter(t => map[tk(appState.currentSub, t.en)]?.isProblem).length;
    let out = `درس: ${info ? info.sub.name : 'نامشخص'}\nکل: ${terms.length}\nتثبیت‌شده: ${consolidated}\nسخت: ${hardN}\nمشکل‌دار: ${probN}\nدور آزمون‌ها: ${sessions.length}\n`;
    const labels = { gate1: 'گیت ۱', gate2: 'گیت ۲', gate3: 'گیت ۳', bidirectional: 'دوطرفه' };
    for (const m of ['gate1', 'gate2', 'gate3', 'bidirectional']) {
      const ms = sessions.filter(s => s.mode === m);
      if (ms.length) {
        const bySession = {};
        for (const s of ms) {
          const k = s.sessionNum === 'all-viewed' ? 'all' : (s.sessionNum ?? 0);
          if (!bySession[k]) bySession[k] = [];
          bySession[k].push(s);
        }
        out += `\n${labels[m]}:\n`;
        for (const [sess, list] of Object.entries(bySession)) {
          list.sort((a, b) => (a.round || 1) - (b.round || 1));
          const sessLabel = sess === 'all' ? 'همه جلسات' : `جلسه ${parseInt(sess) + 1}`;
          out += `  ${sessLabel}: ${list.map(s => `دور ${s.round || 1} (${s.correctCount}/${s.totalQuestions})`).join(' | ')}\n`;
        }
      }
    }
    return out;
  }
  if (info) {
    const subStates = (await getAllStates()).filter(s => s.subId === appState.currentSub);
    const consolidated = subStates.filter(s => passedGateCount(s) >= 3).length;
    return `درس: ${info.sub.name}\nکل: ${terms.length}\nتثبیت‌شده: ${consolidated}`;
  }
  return `هنوز درسی انتخاب نشده.`;
}

// ============ v6: حالت AI (توکن وِت | کلید شخصی | هیچ) ============
const apiBase = async () => (await aiGet('api_base')) || '/api';
async function currentAiMode() { return resolveMode({ vetToken: await aiGet('vet_token'), apiKey: await aiGet('api_key') }); }
async function askModel(messages, { tools, model, task } = {}) {
  const mode = await currentAiMode();
  return chatCompletion({ mode, vetToken: await aiGet('vet_token'), apiKey: await aiGet('api_key'), apiBase: await apiBase(), model: model || await aiGet('model') || 'ministral-8b-latest', messages, tools, task, subId: appState.currentSub });
}
async function sendPendingReports() {
  try { const t = await aiGet('vet_token'); if (t && navigator.onLine) return await flushOutbox({ outbox: db.outbox, vetToken: t, apiBase: await apiBase() }); } catch (e) { console.warn('outbox', e); }
}
async function lessonsForSearch(courseId) {
  const out = [];
  const subs = courseId ? [courseId] : [appState.currentSub].filter(Boolean);
  for (const id of subs) {
    if (id === appState.currentSub && appState.lesson) { out.push({ id, terms: appState.lesson.terms, facts: appState.lesson.facts }); continue; }
    const info = findSub(id); if (!info || (!DEV_MODE && (info.sub.status || 'ready') === 'hidden')) continue;
    try { const l = await loadLessonContent(info.sub, contentDeps); out.push({ id, terms: l.terms, facts: l.facts }); } catch {}
  }
  return out;
}

async function testApiKey(key, model) {
  try {
    const r = await fetch(API_URL, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` }, body: JSON.stringify({ model, messages: [{ role: 'user', content: 'سلام' }], max_tokens: 5 }) });
    if (r.status === 200) return { ok: true };
    if (r.status === 401) return { ok: false, error: 'کلید نامعتبر (۴۰۱)' };
    if (r.status === 429) return { ok: false, error: 'محدودیت نرخ (۴۲۹)' };
    if (r.status === 403) return { ok: false, error: 'دسترسی ندارید (۴۰۳)' };
    return { ok: false, error: `خطا ${r.status}` };
  } catch (e) { return { ok: false, error: `شبکه: ${e.message}` }; }
}

// ============ v5: confirm helper ============
function confirmToolAction(message) {
  return new Promise((resolve) => {
    const overlay = $('#modalOverlay');
    overlay.innerHTML = `<div class="modal">
      <div class="modal-title">تایید عملیات</div>
      <div class="modal-sub">${esc(message)}</div>
      <div class="modal-actions">
        <button class="btn" id="toolCancel">لغو</button>
        <button class="btn primary" id="toolConfirm">تایید</button>
      </div>
    </div>`;
    let answer = false;   // فقط «تایید» true می‌کند؛ Esc، برگشت، پس‌زمینه و «لغو» همه یعنی لغو
    openModalWithFocus(overlay, undefined, () => resolve(answer));

    $('#toolConfirm').addEventListener('click', () => { answer = true; closeModal(); });
    $('#toolCancel').addEventListener('click', () => closeModal());
    overlay.onclick = e => { if (e.target === overlay) closeModal(); };
  });
}

// ============ v5: executeTool ============
// مورد ۲۹: فقط اصطلاحی که واقعاً در درس هست علامت می‌خورد؛ شکل اصلی `en` برمی‌گردد تا رکورد دوم ساخته نشود
async function findTerm(subId, termEn) {
  const want = String(termEn).trim().toLowerCase();
  const [lesson] = await lessonsForSearch(subId);
  return (lesson?.terms || []).find(t => t.en.trim().toLowerCase() === want) || null;
}
const noTerm = termEn => ({ error: `اصطلاح «${termEn}» در این درس پیدا نشد` });
async function getDueFactsList(subId) {
  const { mastery } = await loadFactMaps(db, subId); const now = Date.now();
  return (appState.facts?.facts || []).filter(f => { const m = mastery.get(f.id); return isFactDue(m, now); });
}
async function executeTool(name, args) {
  args = args || {};

  switch (name) {
    case 'read_states': {
      let rows;
      if (args.subId) rows = await db.states.where({ subId: args.subId }).toArray();
      else rows = await db.states.toArray();
      const limit = Math.min(args.limit || 50, 500);
      return rows.slice(0, limit);
    }

    case 'read_sessions': {
      let rows;
      if (args.subId) rows = await db.sessions.where({ subId: args.subId }).toArray();
      else rows = await db.sessions.toArray();
      if (args.mode) rows = rows.filter(s => s.mode === args.mode);
      const limit = Math.min(args.limit || 20, 100);
      return rows.slice(0, limit);
    }

    case 'read_answers': {
      let rows;
      if (args.subId) rows = await db.answers.where({ subId: args.subId }).toArray();
      else rows = await db.answers.toArray();
      if (args.termEn) rows = rows.filter(a => a.termEn === args.termEn);
      const limit = Math.min(args.limit || 50, 500);
      return rows.slice(0, limit);
    }

    case 'read_activity': {
      let rows = await db.activity.orderBy('timestamp').reverse().toArray();
      if (args.type) rows = rows.filter(a => a.type === args.type);
      const limit = Math.min(args.limit || 50, 200);
      return rows.slice(0, limit);
    }

    case 'get_hard_terms': {
      const rows = args.subId
        ? await db.states.where({ subId: args.subId }).toArray()
        : await db.states.toArray();
      return rows.filter(s => s.isHard).map(s => ({ subId: s.subId, termEn: s.termEn, reviewCount: s.reviewCount }));
    }

    case 'get_problem_terms': {
      const rows = args.subId
        ? await db.states.where({ subId: args.subId }).toArray()
        : await db.states.toArray();
      return rows.filter(s => s.isProblem).map(s => ({ subId: s.subId, termEn: s.termEn, reviewCount: s.reviewCount }));
    }

    case 'get_streak':
      return { streak: await computeStreak() };

    case 'get_achievements':
      return await computeAchievements();

    case 'get_lesson_progress': {
      if (!args.subId) return { error: 'subId لازم است' };
      const deck = args.deck || 'all'; const out = { subId: args.subId };
      if (deck !== 'facts') out.progress = await computeLessonProgress(args.subId);
      if (deck !== 'terms' && args.subId === appState.currentSub && appState.facts?.facts?.length) {
        const { mastery } = await loadFactMaps(db, args.subId); out.facts = factCounters(appState.facts.facts, mastery);
      }
      return out;
    }

    case 'search_content':
      return searchContent(await lessonsForSearch(args.courseId), args);

    case 'get_content':
      return getContent(await lessonsForSearch(args.courseId), args) ;

    case 'mark_fact_hard': {
      if (!args.subId || !args.factId) return { error: 'subId و factId لازم‌اند' };
      const f = (appState.facts?.facts || []).find(x => x.id === args.factId);
      if (!f || args.subId !== appState.currentSub) return { error: 'چکیده پیدا نشد (درس باید باز باشد)' };
      const want = args.hard !== false;
      const confirmed = await confirmToolAction(`آیا چکیده ${args.factId} را ${want ? 'به عنوان سخت علامت بزنم' : 'از حالت سخت دربیاورم'}؟`);
      if (!confirmed) return { cancelled: true };
      const { states } = await loadFactMaps(db, args.subId);
      if (!!states.get(f.id)?.isHard !== want) await toggleFactHard(db, args.subId, f);
      return { ok: true };
    }

    case 'get_all_courses_summary': {
      const out = [];
      for (const c of shownCourses()) {
        for (const s of c.subs) {
          const progress = await computeLessonProgress(s.id);
          const states = await db.states.where({ subId: s.id }).toArray();
          out.push({
            courseName: c.name,
            subName: s.name,
            subId: s.id,
            progress,
            viewedCount: states.filter(x => x.viewed).length,
            hardCount: states.filter(x => x.isHard).length,
            problemCount: states.filter(x => x.isProblem).length
          });
        }
      }
      return out;
    }

    case 'get_mastery_summary': {
      const subId = args.subId || appState.currentSub;
      if (!subId) return { error: 'subId لازم است' };
      const deck = args.deck || 'all'; const out = { subId };
      if (deck !== 'facts') {
        const all = await getAllMastery(subId);
        const counts = { new: 0, learning: 0, consolidated: 0, mastered: 0, relearning: 0 };
        for (const m of all) counts[masteryLevel(m)]++;
        Object.assign(out, { total: all.length, counts, dueToday: await countDueToday(subId) });
      }
      if (deck !== 'terms') {
        out.facts = { dueToday: await countDueFactsToday(db, subId) };
        if (subId === appState.currentSub && appState.facts?.facts?.length) { const { mastery } = await loadFactMaps(db, subId); out.facts.counters = factCounters(appState.facts.facts, mastery); }
      }
      return out;
    }

    case 'get_due_reviews': {
      const subId = args.subId || appState.currentSub;
      if (!subId) return { error: 'subId لازم است' };
      const deck = args.deck || 'all'; const out = {};
      if (deck !== 'facts') out.terms = (await getDueTerms(subId)).map(t => ({ en: t.en, fa: t.fa }));
      if (deck !== 'terms') out.facts = (subId === appState.currentSub && appState.facts?.facts)
        ? (await getDueFactsList(subId)).map(f => ({ id: f.id, q: f.q })) : { dueToday: await countDueFactsToday(db, subId) };
      return out;
    }

    case 'mark_as_hard': {
      if (!args.subId || !args.termEn) return { error: 'subId و termEn لازم‌اند' };
      const term = await findTerm(args.subId, args.termEn);
      if (!term) return noTerm(args.termEn);
      const confirmed = await confirmToolAction(`آیا «${term.en}» را به عنوان سخت علامت بزنم؟`);
      if (!confirmed) return { cancelled: true };
      await updateState(args.subId, term.en, { isHard: true });
      return { ok: true };
    }

    case 'mark_as_problem': {
      if (!args.subId || !args.termEn) return { error: 'subId و termEn لازم‌اند' };
      const term = await findTerm(args.subId, args.termEn);
      if (!term) return noTerm(args.termEn);
      const confirmed = await confirmToolAction(`آیا «${term.en}» را به عنوان مشکل‌دار علامت بزنم؟`);
      if (!confirmed) return { cancelled: true };
      await updateState(args.subId, term.en, { isProblem: true });
      return { ok: true };
    }

    case 'unmark_term': {
      if (!args.subId || !args.termEn) return { error: 'subId و termEn لازم‌اند' };
      // رکورد بی‌صاحبِ قدیمی (بدون اصطلاح در درس) هم قابل برداشتن بماند
      const found = await findTerm(args.subId, args.termEn);
      const en = found?.en || (await db.states.where({ subId: args.subId }).toArray()).find(s => s.termEn === args.termEn)?.termEn;
      if (!en) return noTerm(args.termEn);
      const confirmed = await confirmToolAction(`علامت‌های «${en}» را حذف کنم؟`);
      if (!confirmed) return { cancelled: true };
      await updateState(args.subId, en, { isHard: false, isProblem: false });
      return { ok: true };
    }

    default:
      return { error: `ابزار ناشناخته: ${name}` };
  }
}

// ============ v5: sendChat with agentic loop ============
async function localAnswer(intent) {
  const subId = appState.currentSub;
  if (intent === 'due_today') {
    const terms = subId ? (await getDueTerms(subId)).length : 0; const facts = subId ? await countDueFactsToday(db, subId) : 0;
    return formatLocalAnswer(intent, { terms, facts });
  }
  if (intent === 'hard_terms') return formatLocalAnswer(intent, { list: (await executeTool('get_hard_terms', subId ? { subId } : {})).map(x => x.termEn) });
  if (intent === 'problem_terms') return formatLocalAnswer(intent, { list: (await executeTool('get_problem_terms', subId ? { subId } : {})).map(x => x.termEn) });
  if (intent === 'progress' && subId) { const m = await executeTool('get_mastery_summary', { subId, deck: 'terms' }); return formatLocalAnswer(intent, { consolidated: (m.counts?.consolidated || 0) + (m.counts?.mastered || 0), total: currentTerms().length || m.total }); }
  return null;
}

async function sendChat(text) {
  const mode = await currentAiMode();
  await aiAddChat('user', text);
  appendBubble('user', text);

  // مورد ۲۸: سؤال ساده اول محلی؛ بدون مدل/شبکه تشخیص آزادتر (۸.۴)
  const simple = matchSimpleIntent(text);
  const intent = simple || matchLocalIntent(text);
  // «موعد امروز» و «پیشرفت» به درسِ باز نیاز دارند؛ بدون آن، مدل جواب بهتری دارد
  const local = simple && (appState.currentSub || simple === 'hard_terms' || simple === 'problem_terms');
  if (intent && (local || mode === 'none' || !navigator.onLine)) {
    const a = await localAnswer(intent);
    if (a) { await aiAddChat('assistant', a); appendBubble('bot', a); return; }
  }
  if (mode === 'none') { appendBubble('error', `${AI_ERRORS.no_mode} از «تنظیمات» وارد کن. جستجوی محلی (Ctrl+K) همیشه کار می‌کند.`); return; }
  if (!navigator.onLine) { appendBubble('error', `${AI_ERRORS.network} جستجوی محلی (Ctrl+K) آفلاین هم کار می‌کند.`); return; }

  const useHistory = await aiGet('use_history') === 'true';
  const loadingId = appendBubble('bot loading', 'در حال فکر کردن...');
  const messages = [{ role: 'system', content: systemPromptFor({ subId: appState.currentSub }) }];
  if (useHistory) {
    const hist = await aiGetAllChat();
    for (const h of hist.slice(-11, -1)) if ((h.role === 'user' || h.role === 'assistant') && h.content) messages.push({ role: h.role, content: h.content });
  }
  messages.push({ role: 'user', content: text });

  const userModel = await aiGet('model') || 'ministral-8b-latest';
  // BYOK: fallback مدل سمت کلاینت؛ توکن وِت: fallback در Worker
  const chain = mode === 'byok' ? [userModel, ...MODEL_FALLBACK.filter(m => m !== userModel)] : [userModel];
  const callModel = async (msgs, opts = {}) => {
    let lastErr;
    for (const model of chain) {
      try { const r = await askModel(msgs, { tools: opts.noTools ? undefined : toolsForMessages(msgs), model }); return { content: r.message.content, tool_calls: r.message.tool_calls || null }; }
      catch (e) { lastErr = e; if (!(e instanceof AiError) || ['unauthorized', 'disabled', 'quota_requests', 'quota_tokens', 'rate_limited', 'ai_disabled', 'budget_exhausted', 'network', 'too_large'].includes(e.code)) throw e; }
    }
    throw lastErr;
  };
  try {
    const r = await runAgent({ messages, callModel, executeTool, onTool: t => logActivity('tool_call', { toolName: t.name, args: t.args, success: t.ok, durationMs: t.ms }).catch(() => {}) });
    removeBubble(loadingId);
    if (!r.reply) { appendBubble('error', 'پاسخ نهایی از مدل دریافت نشد'); return; }
    await aiAddChat('assistant', r.reply);
    appendBubble('bot', r.reply);
  } catch (e) {
    removeBubble(loadingId);
    const msg = e instanceof AiError ? e.message : `خطا: ${e?.message || 'نامشخص'}`;
    appendBubble('error', msg);
    // سهمیه/غیرفعال شد و جواب ساده است → پاسخ محلی
    const a = intent && ['quota_requests', 'quota_tokens', 'ai_disabled', 'budget_exhausted', 'network', 'upstream'].includes(e.code) ? await localAnswer(intent) : null;
    if (a) { await aiAddChat('assistant', a); appendBubble('bot', a); }
    if (mode === 'vet' && e.code === 'upstream' && await aiGet('api_key')) appendBubble('error', 'اگر کلید شخصی هم داری، می‌توانی موقتاً توکن وِت را پاک کنی تا مستقیم وصل شود.');
  }
}

function appendBubble(type, content) {
  const box = $('#chatMessages'); if (!box) return;
  const empty = box.querySelector('.chat-empty'); if (empty) empty.remove();
  const id = 'bbl-' + Date.now() + Math.random().toString(36).slice(2, 6);
  const div = document.createElement('div');
  div.id = id;
  div.className = 'chat-msg ' + (type.includes('user') ? 'user' : type.includes('error') ? 'error' : type.includes('loading') ? 'bot loading' : 'bot');

  const isBot = type === 'bot';
  if (isBot) {
    div.innerHTML = renderMarkdown(content);
  } else {
    div.textContent = content;
  }

  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
  return id;
}
function removeBubble(id) { const el = document.getElementById(id); if (el) el.remove(); }

function renderChatPanel() {
  return `
    <div class="chat-header">
      <div class="chat-title"><span class="dot"></span> دستیار هوشمند</div>
      <button class="chat-header-btn" id="chatFullscreen" title="تمام‌صفحه" aria-label="تمام‌صفحه">${ic('maximize', 14)}</button>
      <button class="chat-header-btn" id="chatClear" title="پاک" aria-label="پاک کردن چت">${ic('trash', 14)}</button>
      <button class="chat-header-btn" id="chatClose" title="بستن" aria-label="بستن">${ic('x', 14)}</button>
    </div>
    <div class="chat-toggle-row"><input type="checkbox" id="useHistory"><label for="useHistory">استفاده از تاریخچه گفتگو</label></div>
    <div class="chat-messages" id="chatMessages">
      <div class="chat-empty">
        <div class="chat-empty-icon">${ic('sparkles', 28)}</div>
        سلام! من دستیار هوشمند تو هستم.<br>درباره پیشرفت، اصطلاحات سخت، آمار آزمون‌ها و هر چیز دیگری بپرس.
      </div>
    </div>
    <div class="chat-quick">
      <button data-q="آمار کلی من چطوره؟">${ic('barChart', 12)} آمار</button>
      <button data-q="اصطلاحات سخت من کدام‌اند؟">${ic('flag', 12)} سخت‌ها</button>
      <button data-q="اصطلاحات مشکل‌دار کدام‌اند؟">${ic('alertTriangle', 12)} مشکل‌دار</button>
      <button data-q="پیشرفت من چطور بوده؟">${ic('trendingUp', 12)} پیشرفت</button>
    </div>
    <div class="chat-input-area">
      <input type="text" id="chatInput" placeholder="سوالت را بنویس..." autocomplete="off">
      <button id="chatSend" aria-label="ارسال">${ic('send', 16)}</button>
    </div>
  `;
}

async function renderChatSetup() {
  const k = await aiGet('api_key') || '';
  const m = await aiGet('model') || 'ministral-8b-latest';
  return `
    <div class="chat-header">
      <div class="chat-title"><span class="dot" style="background:var(--warning);box-shadow:0 0 8px var(--warning)"></span> تنظیم دستیار</div>
      <button class="chat-header-btn" id="chatClose" title="بستن" aria-label="بستن">${ic('x', 14)}</button>
    </div>
    <div class="chat-setup-body">
      <div class="chat-setup-icon">${ic('sparkles', 32)}</div>
      <div class="chat-setup-title">اتصال به دستیار هوشمند</div>
      <div class="chat-setup-desc">برای استفاده از دستیار «توکن وِت» را وارد کن (از سازنده‌ی اپ می‌گیری)، یا کلید شخصی میسترال را در پایین بگذار — در این حالت هزینه با خودت است و کلید در همین مرورگر می‌ماند. بدون هیچ‌کدام، جستجوی محلی (Ctrl+K) کار می‌کند.</div>
      <label class="modal-label" for="chatVetToken">توکن وِت</label>
      <input type="password" class="modal-input" id="chatVetToken" placeholder="توکن وِت" dir="ltr" autocomplete="off">
      <button type="button" class="btn" id="chatSaveVet" style="width:100%;justify-content:center;margin:var(--s-2) 0 var(--s-4)">تست و ذخیره‌ی توکن</button>
      <label class="modal-label">یا API Key شخصی</label>
      <div class="api-key-row">
        <input type="password" class="modal-input" id="chatApiKey" value="${esc(k)}" placeholder="کلید خود را وارد کن..." dir="ltr">
        <button type="button" id="chatToggleKeyVis" aria-label="نمایش کلید">${ic('eye', 16)}</button>
      </div>
      <label class="modal-label">مدل</label>
      <select class="modal-select" id="chatModel" style="direction:ltr">
        <option value="ministral-8b-latest" ${m === 'ministral-8b-latest' ? 'selected' : ''}>ministral-8b-latest (پیشنهادی)</option>
        <option value="ministral-14b-latest" ${m === 'ministral-14b-latest' ? 'selected' : ''}>ministral-14b-latest (بهتر)</option>
        <option value="ministral-3b-latest" ${m === 'ministral-3b-latest' ? 'selected' : ''}>ministral-3b-latest (سریع)</option>
      </select>
      <div class="modal-status" id="chatApiStatus"></div>
      <button class="btn primary" id="chatSaveApiKey" style="width:100%;justify-content:center;margin-top:var(--s-4)">${ic('play', 14)} تست و ذخیره</button>
    </div>
  `;
}

function bindChatSetupEvents() {
  $('#chatClose')?.addEventListener('click', () => {
    $('#chatPanel').classList.remove('open', 'fullscreen');
    $('#chatFab')?.classList.remove('active');
    appState.chatFullscreen = false;
  });
  $('#chatToggleKeyVis')?.addEventListener('click', () => { const inp = $('#chatApiKey'); inp.type = inp.type === 'password' ? 'text' : 'password'; });
  $('#chatSaveVet')?.addEventListener('click', async () => {
    const tok = $('#chatVetToken').value.trim();
    if (!tok) return showStatus('#chatApiStatus', 'err', 'توکن را وارد کن');
    showStatus('#chatApiStatus', 'loading', 'در حال تست...');
    try { await fetchMe({ vetToken: tok, apiBase: await apiBase() }); await aiSet('vet_token', tok); showStatus('#chatApiStatus', 'ok', '✓ متصل شد'); updateFab(); sendPendingReports(); setTimeout(() => openChatPanel(), 600); }
    catch (e) { showStatus('#chatApiStatus', 'err', `✗ ${e instanceof AiError ? e.message : 'ارتباط با سرور برقرار نشد'}`); }
  });
  $('#chatSaveApiKey')?.addEventListener('click', async () => {
    const key = $('#chatApiKey').value.trim();
    const model = $('#chatModel').value;
    if (!key) return showStatus('#chatApiStatus', 'err', 'کلید را وارد کن');
    showStatus('#chatApiStatus', 'loading', 'در حال تست...');
    const r = await testApiKey(key, model);
    if (r.ok) {
      await aiSet('api_key', key); await aiSet('model', model);
      showStatus('#chatApiStatus', 'ok', `✓ متصل شد — ${model}`);
      updateFab();
      setTimeout(() => openChatPanel(), 600);
    } else { showStatus('#chatApiStatus', 'err', `✗ ${r.error}`); }
  });
}

async function loadChatIntoPanel() {
  const box = $('#chatMessages'); if (!box) return;
  const hist = await aiGetAllChat();
  box.innerHTML = '';
  if (!hist.length) {
    box.innerHTML = `<div class="chat-empty"><div class="chat-empty-icon">${ic('sparkles', 28)}</div>سلام! من دستیار هوشمند تو هستم.</div>`;
    return;
  }
  for (const h of hist) {
    if (h.role === 'user' && h.content) appendBubble('user', h.content);
    else if (h.role === 'assistant' && h.content) appendBubble('bot', h.content);
  }
}

async function toggleChatPanel() {
  const panel = $('#chatPanel');
  const fab = $('#chatFab');
  if (!panel) return;
  if (panel.classList.contains('open')) {
    panel.classList.remove('open', 'fullscreen');
    fab?.classList.remove('active');
    appState.chatFullscreen = false;
    return;
  }
  await openChatPanel();
}

async function openChatPanel() {
  const panel = $('#chatPanel');
  const fab = $('#chatFab');
  if (!panel) return;
  const mode = await currentAiMode();
  if (mode === 'none') { panel.innerHTML = await renderChatSetup(); bindChatSetupEvents(); }
  else {
    panel.innerHTML = renderChatPanel(); bindChatEvents();
    await loadChatIntoPanel();
    const v = await aiGet('use_history'); const cb = $('#useHistory'); if (cb) cb.checked = v === 'true';
  }
  panel.classList.add('open');
  fab?.classList.add('active');
}

function bindChatEvents() {
  $('#chatClose')?.addEventListener('click', () => {
    $('#chatPanel').classList.remove('open', 'fullscreen');
    $('#chatFab')?.classList.remove('active');
    appState.chatFullscreen = false;
  });
  $('#chatClear')?.addEventListener('click', async () => { if (!confirm('تاریخچه پاک شود؟')) return; await aiClearChat(); loadChatIntoPanel(); });
  $('#chatFullscreen')?.addEventListener('click', () => { const p = $('#chatPanel'); p.classList.toggle('fullscreen'); appState.chatFullscreen = p.classList.contains('fullscreen'); });
  $('#useHistory')?.addEventListener('change', e => aiSet('use_history', e.target.checked ? 'true' : 'false'));
  $('#chatSend')?.addEventListener('click', async () => { const inp = $('#chatInput'); const txt = inp.value.trim(); if (!txt) return; inp.value = ''; $('#chatSend').disabled = true; try { await sendChat(txt); } finally { $('#chatSend').disabled = false; } });
  $('#chatInput')?.addEventListener('keydown', e => { if (e.key === 'Enter') $('#chatSend')?.click(); });
  $$('.chat-quick button').forEach(b => b.addEventListener('click', () => { $('#chatInput').value = b.dataset.q; $('#chatSend')?.click(); }));
}

async function updateFab() {
  const mode = await currentAiMode();
  const fab = $('#chatFab');
  if (fab) fab.classList.toggle('connected', mode !== 'none');
}
  return { apiBase, askModel, buildAIContext, currentAiMode, openChatPanel, sendPendingReports, testApiKey, toggleChatPanel, updateFab };
}
