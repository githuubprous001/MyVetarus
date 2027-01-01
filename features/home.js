// ============================================================
// features/home.js — صفحه‌ی خانه (ترکیب‌کننده‌ی `renderHome`: بنر پشتیبان، هدر، جستجو، «جلسه‌ی بعدی»، مرورهای امروز، هدف)؛ استخراج‌شده از app.js در V6.5.4.35 (فاز ۳، جابه‌جایی خالص)
// ============================================================
// فهرست بخش‌ها: ۱) وابستگی‌ها (importهای مستقیم و `ctx`) · ۲) بدنه‌ی منتقل‌شده (`getContinueInfo`، `continueTrailHtml`، `renderHome`) · ۳) خروجی
// بدنه از بلوک `HOME` در app.js بدون تورفتگی اضافه آمده است (بنر در app.js ماند و خط `createHomePage(...)` جای بدنه نشست)؛
// سه تابع مرده‌ی آن در V6.5.4.63 حذف شدند.
// رابطه با `ui/home.js` (MAP ۳٫۱۳): آن‌جا هدر/پروفایل/کاروسل/جستجو ساخته می‌شود؛ این ماژول فقط ترکیب‌کننده‌ی صفحه است و `homeUi` و `statsUi` را از ctx می‌گیرد (ادغام نشد).
// وابستگی‌ها: ۵ مورد import مستقیم (`ui/shared.js`، `core/fact-srs.js`، `core/course-art.js`، `core/progress.js`، `core/db.js`) + ۹ مورد با createHomePage(ctx):
//   ثابت‌ها (`appState`، `esc`، `getStudyState`، `homeUi`، `statsUi`، `ic`) و اعلان‌های تابع hoisted (`backupBannerHtml`، `countDueToday`، `getModels`)؛ همه پیش از فراخوانی تعریف یا hoisted؛ بازتخصیص ندارند.
// خروجی: { renderHome } ← فقط تابع رندر صفحه در app.js (داخل تابع = زمان اجرا، نه eager).
// state/listener: `let` سطح‌بالا و listener ندارد ✅.
// ============================================================

import { CRUMB_ARROW } from '../ui/shared.js';
import { countDueFactsToday } from '../core/fact-srs.js';
import { courseArtUrl } from '../core/course-art.js';
import { isSessionDone } from '../core/progress.js';
import { db } from '../core/db.js';

