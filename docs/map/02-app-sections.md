# docs/map/02-app-sections — بخش‌ها و اتصال ماژول‌های app.js
> جزئیات MAP.md §۲ و §۳. فهرست: [MAP.md](../MAP.md)

**بازه‌ی خط، بنرها و توابع سطح‌بالا:** `index/app-index.md` (خودکار؛ `make index`). جدول دستی قدیمی برداشته شد.

## ترتیب `createX` (پیش از جابه‌جاکردن یا افزودن فراخوانی بخوان)

مقداری که مستقیم در `ctx` داده شود همان لحظه خوانده می‌شود؛ اگر `const` آن هنوز ساخته نشده باشد، برنامه بالا نمی‌آید (TDZ). ترتیب‌های وابسته:

- `createCard` پیش از `createHardProblem` و `createSearch` (`renderCard`).
- `createAIChat` پیش از `createSettings`، `createDeveloper` و `createCommandPalette`.
- `createExportImport` پیش از `createCommandPalette` (`exportJSON`).
- `createPersianCalendar` پیش از `createProgressPage` (`renderCalendar`).
- `createTermFull` پیش از `createFlashcard` (`openTermFull`).
- `createRenderer` آخرین فراخوانی است.

برای شکستن چرخه، `render` و چند نام دیگر به‌صورت `(...a) => fn(...a)` داده می‌شوند.

## بدنه‌های استخراج‌شده

زیر بنر آن‌ها فقط کامنت یا خط `createX(...)` مانده است؛ فهرست ماژول‌ها: MAP.md §۲؛ سابقه‌ی استخراج: فایل‌های `03` و `12`.
