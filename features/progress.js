// ============================================================
// features/progress.js — صفحه‌ی «پیشرفت من» (`renderProgress`: کارت‌های آمار، فعالیت، عملکرد، تسلط، دستاوردها، خلاصه‌ی هوشمند)؛ استخراج‌شده از app.js در V6.5.4.36 (فاز ۳، جابه‌جایی خالص)
// ============================================================
// فهرست بخش‌ها: ۱) وابستگی‌ها (importهای مستقیم و `ctx`) · ۲) بدنه‌ی منتقل‌شده (فقط `renderProgress`) · ۳) خروجی
// بدنه (۱۰۶ خط، 5304 بایت) عیناً همان متن بلوک صفحه‌ی پیشرفت در app.js است؛ عمداً بدون ویرایش و بدون تورفتگی اضافه نگه داشته شده
// تا بایت‌به‌بایت قابل مقایسه بماند (بنر در app.js ماند و خط `createProgressPage(...)` جای بدنه نشست).
// مرز با منطق (طبق دستور): محاسبه‌ی رگه، روزهای فعال و دستاوردها (`computeStreak`، `getActiveDays`، `computeAchievements`) در همان بخش‌های خودشان در app.js ماندند؛
// این صفحه فقط آن‌ها را صدا می‌زند و از ctx می‌گیرد (به state مشترک گره نخورده است: `let` و بازتخصیص ندارد).
// وابستگی‌ها: ۴ مورد import مستقیم (`core/db.js`، `core/srs.js`، `core/fa-digits.js`) + ۱۱ مورد با createProgressPage(ctx):
//   ثابت‌ها (`appState`، `esc`، `ic`، `statsUi`، `renderCalendar` ← خروجی createPersianCalendar که پیش از این بخش ساخته می‌شود) و اعلان‌های تابع hoisted
//   (`computeAchievements`، `computeStreak`، `countDueToday`، `currentTerms`، `getActiveDays`، `getAllMastery`)؛ همه پیش از فراخوانی تعریف یا hoisted؛ بازتخصیص ندارند.
// خروجی: { renderProgress } ← فقط تابع رندر صفحه در app.js (داخل تابع = زمان اجرا، نه eager).
// state/listener: `let` سطح‌بالا و listener ندارد ✅ (دکمه‌ی «بگیر» را `bindEvents` در app.js می‌بندد).
// ============================================================

import { db } from '../core/db.js';
import { masteryLevel, MASTERY_LABELS } from '../core/srs.js';
import { pctFa } from '../core/fa-digits.js';

