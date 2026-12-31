// ====================================================================
// features/events.js — رویدادهای صفحه: دکمه‌های کارت (سخت/تلفظ)، اتصال رویدادهای همه‌ی صفحه‌ها (bindEvents)، وضعیت داده‌ها، بنر پشتیبان، پیام وضعیت و باز کردن درس؛ استخراج‌شده از app.js در V6.5.4.46 (فاز ۳، گام ۶)
// ====================================================================
// فهرست بخش‌ها: ۱) import مستقیم · ۲) وابستگی‌ها (`ctx`) · ۳) بدنه‌ی منتقل‌شده (بلوک اول: speakTextFor، bindCardActions · بلوک دوم: bindEvents، fillDataHealth، backupBannerHtml، showStatus، openLesson) · ۴) خروجی
// بدنه دو بلوک ناپیوسته‌ی app.js (V6.5.4.45) است: 20 خط (۱۰۲۴–۱۰۴۳) و 325 خط (۱۰۹۱–۱۴۱۵)؛ عیناً و بدون تورفتگی اضافه. بنرهای CARD ACTIONS و EVENTS در app.js ماندند.
// وابستگی‌ها از `ctx`: 47 نام؛ همه eager (پیش از فراخوانی `createEvents`، بعد از `createHelp`، تعریف شده‌اند) به‌جز `render` (λ؛ چرخه با Render dispatcher).
// مصرف‌کننده‌های قبلی (`createHomePage`، `createSearch`، `createAIChat`، `createCommandPalette`) از قبل λ هستند.
// state/listener: بدون `let`؛ هنگام ساخت هیچ listenerی ثبت نمی‌شود (همه هنگام اجرای bindEvents/bindCardActions).
// ====================================================================

import { navigate } from '../core/router.js';
import { pctFa } from '../core/fa-digits.js';
import { fetchMe, AiError, SUMMARY_PROMPT } from '../core/ai-client.js';
import { requestPersist, backupReminder } from '../core/backup.js';
import { db, aidb } from '../core/db.js';

