// ============================================================
// features/persian-calendar.js — تقویم ماه شمسی در صفحه‌ی «پیشرفت»؛ استخراج‌شده از app.js در V6.5.4.32 (فاز ۳، جابه‌جایی خالص)
// ============================================================
// بدنه (۶۶ خط: `getPersianCalendarInfo` و `renderCalendar`) عیناً همان متن بلوک `PERSIAN CALENDAR` در app.js است؛ عمداً بدون ویرایش
// و بدون تورفتگی اضافه نگه داشته شده تا بایت‌به‌بایت قابل مقایسه بماند (بنر در app.js ماند).
// وابستگی‌ها: ۲ مورد با createPersianCalendar(ctx): `esc` (ثابت، خط ۷۳) و `localDateStr` (اعلان تابع، hoisted)؛ هیچ import ندارد
//   (فقط `Intl`/`Date` مرورگر)؛ بازتخصیص ندارند.
// خروجی: { renderCalendar } ← فقط `renderProgress` در app.js (داخل تابع؛ زمان اجرا، نه eager). `getPersianCalendarInfo` فقط داخلی است.
// state/listener: `let` سطح‌بالا و listener ندارد ✅؛ هیچ تست ایستا نام‌هایش را با indexOf/slice نمی‌گیرد.
// ============================================================

export function createPersianCalendar(ctx) {
  const { esc, localDateStr } = ctx;
function getPersianCalendarInfo() {
  const now = new Date();
  const toLatin = (s) => String(s).replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));

  const parts = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
    year: 'numeric', month: 'numeric', day: 'numeric'
  }).formatToParts(now);
  const get = (t) => parts.find((p) => p.type === t)?.value || '';
  const curYear = toLatin(get('year'));
  const curMonth = toLatin(get('month'));

  let first = new Date(now);
  for (let i = 0; i < 40; i++) {
    const test = new Date(first);
    test.setDate(test.getDate() - 1);
    const tp = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { month: 'numeric', year: 'numeric' }).formatToParts(test);
    const tMonth = toLatin(tp.find((p) => p.type === 'month')?.value || '');
    const tYear = toLatin(tp.find((p) => p.type === 'year')?.value || '');
    if (tMonth === curMonth && tYear === curYear) first = test;
    else break;
  }

  const days = [];
  let d = new Date(first);
  for (let i = 0; i < 32; i++) {
    const dp = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
      month: 'numeric', day: 'numeric', year: 'numeric'
    }).formatToParts(d);
    const dM = toLatin(dp.find((p) => p.type === 'month')?.value || '');
    const dY = toLatin(dp.find((p) => p.type === 'year')?.value || '');
    if (dM !== curMonth || dY !== curYear) break;
    const pDay = dp.find((p) => p.type === 'day')?.value || '';
    days.push({ date: new Date(d), persianDay: pDay, iso: localDateStr(d.getTime()) });
    d = new Date(d);
    d.setDate(d.getDate() + 1);
  }

  const weekdayMap = { Sat: 0, Sun: 1, Mon: 2, Tue: 3, Wed: 4, Thu: 5, Fri: 6 };
  const dowEn = new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(first);
  const startOffset = weekdayMap[dowEn] ?? 0;

  const monthLabel = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
    month: 'long', year: 'numeric'
  }).format(now);

  return { monthLabel, days, startOffset, todayIso: localDateStr() };
}

function renderCalendar(activeDays) {
  const { monthLabel, days, startOffset, todayIso } = getPersianCalendarInfo();
  const dow = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];
  let cells = '';
  for (let i = 0; i < startOffset; i++) cells += '<div></div>';
  for (const day of days) {
    const isActive = activeDays.has(day.iso);
    const isToday = day.iso === todayIso;
    cells += `<div class="calendar-day ${isActive ? 'active' : ''} ${isToday ? 'today' : ''}">${esc(day.persianDay)}</div>`;
  }
  return `
    <div class="calendar-title" style="color:var(--text-3);font-size:var(--fs-xs);margin-bottom:var(--s-2);font-weight:600">${esc(monthLabel)}</div>
    <div class="calendar-grid">
      ${dow.map((d) => `<div class="calendar-dow">${d}</div>`).join('')}
      ${cells}
    </div>
  `;
}
  return { renderCalendar };
}
