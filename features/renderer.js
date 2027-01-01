// ====================================================================
// features/renderer.js — رندر صفحه‌ها (Render dispatcher) و پردازش تغییر مسیر (Route handler)؛ استخراج‌شده از app.js در V6.5.4.47 (فاز ۳، گام ۷)
// ====================================================================
// فهرست بخش‌ها: ۱) import مستقیم · ۲) وابستگی‌ها (`ctx`) · ۳) بدنه‌ی منتقل‌شده (بلوک اول: حفظ اسکرول، render، postRender، renderContentByView · بلوک دوم: KNOWN_VIEWS، handleRouteChange) · ۴) خروجی
// بدنه دو بلوک ناپیوسته‌ی app.js (V6.5.4.46) است: ۹۴ خط (۹۲۶–۱۰۱۹) و ۹۳ خط (۱۰۹۸–۱۱۹۰)؛ عیناً و بدون تورفتگی اضافه.
// وابستگی‌ها از `ctx`: 41 نام، همه eager؛ پس `createRenderer` باید آخرین فراخوانی باشد. `LESSON_VIEWS` هنگام ساخت مصرف می‌شود.
// مصرف‌کننده‌های پیش از آن `render` را λ می‌گیرند (`render` در app.js حالا `const` است).
// state: پنج `let` خصوصی (renderSeq، pendingScroll، lastPageKey، routeChanging، routePending). هیچ listenerی ثبت نمی‌شود.
// ====================================================================

import { parseHash } from '../core/router.js';
import { skeletonFor } from '../ui/shared.js';

