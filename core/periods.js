// ============================================================
// core/periods.js — بازه‌های روزانه/هفتگی/ماهانه براساس تقویم محلی کاربر (بخش ۱۲.۷ و ۱۸.۵)
// روز محلی: yyyy-mm-dd از ساعت محلی. هفته: از شنبه. ماه: ماه شمسی (جلالی) با Intl.
// زمان‌ها UTC (timestamp) ذخیره می‌شوند؛ تقسیم‌بندی روز فقط هنگام گزارش‌گیری انجام می‌شود.
// ============================================================

export function localDateStr(ts = Date.now()) {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
const startOfDay = ts => { const d = new Date(ts); d.setHours(0, 0, 0, 0); return d; };

function persianDay(date) {
  try { return parseInt(new Intl.DateTimeFormat('en-u-ca-persian-nu-latn', { day: 'numeric' }).format(date), 10) || date.getDate(); }
  catch { return date.getDate(); }
}

// → { from: ts, to: ts (انحصاری)، fromDay, toDay (رشته‌ی yyyy-mm-dd، شامل) }
export function periodRange(kind, now = Date.now()) {
  const d0 = startOfDay(now); let from = new Date(d0), to = new Date(d0);
  if (kind === 'daily') { to.setDate(to.getDate() + 1); }
  else if (kind === 'weekly') {
    const back = (d0.getDay() + 1) % 7;               // شنبه = ۶ → ۰
    from.setDate(from.getDate() - back); to = new Date(from); to.setDate(to.getDate() + 7);
  } else if (kind === 'monthly') {
    from.setDate(from.getDate() - (persianDay(d0) - 1));
    to = new Date(from); to.setDate(to.getDate() + 32);
    while (persianDay(to) !== 1) to.setDate(to.getDate() - 1);
  } else throw new Error('بازه نامعتبر: ' + kind);
  const last = new Date(to); last.setDate(last.getDate() - 1);
  return { from: from.getTime(), to: to.getTime(), fromDay: localDateStr(from.getTime()), toDay: localDateStr(last.getTime()) };
}
export const dayInRange = (day, r) => day >= r.fromDay && day <= r.toDay;      // رشته‌های ISO ترتیب‌پذیرند
export const tsInRange = (ts, r) => ts >= r.from && ts < r.to;
