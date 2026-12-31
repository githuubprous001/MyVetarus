// ============================================================
// features/hard-problem.js — صفحه‌های «سخت» و «مشکل‌دار» (فهرست اصطلاح‌های علامت‌خورده)؛ استخراج‌شده از app.js در V6.5.4.27 (فاز ۳، جابه‌جایی خالص)
// ============================================================
// فهرست بخش‌ها (به ترتیب در بدنه):
//   ۱) renderHardOrProblem(type): اصطلاح‌های درس را با وضعیت ذخیره‌شده (isHard یا isProblem) فیلتر می‌کند؛ بدون مورد ← حالت خالی با دکمه‌ی «رفتن به مطالعه» (id=gotoStudy)؛ وگرنه شمارنده + شبکه‌ی کارت‌ها (renderCard)
//
// نکته‌ی جابه‌جایی: بدنه (از `async function renderHardOrProblem` تا پایان همان تابع) عیناً همان ۲۰ خط بخش HARD / PROBLEM در app.js است؛
// عمداً بدون هیچ ویرایش و بدون تورفتگی اضافه نگه داشته شده تا متن بایت‌به‌بایت قابل مقایسه بماند.
// وابستگی‌ها: ۶ مورد از app.js با createHardProblem(ctx) (الگوی features/stories.js)؛ هیچ‌کدام بازتخصیص ندارند
//   (appState ثابت و tk ثابت‌اند و پیش از فراخوانی تعریف می‌شوند؛ بقیه اعلان تابع‌اند و hoist می‌شوند).
// خروجی به بیرون: فقط { renderHardOrProblem } (فراخوان: RENDER DISPATCHER، case 'hard' و case 'problem').
// state مشترک: ندارد (appState فقط خوانده می‌شود). دکمه‌ی gotoStudy را listener سطح ماژول بخش «Empty / Error / Loading» در app.js مدیریت می‌کند، نه این ماژول.
// ============================================================

export function createHardProblem(ctx) {
  const { appState, currentTerms, getAllStates, renderCard, renderEmptyState, tk } = ctx;
async function renderHardOrProblem(type) {
  const terms = currentTerms();
  const states = await getAllStates();
  const map = {}; states.forEach(s => map[s.key] = s);
  const list = terms.filter(t => type === 'hard' ? map[tk(appState.currentSub, t.en)]?.isHard : map[tk(appState.currentSub, t.en)]?.isProblem);
  if (!list.length) {
    return `<div class="container">${renderEmptyState({
      icon: type === 'hard' ? 'flag' : 'alertTriangle',
      title: type === 'hard' ? 'هنوز اصطلاح سختی ثبت نکردی' : 'هنوز اصطلاح مشکل‌داری ثبت نکردی',
      description: type === 'hard' ? 'وقتی کارتی برات سخته، هنگام مطالعه علامتش بزن تا اینجا بیاد.' : 'کارت‌هایی که چند بار غلط بزنی، خودکار اینجا میان.',
      action: { label: 'رفتن به مطالعه', id: 'gotoStudy' }
    })}</div>`;
  }
  return `
    <div class="container">
      <div style="margin-bottom:var(--s-3);color:var(--text-3);font-size:var(--fs-sm)">${list.length} اصطلاح</div>
      <div class="cards-grid">${list.map(t => renderCard(t, map[tk(appState.currentSub, t.en)])).join('')}</div>
    </div>
  `;
}
  return { renderHardOrProblem };
}