export function createRenderer(ctx) {
  const { $, LESSON_VIEWS, appState, bindDeveloperEvents, bindEvents, cancelCurrentQuiz, closeTermFull, courseWindow, drawCharts, esc, factsView, findSub, getModels, homeUi, ic, isTermFullFor, openLesson, openPendingTerm, paintAnswerUi, renderAllCourses, renderBottomNav, renderCharts, renderDeveloper, renderDrawer, renderEmptyState, renderHardOrProblem, renderHome, renderPrivacy, renderProfile, renderProgress, renderQuiz, renderSearch, renderSettings, renderStories, renderStudy, renderTopbar, runSearch, shownCourses, statsUi, toast, updateOnlineStatus } = ctx;
let renderSeq = 0;
// V6.5.4.13 (بند ۸): قانون سراسری «بدون پرش به بالا» — هر رندرِ مجدد «همان صفحه» (ذخیره، تغییر دروپ‌داون، toggle، چک، ...)
// به‌طور پیش‌فرض جای اسکرول را نگه می‌دارد؛ فقط رفتن به «صفحه‌ی دیگر» (resetScroll از handleRouteChange) به بالا می‌رود.
// بنابراین هر بخش/قابلیت جدید که render() را صدا بزند خودکار همین رفتار را دارد؛ لازم نیست چیزی اضافه شود.
// (tests/e2e/v654522.py همه‌ی صفحه‌ها را خودکار می‌گردد و تست tests/v64.mjs استفاده‌ی نادرست از resetScroll را می‌گیرد.)
let pendingScroll = null;
let lastPageKey = '';
function pageKeyOf(route) {   // هویتِ صفحه: چیزی که با عوض‌شدنش «محتوای تازه» داریم؛ فیلتر/مبحث/سطح/حالتِ چکیده‌ها حالتِ درون‌صفحه‌اند
  const r = route || {};
  return [r.view, r.courseId || '', r.subId || '', r.view === 'facts' ? '' : (r.tab || ''), r.view === 'facts' ? '' : (r.sessionNum ?? ''), r.q || ''].join('|');
}
function captureScroll() {
  const m = document.querySelector('main.content');
  return { top: m ? m.scrollTop : 0, view: m ? m.dataset.view : null, win: window.scrollY || 0 };
}
function restoreScroll(ps) {
  const m = document.querySelector('main.content');
  if (m && ps.view === appState.view) { m.style.scrollBehavior = 'auto'; m.scrollTop = ps.top; m.style.scrollBehavior = ''; }
  if (ps.win && ps.view === appState.view) window.scrollTo({ top: ps.win, behavior: 'instant' });
}
async function render(opts = {}) {
  const seq = ++renderSeq;
  const app = $('#app');
  let content;
  const keeping = !(opts && opts.resetScroll);
  if (keeping) pendingScroll = captureScroll(); else pendingScroll = null;
  // Skeleton فقط اگر بارگذاری واقعاً طول بکشد (بدون چشمک بی‌دلیل در رندر آنی)
  const skMain = keeping ? null : document.querySelector('main.content');
  const skTimer = skMain ? setTimeout(() => { if (seq === renderSeq) { const m = document.querySelector('main.content'); if (m) m.innerHTML = skeletonFor(appState.view); } }, 160) : null;
  if (appState.view !== 'home') homeUi.stopCarousel();
  try { await getModels(); content = await renderContentByView(); }
  catch (e) {
    console.error('render failed', e);
    content = `<div class="container">${renderEmptyState({ icon: 'alertTriangle', title: 'نمایش این صفحه ناموفق بود', description: 'دوباره تلاش کن؛ اگر ادامه داشت، لاگ را در «حالت توسعه‌دهنده» ببین.', action: { label: 'تلاش مجدد', id: 'retry' } })}</div>`;
  }
  if (skTimer) clearTimeout(skTimer);
  if (seq !== renderSeq) return;   // رندر جدیدتری شروع شده؛ نتیجه‌ی این یکی کهنه است
  app.innerHTML =
    renderTopbar() +
    `<main class="content content-${esc(appState.view)}" data-view="${esc(appState.view)}">${content}</main>` +
    renderBottomNav() +
    renderDrawer() +
    `<button class="btn primary focus-exit" id="focusExit">${ic('x', 14)} خروج از تمرکز</button>`;

  document.documentElement.setAttribute('data-theme', appState.theme);
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  if (themeMeta) themeMeta.content = appState.theme === 'dark' ? '#070615' : '#f4f5fb';
  document.body.classList.toggle('focus-mode', appState.focusMode);
  updateOnlineStatus();
  bindEvents();
  if (pendingScroll) {
    const ps = pendingScroll; pendingScroll = null;
    restoreScroll(ps);
    requestAnimationFrame(() => { if (seq === renderSeq) restoreScroll(ps); });   // اگر محتوای ناهمگام (نمودار، تصویر) ارتفاع را بعد از رندر عوض کرد
  }

  if (appState.view === 'charts') drawCharts();
  if (appState.view === 'developer') bindDeveloperEvents();
  postRender();
}

function postRender() {
  { const pend = appState.pendingTermOpen; if (!(pend && appState.view === 'study' && isTermFullFor(pend))) closeTermFull(); }
  if (appState.view === 'study' && appState.pendingTermOpen) openPendingTerm();
  if (appState.view === 'home') homeUi.bindHome();
  if (appState.view === 'results') { homeUi.bindHome(); homeUi.bindResults(); }
  if (appState.view === 'progress') statsUi.bindCards();
  if (['gate1', 'gate2', 'gate3', 'bidirectional'].includes(appState.view)) paintAnswerUi();
  document.dispatchEvent(new CustomEvent('vet:rendered', { detail: { view: appState.view } }));   // V6.5.4.21 (بند ۷): «بازگشت به پیوندها» بعد از ساخت صفحه پنجره‌ها را برمی‌گرداند
}

async function renderContentByView() {
  switch (appState.view) {
    case 'home': return renderHome();
    case 'all-courses': return renderAllCourses();
    case 'facts': return factsView.renderFacts();
    case 'study': return await renderStudy();
    case 'course': return courseWindow.render(parseHash().courseId, parseHash().tab);
    case 'results': return homeUi.renderResults(parseHash().q);
    case 'profile': return renderProfile();
    case 'goals': return statsUi.renderGoals();
    case 'gate1': case 'gate2': case 'gate3': case 'bidirectional': return renderQuiz(appState.view);
    case 'stories': return renderStories();
    case 'hard': return renderHardOrProblem('hard');
    case 'problem': return renderHardOrProblem('problem');
    case 'search': { setTimeout(() => runSearch(), 0); return renderSearch(); }
    case 'charts': return renderCharts();
    case 'settings': return renderSettings();
    case 'privacy': return renderPrivacy();
    case 'developer': return renderDeveloper();
    case 'progress': return renderProgress();
    default: return renderHome();
  }
}

let routeChanging = false, routePending = false;
const KNOWN_VIEWS = new Set(['home', 'all-courses', 'progress', 'settings', 'privacy', 'developer', 'course', 'results', 'profile', 'goals', ...LESSON_VIEWS]);

async function handleRouteChange() {
  // اگر هنگام پردازش مسیر قبلی، ناوبری تازه‌ای رسید، گم نشود؛ بعد از پایان اجرا می‌شود
  if (routeChanging) { routePending = true; return; }
  routeChanging = true;
  try {
    const route = parseHash();
    if (!KNOWN_VIEWS.has(route.view)) { location.replace('#/'); return; }
    const quizViews = ['gate1', 'gate2', 'gate3', 'bidirectional'];
    const isQuizRoute = quizViews.includes(route.view);
    // گیت از داخل جلسه‌ی اصطلاحات: مبدأ برای پر کردن درس/مبحث/جلسه نگه داشته می‌شود
    if (appState.view !== route.view) appState.quizOrigin = isQuizRoute && appState.view === 'study' ? { view: route.view, subId: appState.currentSub, sessionNum: appState.sessionNum } : null;
    if (appState.quizPick && appState.quizPick.view !== route.view) appState.quizPick = null;   // V6.5.4.11: با رفتن به صفحه‌ی دیگر، انتخاب درس/مبحث/جلسه‌ی آزمون پاک می‌شود

    if (appState.session && !appState.session.endTime) {
      const sameMode = isQuizRoute && appState.session.mode === route.view;
      if (!sameMode) {
        const leave = confirm('آزمون در حال اجراست. خروج بدون ذخیره؟ (لغو = ادامه آزمون)');
        if (!leave) {
          history.replaceState(null, '', `#/quiz/${appState.session.mode}`);
          return;
        }
        try { await cancelCurrentQuiz(); } catch (e) { console.warn(e); }
      }
    }

    if (route.view === 'study' && !route.subId) {
      if (appState.currentSub) {
        const target = '#/study/' + appState.currentSub + (route.sessionNum !== null && route.sessionNum !== undefined ? '/' + route.sessionNum : '');
        location.replace(target);
        return;
      } else {
        location.replace('#/');
        return;
      }
    }

    if (route.view === 'facts' && !route.subId && appState.currentSub) {
      location.replace('#/facts/' + appState.currentSub);
      return;
    }

    if (route.subId && route.subId !== appState.currentSub) {
      try {
        await openLesson(route.subId);
      } catch (e) {
        if (e.message !== 'empty' && e.message !== 'درس یافت نشد') console.error(e);
        if (e.message === 'empty' || e.message === 'درس یافت نشد') {
          location.replace('#/');
          return;
        }
      }
    }

    if (LESSON_VIEWS.includes(route.view) && !appState.currentSub) {
      toast('اول یک درس انتخاب کن', 'info');
      location.replace('#/');
      return;
    }

    // درس فقط-چکیده: هر مسیر مربوط به اصطلاحات به چکیده‌ها می‌رود (منوی خالی نداریم)
    if (appState.lesson?.factsOnly && appState.currentSub && LESSON_VIEWS.includes(route.view) && route.view !== 'facts') {
      location.replace('#/facts/' + appState.currentSub);
      return;
    }
    if (route.view === 'facts') {
      if (!appState.facts?.facts?.length) { toast('این درس چکیده ندارد', 'info'); location.replace('#/'); return; }
      if (route.factId) factsView.openDetail(route.factId);
      else if (route.section !== null && route.section !== undefined) factsView.applyRoute(route);
      else if (route.mode) { factsView.applyRoute({ section: null }); factsView.setMode(route.mode); }
      else {   // مسیر قدیمی «#/facts/<sub>» → پنجره‌ی درس، تب چکیده‌ها
        const info = findSub(appState.currentSub); location.replace(`#/course/${info.course.id}/facts`); return;
      }
    }
    if (route.view === 'course' && !shownCourses().some(c => c.id === route.courseId)) { location.replace('#/all-courses'); return; }

    appState.view = route.view;
    if (route.subId && (route.view === 'study' || route.view === 'facts')) {
      try { localStorage.setItem('vet-last-study', location.hash); } catch { /* */ }   // تسک ۱۳: مقصد دکمه‌ی «مطالعه»
    }
    if (route.sessionNum !== null && route.sessionNum !== undefined) {
      appState.sessionNum = route.sessionNum;
    } else if (route.view === 'study' && appState.sessionNum === undefined) {
      appState.sessionNum = 0;
    }

    const key = pageKeyOf(route);
    const samePage = key === lastPageKey;   // فقط پارامترِ درون‌صفحه (مثل فیلتر/مبحث چکیده‌ها) عوض شده؛ صفحه نپرد
    lastPageKey = key;
    render(samePage ? {} : { resetScroll: true });
  } finally {
    routeChanging = false;
    if (routePending) { routePending = false; handleRouteChange(); }
  }
}

  return { render, handleRouteChange };
}