export function createEvents(ctx) {
  const { $, $$, aiSet, apiBase, appState, askModel, bindFlashcardEvents, bindSearchInputs, bindSessionBarEvents, buildAIContext, cancelCurrentQuiz, clearSession, currentAiMode, drawCharts, endCurrentQuiz, exitCurrentQuiz, exportJSON, exportXLSX, factsView, findSub, forceSpeak, getNumSessions, getState, getStudyState, ic, importJSON, loadLesson, logActivity, openTermFull, recordTermStudy, refreshSessionBar, render, sendPendingReports, setDrawerOpen, setStudyMode, showHelpModal, shownCourses, startQuiz, startReviewQueue, termHeadInner, testApiKey, toast, toggleTTS, toggleTheme, updateFab, updateQuizSessionStatus, updateState } = ctx;
// V6.4.7.23 (بند ۱۲): بلندگوی «پشت» فلش‌کارت کل عبارت/جمله‌ی انگلیسیِ نمایش‌داده‌شده (.flashcard-usage) را می‌خواند، نه فقط کلمه‌ی اصلی؛
// بلندگوی روی کارت (جلو) و سایر جاها مثل قبل فقط خود اصطلاح را می‌خوانند. متن از همان DOM می‌آید تا دقیقاً با آنچه روی کارت است یکی باشد.
function speakTextFor(btn) {
  const full = btn.closest('.flashcard-back')?.querySelector('.flashcard-usage')?.textContent.replace(/\s+/g, ' ').trim();
  return full || btn.dataset.pronounceBtn || '';
}
function bindCardActions() {
  $$('[data-toggle-hard]').forEach(b => b.addEventListener('click', async e => {
    e.stopPropagation();
    const en = b.dataset.toggleHard;
    const s = await getState(appState.currentSub, en);
    await updateState(appState.currentSub, en, { isHard: !s.isHard });
    render();
  }));
  $$('[data-pronounce-btn]').forEach(b => b.addEventListener('click', e => {
    e.stopPropagation();
    const word = speakTextFor(b);
    if (word) forceSpeak(word);
  }));
}

function bindEvents() {
  $$('[data-lesson-tab]').forEach(b => b.addEventListener('click', () => {
    if (b.dataset.lessonTab === 'facts') { const info = findSub(appState.currentSub); navigate('course', { courseId: info.course.id, tab: 'facts' }); }
    else navigate('study', { subId: appState.currentSub, sessionNum: appState.sessionNum || 0 });
  }));
  if (appState.view === 'facts') factsView.bind();
  $('#hamburger')?.addEventListener('click', () => setDrawerOpen(true));
  $('#drawerOverlay')?.addEventListener('click', () => setDrawerOpen(false));

  $$('[data-toggle]').forEach(h => h.addEventListener('click', () => {
    const acc = h.closest('.accordion');
    const open = acc.classList.toggle('open');
    h.setAttribute('aria-expanded', open ? 'true' : 'false');
  }));

  $('#sidebarCollapse')?.addEventListener('click', () => {
    appState.sidebarCollapsed = !appState.sidebarCollapsed;
    localStorage.setItem('vet-sidebar-collapsed', appState.sidebarCollapsed);
    render();
  });

  $$('.drawer-link').forEach(l => l.addEventListener('click', () => {
    const v = l.dataset.view;
    if (v === appState.view) { setDrawerOpen(false); render(); return; }
    const quizViews = ['gate1', 'gate2', 'gate3', 'bidirectional'];
    const goingToQuiz = quizViews.includes(v);
    const stayingInSameQuiz = appState.session && !appState.session.endTime && goingToQuiz && v === appState.session.mode;

    if (appState.session && !stayingInSameQuiz) {
      if (appState.session.endTime) {
        clearSession();
      } else {
        if (!confirm('آزمون فعلی لغو شود؟')) return;
        cancelCurrentQuiz();
      }
    }

    setDrawerOpen(false);

    if (goingToQuiz) {
      navigate('quiz', { mode: v });
    } else if (v === 'study' && appState.currentSub) {
      navigate('study', { subId: appState.currentSub, sessionNum: appState.sessionNum });
    } else if (v === 'facts' && appState.currentSub) {
      navigate('course', { courseId: findSub(appState.currentSub).course.id, tab: 'facts' });
    } else {
      navigate(v);
    }
  }));

  $('#themeBtn')?.addEventListener('click', toggleTheme);
  $('#ttsBtn')?.addEventListener('click', toggleTTS);
  $('#helpBtn')?.addEventListener('click', () => showHelpModal());
  $('#focusModeBtn')?.addEventListener('click', () => { appState.focusMode = true; appState.drawerOpen = false; render(); });
  $('#focusExit')?.addEventListener('click', () => { appState.focusMode = false; render(); });

  $$('[data-nav-progress]').forEach(b => b.addEventListener('click', () => navigate('progress')));
  $$('[data-view="all-courses"]:not(main)').forEach(el => {   // <main data-view> نباید هر کلیک داخل صفحه را به «همه درس‌ها» ببرد
    el.addEventListener('click', (e) => { e.preventDefault(); navigate('all-courses'); });
  });

  // v5: bottom tabs including "more" → drawer
  $$('.bottom-tabs__item').forEach(b => {
    b.addEventListener('click', () => {
      const id = b.dataset.tab;
      if (id === 'more') {
        setDrawerOpen(true);
        return;
      }
      if (id === 'study' && !appState.currentSub) {
        toast('اول یک درس انتخاب کن', 'info');
        navigate('all-courses');
        return;
      }
      if (id === 'study') {
        navigate('study', { subId: appState.currentSub, sessionNum: appState.sessionNum });
      } else {
        navigate(id);
      }
    });
  });

  $$('[data-start-fact-review]').forEach(b => b.addEventListener('click', e => {
    e.stopPropagation();
    if (!appState.currentSub) { navigate('all-courses'); return; }
    factsView.clearFilters();
    navigate('facts', { subId: appState.currentSub, mode: 'review' });
  }));
  $$('[data-go-settings]').forEach(b => b.addEventListener('click', () => navigate('settings')));

  $$('[data-start-review]').forEach(b => b.addEventListener('click', () => {
    if (!appState.currentSub) return;
    appState.studyMode = 'flashcard';
    startReviewQueue();
  }));

  $$('[data-course]').forEach(c => {
    const go = () => { const course = shownCourses().find(x => x.id === c.dataset.course); if (course) navigate('course', { courseId: course.id }); };
    c.addEventListener('click', go);
    c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });
  $$('[data-continue-route]').forEach(c => c.addEventListener('click', () => { location.hash = c.dataset.continueRoute; }));
  $$('[data-go-course]').forEach(c => c.addEventListener('click', () => navigate('course', { courseId: c.dataset.goCourse, tab: 'terms' })));
  $$('[data-nav-profile]').forEach(c => c.addEventListener('click', () => navigate('profile')));
  $$('[data-nav-goals]').forEach(c => c.addEventListener('click', () => navigate('goals')));
  $$('[data-term-open]').forEach(row => row.addEventListener('click', async () => {
    const term = appState.lesson?.lookups?.termsById.get(row.dataset.termOpen); if (!term) return;
    row.classList.add('is-opened');
    openTermFull(term);
    const r = await recordTermStudy(term, 'open');
    if (r?.newlyCompleted) toast('همه‌ی موارد جلسه باز شد؛ جلسه مطالعه‌شده ثبت شد ✔', 'success');
    await refreshSessionBar();
    // V6.4.5: سرتیتر گروه با همان قالب مشترک به‌روز می‌شود (در حالت تاس هم که «x از y» ندارد، تیک «جلسه مطالعه‌شده» همان لحظه می‌آید)
    const box = row.closest('ul')?.previousElementSibling;
    if (box?.matches('.list-progress, .list-group')) {
      const st = await getStudyState(); const sObj = r?.session;
      if (sObj) {
        const op = sObj.ids.filter(id => st.opened.has(`term::${appState.currentSub}::${id}`)).length;
        const kind = box.classList.contains('list-progress') ? 'single' : (appState.sessionNum === 'random' ? 'random' : 'all');
        box.innerHTML = termHeadInner(kind, sObj, op, sObj.ids.length, !!r.complete);
      }
    }
  }));

  $('#aiSummaryBtn')?.addEventListener('click', async () => {
    const box = $('#aiSummaryContent');
    box.classList.add('loading'); box.textContent = 'در حال تحلیل...';
    try {
      if ((await currentAiMode()) === 'none') { box.textContent = 'ابتدا توکن وِت یا کلید API را در تنظیمات وارد کن.'; box.classList.remove('loading'); return; }
      if (!navigator.onLine) { box.textContent = 'برای خلاصه هوشمند به اینترنت نیاز است.'; box.classList.remove('loading'); return; }
      const ctx = await buildAIContext('خلاصه وضعیت کلی');
      const r = await askModel([{ role: 'system', content: SUMMARY_PROMPT }, { role: 'user', content: ctx }], { task: 'summary' });
      box.textContent = r.message.content;
    } catch (e) { box.textContent = e instanceof AiError ? e.message : 'خطا: ' + e.message; }
    box.classList.remove('loading');
  });

  bindSessionBarEvents();
  bindCardActions();

  $$('[data-study-mode]').forEach(b => b.addEventListener('click', () => setStudyMode(b.dataset.studyMode)));

  if (appState.view === 'study' && appState.studyMode === 'flashcard') {
    bindFlashcardEvents();
  }

  document.querySelectorAll('[data-start-gate]').forEach(b => {
    b.addEventListener('click', () => {
      const mode = b.dataset.startGate;
      navigate('quiz', { mode });
    });
  });

  document.querySelectorAll('[data-restart-study]').forEach(b => {
    b.addEventListener('click', () => {
      appState.currentCardIndex = 0;
      appState.cardFlipped = false;
      appState.studySessionEnded = false;
      appState.studyReviewStarted = true;
      appState.sessionReviewedTerms = new Set();
      appState.sessionViewedLogged = false;
      render();
    });
  });

  document.querySelectorAll('[data-go-home]').forEach(b => {
    b.addEventListener('click', () => navigate('home'));
  });

  $$('[data-story]').forEach(b => b.addEventListener('click', () => { appState.storyIdx = parseInt(b.dataset.story, 10); render(); }));

  if ($('#qzRoot') && appState.quizPick?.local !== null && appState.quizPick?.topicId) updateQuizSessionStatus();   // رندر دوباره (مثلاً تغییر تم): وضعیت جلسه‌ی انتخاب‌شده برمی‌گردد

  const startOptionsBox = $('#quizStartOptions');
  if (startOptionsBox) {
    appState.quizStartMode = 'all';
    $$('.option-row', startOptionsBox).forEach(r => {
      r.addEventListener('click', (ev) => {
        if (r.classList.contains('disabled')) return;
        if (r.querySelector('.option-detail') && ev.target.closest('.option-detail')) return;
        $$('.option-row', startOptionsBox).forEach(x => x.classList.toggle('selected', x === r));
        appState.quizStartMode = r.dataset.opt;
        if (r.dataset.opt === 'wrong') {
          const v = $('#wrongRoundSelect')?.value;
          appState.quizWrongRoundId = v ? parseInt(v, 10) : null;
        } else if (r.dataset.opt === 'custom') {
          const v = $('#customRoundSelect')?.value;
          appState.quizCustomRoundId = v ? parseInt(v, 10) : null;
        }
      });
    });
  }

  const slider = $('#customCorrectSlider');
  if (slider) {
    slider.addEventListener('input', e => {
      $('#customCorrectPct').textContent = pctFa(e.target.value);
      appState.quizCustomPct = parseInt(e.target.value, 10);
    });
    appState.quizCustomPct = 30;
  }
  $('#wrongRoundSelect')?.addEventListener('change', e => {
    appState.quizWrongRoundId = e.target.value ? parseInt(e.target.value, 10) : null;
  });
  $('#customRoundSelect')?.addEventListener('change', e => {
    appState.quizCustomRoundId = e.target.value ? parseInt(e.target.value, 10) : null;
  });

  $('#startQuiz')?.addEventListener('click', startQuiz);
  $('#backToStudy')?.addEventListener('click', () => {
    clearSession();
    if (appState.currentSub) navigate('study', { subId: appState.currentSub, sessionNum: 0 });
    else navigate('home');
  });
  $('#goCharts')?.addEventListener('click', () => {
    clearSession();
    navigate('charts');
  });
  $('#endQuiz')?.addEventListener('click', endCurrentQuiz);
  $('#exitQuiz')?.addEventListener('click', exitCurrentQuiz);

  bindSearchInputs();

  const chartSel = $('#chartSessionSelect');
  if (chartSel) {
    chartSel.addEventListener('change', (e) => {
      appState.chartSessionNum = e.target.value === 'all' ? 'all' : parseInt(e.target.value, 10);
      drawCharts();
    });
  }

  $('#vetTokenSave')?.addEventListener('click', async () => {
    const tok = $('#settingsVetToken').value.trim();
    if (!tok) return showStatus('#vetTokenStatus', 'err', 'توکن خالی است');
    showStatus('#vetTokenStatus', 'loading', 'در حال تست...');
    try {
      const me = await fetchMe({ vetToken: tok, apiBase: await apiBase() });
      await aiSet('vet_token', tok);
      showStatus('#vetTokenStatus', 'ok', `✓ متصل شد — امروز ${me.requestsLeft} درخواست و ${me.tokensLeft} توکن مانده${me.ai === false ? ' (دستیار موقتاً غیرفعال است)' : ''}`);
      updateFab(); sendPendingReports();
    } catch (e) { showStatus('#vetTokenStatus', 'err', `✗ ${e instanceof AiError ? e.message : 'ارتباط با سرور برقرار نشد'}`); }
  });
  $('#vetTokenClear')?.addEventListener('click', async () => { if (!confirm('توکن پاک شود؟')) return; await aiSet('vet_token', ''); render(); updateFab(); });
  $('#settingsToggleVis')?.addEventListener('click', () => { const inp = $('#settingsApiKey'); if (inp) inp.type = inp.type === 'password' ? 'text' : 'password'; });
  $('#settingsSave')?.addEventListener('click', async () => {
    const key = $('#settingsApiKey').value.trim();
    const model = $('#settingsModel').value;
    if (!key) return showStatus('#apiKeyStatus', 'err', 'کلید خالی است');
    showStatus('#apiKeyStatus', 'loading', 'در حال تست...');
    const r = await testApiKey(key, model);
    if (r.ok) { await aiSet('api_key', key); await aiSet('model', model); showStatus('#apiKeyStatus', 'ok', '✓ متصل شد'); updateFab(); }
    else { showStatus('#apiKeyStatus', 'err', `✗ ${r.error}`); }
  });
  $('#settingsClear')?.addEventListener('click', async () => { if (!confirm('کلید پاک شود؟')) return; await aiSet('api_key', ''); render(); updateFab(); });

  $('#exportJson')?.addEventListener('click', () => exportJSON().then(() => fillDataHealth()));
  fillDataHealth();
  $('#exportXlsx')?.addEventListener('click', exportXLSX);
  $('#importBtn')?.addEventListener('click', () => $('#importFile').click());
  $('#importFile')?.addEventListener('change', importJSON);
  // V6.5.4.69: دو تأیید + پشتیبان خودکار؛ توکن، کلید API و تنظیمات هم پاک می‌شوند
  $('#clearAll')?.addEventListener('click', async () => {
    if (!confirm('پیشرفت، گزارش‌ها، چت، تنظیمات، توکن وِت و کلید API از این دستگاه پاک می‌شود.\nاول یک فایل پشتیبان دانلود می‌شود (توکن و کلید در آن نیست).\n\nادامه می‌دهی؟')) return;
    if (!await exportJSON('vet-pre-clear')) { toast('پاک‌سازی متوقف شد: پشتیبان ساخته نشد. داده‌ها دست‌نخورده ماند.', 'error'); return; }
    if (!confirm('فایل vet-pre-clear را در دانلودها بررسی کن.\nپاک‌کردن برگشت ندارد. همه چیز پاک شود؟')) return;
    await aidb.settings.clear(); await aidb.chat.clear();
    await db.delete(); await db.open();
    try { localStorage.removeItem('vet-theme'); localStorage.removeItem('vet-study-mode'); localStorage.removeItem('vet-sidebar-collapsed'); } catch { /* */ }
    location.reload();
  });
}

async function fillDataHealth() {
  const ps = $('#persistStatus'), bs = $('#backupStatus');
  if (ps) {
    const r = await requestPersist();
    const mb = r.usage != null ? ` (حدود ${(r.usage / 1048576).toFixed(1)} مگابایت مصرف)` : '';
    ps.textContent = !r.supported ? 'این مرورگر ذخیره‌ی پایدار را گزارش نمی‌کند؛ پشتیبان‌گیری را جدی بگیر.'
      : r.persisted ? `✅ داده‌ها محافظت‌شده‌اند${mb}`
      : `⚠️ مرورگر ممکن است داده را پاک کند${mb} — اپ را به صفحه‌ی اصلی اضافه کن و پشتیبان بگیر.`;
  }
  if (bs) {
    const m = await db.meta.get('backupLastAt');
    bs.textContent = m ? `آخرین پشتیبان: ${new Date(m.value).toLocaleDateString('fa-IR')}` : 'هنوز پشتیبان نگرفته‌ای.';
  }
}

async function backupBannerHtml() {
  const m = await db.meta.get('backupLastAt');
  const reviews = (await db.mastery.count()) + (await db.factMastery.count());
  const r = backupReminder({ lastBackupAt: m?.value, reviews });
  if (!r.due) return '';
  const txt = r.reason === 'never' ? 'هنوز از پیشرفتت پشتیبان نگرفته‌ای.' : `${r.days} روز از آخرین پشتیبان گذشته.`;
  return `<div class="due-queue-card" id="backupBanner" role="alert" data-go-settings>
    <div class="due-queue-icon">${ic('download', 24)}</div>
    <div class="due-queue-info"><div class="due-queue-title">${txt}</div>
    <div class="due-queue-sub">برای حفظ پیشرفت، پشتیبان بگیر</div></div></div>`;
}

function showStatus(sel, type, msg) {
  const el = $(sel);
  if (!el) return;
  el.className = 'modal-status show ' + type;
  el.textContent = msg;
}

async function openLesson(subId) {
  await loadLesson(subId);
  appState.sessionNum = 0;
  await logActivity('lesson_open', { subId });
}

  return { bindEvents, openLesson, bindCardActions, backupBannerHtml, showStatus };
}
