// ============================================================
// features/stories.js — صفحه‌ی داستان‌ها (نمای داستان درس)؛ استخراج‌شده از app.js در V6.5.4.26 (فاز ۳، جابه‌جایی خالص)
// ============================================================
// فهرست بخش‌ها (به ترتیب در بدنه):
//   ۱) renderStories: داستان انتخاب‌شده‌ی درس (appState.storyIdx) را با اصطلاح‌های قابل‌کلیک (wrapStory) می‌سازد؛ بدون داستان ← حالت خالی؛ دکمه‌های «داستان N» با data-story
//
// نکته‌ی جابه‌جایی: بدنه (از `function renderStories` تا پایان همان تابع) عیناً همان ۲۱ خط بخش STORIES در app.js است؛
// عمداً بدون هیچ ویرایش و بدون تورفتگی اضافه نگه داشته شده تا متن بایت‌به‌بایت قابل مقایسه بماند.
// وابستگی‌ها: ۶ مورد از app.js با createStories(ctx) (الگوی features/help.js)؛ هیچ‌کدام بازتخصیص ندارند
//   (appState و esc ثابت‌اند؛ currentStories/currentTerms/wrapStory/renderEmptyState اعلان تابع‌اند و hoist می‌شوند).
// خروجی به بیرون: فقط { renderStories } (فراخوان: RENDER DISPATCHER، case 'stories').
// state مشترک: appState.storyIdx را این تابع می‌خواند و listener دکمه‌ی [data-story] در EVENTS (app.js) می‌نویسد؛ هر دو روی همان شیء appState‌اند.
// ============================================================

export function createStories(ctx) {
  const { appState, currentStories, currentTerms, esc, renderEmptyState, wrapStory } = ctx;
function renderStories() {
  const stories = currentStories();
  if (!stories.length) return `<div class="container">${renderEmptyState({ icon: 'bookMarked', title: 'داستانی موجود نیست', description: 'این درس داستان ندارد.' })}</div>`;
  const idx = Math.min(appState.storyIdx || 0, stories.length - 1);
  const s = stories[idx];
  const dict = {};
  currentTerms().forEach(t => Object.assign(dict, t.dict || {}));
  const wrapped = wrapStory(s.html, dict);
  return `
    <div class="container">
      <div class="story-view">
        <div class="story-title">${esc(s.title)}</div>
        <div class="story-sub">${esc(s.sub || '')}</div>
        <div class="story-content">${wrapped}</div>
        <div style="display:flex;gap:var(--s-2);margin-top:var(--s-5);justify-content:center;flex-wrap:wrap">
          ${stories.map((_, i) => `<button class="btn ${i === idx ? 'primary' : ''}" data-story="${i}">داستان ${i + 1}</button>`).join('')}
        </div>
      </div>
    </div>
  `;
}
  return { renderStories };
}