export function createProgressPage(ctx) {
  const { appState, computeAchievements, computeStreak, countDueToday, currentTerms, esc, getActiveDays, getAllMastery, ic, renderCalendar, statsUi } = ctx;
async function renderProgress() {
  const streak = await computeStreak();
  const activeDays = await getActiveDays();
  const achievements = await computeAchievements();
  const unlockedCount = achievements.filter(a => a.unlocked).length;

  const allMastery = appState.currentSub ? await getAllMastery(appState.currentSub) : [];
  const totalTerms = appState.currentSub ? currentTerms().length : 0;

  const counts = { new: 0, learning: 0, consolidated: 0, mastered: 0, relearning: 0 };
  for (const m of allMastery) counts[masteryLevel(m)]++;
  counts.new += Math.max(0, totalTerms - allMastery.length);

  const subId = appState.currentSub;
  let totalAnswers = 0, correctAnswers = 0;
  if (subId) {
    try {
      totalAnswers = await db.answers.where({ subId }).count();
      correctAnswers = await db.answers.where({ subId, correct: 1 }).count();
    } catch (e) {}
  }
  const accuracy = totalAnswers ? Math.round((correctAnswers / totalAnswers) * 100) : 0;

  const dueCount = subId ? await countDueToday(subId) : 0;
  const masteryTotal = Math.max(1, totalTerms);
  const pctMastered = Math.round(((counts.mastered + counts.consolidated) / masteryTotal) * 100);

  return `
    <div class="container progress-v3">
      <div class="progress-page-title">پیشرفت من</div>
      ${await statsUi.renderCards()}
      <p class="progress-explainer">
        سه لایه را جدا نگه می‌داریم: فعالیت (چقدر کار کردی)، عملکرد (چقدر درست جواب دادی) و تسلط (چقدر در حافظه‌ات مانده).
      </p>

      <section class="progress-block">
        <h2>${ic('flame', 20)} فعالیت</h2>
        <div class="stats-grid">
          <div class="stat-card"><div class="stat-value">${streak}</div><div class="stat-label">روز پیوسته</div></div>
          <div class="stat-card"><div class="stat-value">${activeDays.size}</div><div class="stat-label">روز فعال</div></div>
          <div class="stat-card"><div class="stat-value">${dueCount}</div><div class="stat-label">مرور موعد</div></div>
          <div class="stat-card"><div class="stat-value">${unlockedCount}/${achievements.length}</div><div class="stat-label">دستاورد</div></div>
        </div>
        <div class="calendar-widget">
          <div class="calendar-header"><div class="calendar-title">تقویم مطالعه</div></div>
          ${renderCalendar(activeDays)}
        </div>
      </section>

      <section class="progress-block">
        <h2>${ic('trendingUp', 20)} عملکرد</h2>
        <div class="stats-grid">
          <div class="stat-card"><div class="stat-value">${pctFa(accuracy)}</div><div class="stat-label">دقت آزمون</div></div>
          <div class="stat-card"><div class="stat-value">${totalAnswers}</div><div class="stat-label">کل پاسخ</div></div>
          <div class="stat-card"><div class="stat-value">${correctAnswers}</div><div class="stat-label">درست</div></div>
          <div class="stat-card"><div class="stat-value">${totalAnswers - correctAnswers}</div><div class="stat-label">غلط</div></div>
        </div>
      </section>

      <section class="progress-block">
        <h2>${ic('layers', 20)} تسلط</h2>
        <div class="mastery-overview">
          <div class="mastery-bar">
            ${['mastered', 'consolidated', 'learning', 'relearning', 'new'].map(level => {
              const pct = (counts[level] / masteryTotal) * 100;
              if (!pct) return '';
              return `<div class="mastery-segment mastery-${level}" style="width:${pct}%" title="${MASTERY_LABELS[level]}: ${counts[level]}"></div>`;
            }).join('')}
          </div>
          <div class="mastery-legend">
            ${['mastered', 'consolidated', 'learning', 'relearning', 'new'].map(level => `
              <div class="mastery-legend-item">
                <span class="mastery-dot mastery-${level}"></span>
                <span>${MASTERY_LABELS[level]}</span>
                <b>${counts[level]}</b>
              </div>
            `).join('')}
          </div>
        </div>
        <div class="mastery-summary">
          <div class="mastery-summary-value">${pctFa(pctMastered)}</div>
          <div class="mastery-summary-label">از اصطلاحات این درس، در حافظه بلندمدت</div>
        </div>
      </section>

      <section class="progress-block">
        <h2>${ic('trophy', 20)} دستاوردها</h2>
        <div class="achievements-list">
          ${achievements.map(a => `<div class="achievement ${a.unlocked ? 'unlocked' : ''}" title="${esc(a.title)}">${a.icon}</div>`).join('')}
        </div>
      </section>

      <section class="progress-block">
        <h2>${ic('sparkles', 20)} خلاصه هوشمند</h2>
        <div class="ai-summary-card">
          <div class="ai-summary-header">
            <div class="ai-summary-icon">${ic('sparkles', 18)}</div>
            <div class="ai-summary-title">وضعیت کلی</div>
            <button class="btn sm primary" id="aiSummaryBtn">بگیر</button>
          </div>
          <div class="ai-summary-content" id="aiSummaryContent">برای دریافت خلاصه وضعیت، روی «بگیر» بزن.</div>
        </div>
      </section>
    </div>
  `;
}
  return { renderProgress };
}