export function createHomePage(ctx) {
  const { appState, backupBannerHtml, countDueToday, esc, getModels, getStudyState, homeUi, ic, statsUi } = ctx;
async function getContinueInfo() {
  const [models, state] = await Promise.all([getModels(), getStudyState()]);
  let last = null; for (const r of state.studied.values()) if (!last || r.lastStudiedAt > last.lastStudiedAt) last = r;
  if (!last) return null;
  const flat = models.flatMap(m => m.topics.map(t => ({ m, t })));
  let hit, lists;
  if (last.kind === 'term') { hit = flat.find(({ t }) => t.subId === last.subId && t.terms.some(x => x.id === last.itemId)); lists = hit && [hit.t.termSessions]; }
  else { hit = flat.find(({ t }) => t.subId === last.subId && t.facts.some(x => x.id === last.itemId)); const lv = hit && hit.t.facts.find(x => x.id === last.itemId).level; lists = hit && [hit.t.factSessions[lv]]; }
  if (!hit) return null;
  const list = lists[0]; let idx = list.findIndex(x => x.ids.includes(last.itemId));
  let target = list[idx], tTopic = hit.t, tModel = hit.m;
  // تسک ۱۳: کارت «جلسه‌ی بعدی» فقط وقتی جلسه‌ی قبلی تمام شده
  if (!target || !isSessionDone(state, target)) return null;
  {
    while (list[idx + 1] && isSessionDone(state, list[idx + 1])) idx++;
    if (list[idx + 1]) { target = list[idx + 1]; idx++; }
    else { const nx = flat[flat.indexOf(hit) + 1]; const nl = nx && (last.kind === 'term' ? nx.t.termSessions : nx.t.factSessions[hit.t.facts.find(x => x.id === last.itemId)?.level || 'basic']); if (nx && nl?.length) { target = nl[0]; idx = 0; tTopic = nx.t; tModel = nx.m; } }
  }
  if (isSessionDone(state, target)) return null;
  const route = target.kind === 'term' ? `#/study/${target.subId}/${target.sessionNum}` : `#/facts/${target.subId}/s${target.section}/${target.level}/sessions/${target.n}`;
  return { route, courseId: tModel.courseId, courseName: tModel.course.name, topicName: tTopic.name, n: idx + 1, kind: target.kind };
}

// V6.4.7.19: مسیر زیر «ادامه مطالعه»: نام درس ‹ نوع بخش (اصطلاحات / چکیده‌ها) ‹ نام مبحث ‹ جلسه n — به جای خط فاصله، همان فلش سرصفحه (CRUMB_ARROW)
const continueTrailHtml = info => [info.courseName, info.kind === 'term' ? 'اصطلاحات' : 'چکیده‌ها', info.topicName, `جلسه ${info.n}`]
  .map(x => `<span class="continue-seg">${esc(x)}</span>`)
  .join(`<span class="continue-sep" aria-hidden="true">${CRUMB_ARROW}</span>`);

async function renderHome() {
  const continueInfo = await getContinueInfo();
  const dueCount = appState.currentSub ? await countDueToday(appState.currentSub) : 0;
  const factDue = appState.currentSub ? await countDueFactsToday(db, appState.currentSub) : 0;
  const backupBanner = await backupBannerHtml();
  const hero = await homeUi.renderHero();
  const goalCard = await statsUi.renderHomeGoal();
  // هیچ مطالعه‌ای ثبت نشده ← «انتخاب اولین درس»؛ جلسه‌ی نیمه‌تمام ← کارتی نیست (دکمه‌ی «مطالعه» همان‌جا برمی‌گردد)
  const started = (await getStudyState()).studied.size > 0;
  const cont = continueInfo
    ? `<button class="continue-card" data-continue-route="${esc(continueInfo.route)}" style="--course-art:${courseArtUrl(continueInfo.courseId).replace(/"/g, '&quot;')}"><span class="continue-art" aria-hidden="true"></span><span class="continue-shade" aria-hidden="true"></span>
        <span class="continue-ic">${ic('bookPlay', 26)}</span><span class="continue-copy"><b>جلسه‌ی بعدی</b><small>${continueTrailHtml(continueInfo)}</small></span></button>`
    : started ? '' : `<button class="continue-card" data-view="all-courses" style="--course-art:${courseArtUrl('generic').replace(/"/g, '&quot;')}"><span class="continue-art" aria-hidden="true"></span><span class="continue-shade" aria-hidden="true"></span>
        <span class="continue-ic">${ic('bookPlay', 26)}</span><span class="continue-copy"><b>انتخاب اولین درس</b><small>یک درس انتخاب کن و مسیرت را شروع کن</small></span></button>`;

  return `
    <div class="container home-v62 home-v64">
      ${backupBanner}
      ${hero}
      ${homeUi.searchHtml()}
      ${cont}

      ${(dueCount + factDue) > 0 ? `
        <section class="due-queue-card home-review-card" aria-label="مرورهای آماده امروز">
          <span class="due-queue-icon">${ic('clock', 22)}</span>
          <span class="due-queue-info"><b class="due-queue-title">مرورهای آماده امروز</b><small class="due-queue-sub">${dueCount} اصطلاح و ${factDue} چکیده · مرور فاصله‌دار</small></span>
          <div class="home-review-actions">
            ${dueCount > 0 ? `<button type="button" class="home-review-action" data-start-review>مرور اصطلاحات ${ic('chevronLeft', 13)}</button>` : ''}
            ${factDue > 0 ? `<button type="button" class="home-review-action fact" data-start-fact-review>مرور چکیده‌ها ${ic('chevronLeft', 13)}</button>` : ''}
          </div>
        </section>
      ` : ''}

      ${goalCard}

    </div>
  `;
}
  return { renderHome };
}
