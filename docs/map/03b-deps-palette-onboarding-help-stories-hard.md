# docs/map/03b-deps-palette-onboarding-help-stories-hard — جدول وابستگی: Command Palette، Onboarding، Help، Stories، Hard/Problem
> **سابقه‌ی تحلیل (وضعیت: V6.5.4.64).** شماره‌خط‌ها و «فعلی»ها مربوط به زمان نوشتن‌اند؛ جای امروز: `index/app-index.md` و MAP.md §۲. importهایی که اینجا «بی‌مصرف مانده» گزارش شده‌اند در V6.5.4.58 حذف شدند.
> جزئیات MAP.md (بخش‌های قدیمی: ۳٫۱–۳٫۵؛ خط‌های 179–285 از MAP.md پیش از اسلیم). فهرست: [MAP.md](../MAP.md)

### ۳٫۱ جدول وابستگی «Command Palette» — تأییدشده ✅ (فاز ۳، پیش از استخراج؛ شماره‌خط‌ها: **V6.5.4.22**)

روش: تحلیل متغیرهای آزاد بخش با parser (acorn؛ ابزار تحلیل بیرون از پروژه بود) + grep در ۱۳۹ فایل کد/تست/صفحه (بدون `data/lessons` و `docs`) + بررسی نوع تعریف و بازتخصیص هر وابستگی. نتیجه: **استخراج ایمن است**؛ وابستگی پنهان نبود. تنها ناسازگاری با جدول قبلی: `navigate` در فهرست وابستگی‌ها نبود (۱۸ ← **۱۹** وابسته‌ی غیرسراسری).

**الف) تعریف‌های درون بخش (۱۱؛ خط ۴۲۵۸–۴۵۰۲)**

| نام | نوع | خط | استفاده‌ی بیرون از بخش |
|---|---|---|---|
| `paletteFiltered` · `paletteIndex` · `paletteItems` | `let` | ۴۲۵۸ · ۴۲۵۹ · ۴۲۶۰ | ندارد |
| `buildPaletteItems` · `buildTermPaletteItems` · `buildFactPaletteItems` | تابع | ۴۲۶۲ · ۴۳۴۳ · ۴۳۷۰ | ندارد |
| `openPalette` | تابع | ۴۳۷۷ | `app.js:4808` (Ctrl/⌘+K در `init`) |
| `renderPaletteItem` · `renderPaletteResults` · `activatePaletteItem` | تابع | ۴۴۴۳ · ۴۴۵۲ · ۴۴۹۳ | ندارد |
| `closePalette` | تابع | ۴۵۰۰ | `app.js:4812` (Esc در `init`) |

**ب) وابستگی‌ها از بیرون بخش**

| نام | تعریف در `app.js` (خط) | نوع / بازتخصیص | در ماژول |
|---|---|---|---|
| `navigate` | `import` از `./core/router.js` (۱۱) | import؛ بدون وابستگی چرخه‌ای (`core/router.js` import ندارد) | **import مستقیم** از `../core/router.js` |
| `$` · `$$` · `esc` · `ic` | ۶۲ · ۶۳ · ۶۴ · ۴۰ | `const` پیش از بخش؛ بازتخصیص ندارد | ctx |
| `appState` | ۱۷۶ | `const` شیء؛ فقط خاصیتش تغییر می‌کند (بازتخصیص ندارد) | ctx |
| `factsView` · `shownCourses` | ۳۵۹ · ۳۸۶ | `const` پیش از بخش؛ بازتخصیص ندارد | ctx |
| `toast` · `toggleTheme` · `toggleTTS` · `currentTerms` · `termSessionNum` · `searchFacts` | ۸۹ · ۱۳۷ · ۱۴۷ · ۴۴۴ · ۳۴۰ · ۶۲۳ | تابع (hoisted)؛ بازتخصیص ندارد | ctx |
| `render` · `openLesson` · `cancelCurrentQuiz` · `exportJSON` · `openChatPanel` | ۳۳۱۱ · ۳۷۹۸ · ۳۹۷۲ · ۴۱۶۰ · ۴۲۲۲ | تابع (hoisted)؛ بازتخصیص ندارد | ctx |
| سراسری‌های مرورگر | — | `document` `localStorage` `CSS` `confirm` `setTimeout` `parseInt` `console` | بدون تغییر |

**ج) Event Listenerها** — همه درون بخش و روی عناصری که خود پالت می‌سازد: `input` (رویدادهای `input` و `keydown`: فیلتر، ↑ ↓ Enter Esc) و لایه‌ی `#paletteOverlay` (`click` برای بستن) در `openPalette`؛ `click` و `mouseenter` روی هر آیتم در `renderPaletteResults` (با هر رندر از نو ساخته می‌شوند). **هیچ** listener سراسری (`document`/`window`) و `removeEventListener` در بخش نیست.

**د) اتصال از بیرون (همه در `app.js` می‌مانند)**: فراخوانی `openPalette()` (۴۸۰۸) و `closePalette()` (۴۸۱۲) در `init()` که در پایان فایل (۴۸۷۷) صدا زده می‌شود؛ گارد شناسه‌ی DOM `#paletteOverlay` در ۴۰۱۵ (Enter آزمون) و ۴۷۱۴ (میانبرهای فلش‌کارت) و ۴۸۱۲. بدون `window.*`، `onclick` درون‌خطی یا `eval`. تست‌ها: `smoke.py` مورد ۱۸ (Ctrl+K ← چکیده ← Sheet)، `verify-ui-coverage` (نام مؤلفه‌ی `palette`)، `v64.mjs` (z-index کلاس `.palette-overlay` در CSS؛ تست «هیچ focus() بدون preventScroll» فهرست ثابت فایل دارد و `input.focus();` را استثنا می‌کند ← فایل `features/` را نمی‌خواند).

**ه) ترتیب بارگذاری:** ماژول فقط `import` دارد و در زمان بارگذاری چیزی صدا نمی‌زند. `createCommandPalette(...)` در `app.js` (خط ۴۲۵۹ جدید) بعد از همه‌ی وابسته‌های `const` اجرا می‌شود؛ برگشت `{ openPalette, closePalette }` فقط در `init()` (رویداد کاربر) مصرف می‌شود.

---

### ۳٫۲ جدول وابستگی «Onboarding» — تأییدشده ✅ (فاز ۳، پیش از استخراج؛ شماره‌خط‌ها: **V6.5.4.23**)

روش: تحلیل متغیرهای آزاد با پارسر (acorn) روی بازه‌ی ۴۲۶۲–۴۳۲۶ (ابزار بیرون از ZIP) + grep.

| نام | نوع و محل تعریف در `app.js` | بازتخصیص | ترتیب تعریف تا فراخوانی `createOnboarding` |
|---|---|---|---|
| `$` | `const` (خط ۶۳) | ندارد | پیش از فراخوانی ✅ |
| `ic` | `const` (خط ۴۰) | ندارد | پیش از فراخوانی ✅ |
| `aiGet`، `aiSet` | `function` (۲۸۶، ۲۸۷) | ندارد | hoisted ✅ |
| `isIosNotInstalled` | `import` از `core/backup.js` (خط ۳۷؛ **در جدول ۳ نبود**) | ندارد (binding وارداتی) | پیش از فراخوانی ✅ |
| `openModalWithFocus`، `closeModal` | `function` (۳۴۵۵، ۳۴۶۰؛ بخش MODAL HELPERS) | ندارد | hoisted ✅ |

- خروجی به بیرون: فقط `checkOnboarding` (یک فراخوان در `init()` با `setTimeout(..., 400)`؛ هیچ استفاده‌ی سطح‌بالا پیش از اجرای `createOnboarding`). `showOnboarding` فقط داخلی است.
- state مشترک: ندارد (هیچ `let` سطح‌بالا نیست). Listenerها: دو `addEventListener` روی عناصری که خودِ `showOnboarding` در پنجره می‌سازد → با بدنه جابه‌جا شدند.
- استفاده در تست‌های ایستا: هیچ تستی متن بخش را نمی‌خواند؛ پوشش از smoke (۲۰) و مقایسه‌ی رفتاری مرورگر.
- نتیجه: در ماژول فقط `{ $, ic, aiGet, aiSet, isIosNotInstalled, openModalWithFocus, closeModal }` از `ctx` گرفته می‌شود (۷ مورد؛ جدول ۳ پیشتر ۶ مورد نوشته بود).


### ۳٫۳ جدول وابستگی «Help» — تأییدشده ✅ (فاز ۳، پیش از استخراج؛ شماره‌خط‌ها: **V6.5.4.24**)

روش: تحلیل متغیرهای آزاد با پارسر (acorn) روی بازه‌ی ۴۲۶۶–۴۲۹۵ (ابزار بیرون از ZIP) + grep.

| نام | نوع و محل تعریف در `app.js` | بازتخصیص | ترتیب تعریف تا فراخوانی `createHelp` |
|---|---|---|---|
| `$` | `const` (خط ۶۴) | ندارد | پیش از فراخوانی ✅ |
| `esc` | `const` (خط ۶۶) | ندارد | پیش از فراخوانی ✅ |
| `ic` | `const` (خط ۴۰) | ندارد | پیش از فراخوانی ✅ |
| `openModalWithFocus`، `closeModal` | `function` (۳۴۵۶، ۳۴۶۱؛ MODAL HELPERS) | ندارد | hoisted ✅ |

- خروجی به بیرون: فقط `showHelpModal` (یک استفاده: `bindEvents`، خط ۳۵۳۲، `$('#helpBtn')?.addEventListener(...)`، داخل تابع و در زمان اجرای `init()`). `HELP_SECTIONS` فقط داخلی است.
- state مشترک: ندارد. Listener: یک `overlay.onclick` روی عنصری که `showHelpModal` پر می‌کند → با بدنه جابه‌جا شد.
- **تست ایستا حساس به ترتیب متن:** تست «راهنما (۶.۴.۶)» در `tests/v64.mjs` از `indexOf('const HELP_SECTIONS')` تا `indexOf('// ============ ROUTE HANDLER')` برش می‌زد؛ با متن چسبیده‌ی `readApp()` (ماژول‌ها بعد از `app.js`) این برش خالی می‌شد و تست قرمز می‌شد (در کپی موقت تأیید شد). فقط همان یک خط عوض شد: `seg = read('../features/help.js')`.
- نتیجه: در ماژول فقط `{ $, closeModal, esc, ic, openModalWithFocus }` از `ctx` گرفته می‌شود (۵ مورد؛ مطابق جدول ۳).


### ۳٫۴ جدول وابستگی «Stories» — تأییدشده ✅ (فاز ۳، پیش از استخراج؛ شماره‌خط‌ها: **V6.5.4.25**)

روش: grep روی `app.js` برای هر نام (تعریف، استفاده‌ی بیرونی، بازتخصیص) + اسکن دستورهای سطح ماژول (ستون ۰) + اسکن لنگرهای `indexOf/slice` در `tests/` و `scripts/`. بازه‌ی بلوک: ۲۲۶۱–۲۲۸۱ (۲۱ خط، تابع `renderStories`).

| نام | نوع و محل تعریف در `app.js` | بازتخصیص | ترتیب تعریف تا فراخوانی `createStories` |
|---|---|---|---|
| `appState` | `const` (خط ۱۷۹) | ندارد (فقط خاصیت‌ها تغییر می‌کنند) | پیش از فراخوانی ✅ |
| `esc` | `const` (خط ۶۷) | ندارد | پیش از فراخوانی ✅ |
| `currentTerms`، `currentStories` | `function` (۴۴۷، ۴۴۸) | ندارد | hoisted ✅ |
| `renderEmptyState` | `function` (۱۰۸) | ندارد | hoisted ✅ |
| `wrapStory` | `function` (۷۹۳) | ندارد | hoisted ✅ |

- خروجی به بیرون: فقط `renderStories` (یک استفاده: RENDER DISPATCHER، `case 'stories'`، خط ۳۳۷۶).
- state مشترک: `appState.storyIdx` (خواندن در بلوک؛ نوشتن در listener دکمه‌ی `[data-story]` در EVENTS، خط ۳۶۷۳) روی همان شیء `appState`؛ بازتخصیص متغیر نیست. Listener سطح ماژول در بلوک: ندارد.
- جدول تقریبی بخش ۳ `$` را هم وابستگی شمرده بود؛ در متن واقعی بلوک `$`/`$$` استفاده نشده است (تأیید با خواندن ۲۱ خط) ← ۶ وابستگی.
- تست ایستا: هیچ تستی با `indexOf/slice` روی متن این بلوک برش نمی‌زند (اسکن همه‌ی لنگرها)؛ فقط ورودی `APP_MODULES` اضافه شد.
- فراخوانی `createStories` در همان جای بلوک می‌نشیند؛ هیچ دستور سطح ماژولی بین تعریف و مصرف `renderStories` را فرا نمی‌خواند.


### ۳٫۵ جدول وابستگی «Hard/Problem» — تأییدشده ✅ (فاز ۳، پیش از استخراج؛ شماره‌خط‌ها: **V6.5.4.26**)

روش: grep روی `app.js` برای هر نام (تعریف، استفاده‌ی بیرونی، بازتخصیص) + اسکن دستورهای سطح ماژول (ستون ۰) + اسکن لنگرهای `indexOf/slice` در `tests/` و `scripts/`. بازه‌ی بلوک: ۲۲۶۵–۲۲۸۴ (۲۰ خط، تابع `renderHardOrProblem`).

| نام | نوع و محل تعریف در `app.js` | بازتخصیص | ترتیب تعریف تا فراخوانی `createHardProblem` |
|---|---|---|---|
| `appState` | `const` (خط ۱۸۰) | ندارد (فقط خوانده می‌شود) | پیش از فراخوانی ✅ |
| `tk` | `const` (خط ۲۲۹) | ندارد | پیش از فراخوانی ✅ |
| `currentTerms` | `function` (۴۴۸) | ندارد | hoisted ✅ |
| `getAllStates` | `function` (۲۴۳) | ندارد | hoisted ✅ |
| `renderEmptyState` | `function` (۱۰۹) | ندارد | hoisted ✅ |
| `renderCard` | `function` (۱۳۴۷) | ندارد | hoisted ✅ |

- خروجی به بیرون: فقط `renderHardOrProblem` (دو استفاده: RENDER DISPATCHER، `case 'hard'` و `case 'problem'`، خطوط ۳۳۵۸–۳۳۵۹).
- state مشترک: ندارد. Listener سطح ماژول در بلوک: ندارد. دکمه‌ی `id: 'gotoStudy'` را listener سطح ماژول بخش «Empty / Error / Loading» (خط ۱۲۵) مدیریت می‌کند و در `app.js` می‌ماند.
- جدول تقریبی بخش ۳ `$` را هم وابستگی شمرده بود؛ در متن واقعی بلوک `$`/`$$` و `esc` استفاده نشده است ← ۶ وابستگی.
- تست ایستا: هیچ تست یا اسکریپتی نام `renderHardOrProblem`/`gotoStudy` را نمی‌آورد و هیچ لنگر `indexOf/slice` در بازه‌ی بلوک نیست؛ فقط ورودی `APP_MODULES` اضافه شد.
- فراخوانی `createHardProblem` در همان جای بلوک می‌نشیند؛ هیچ دستور سطح ماژولی بین تعریف و مصرف آن را فرا نمی‌خواند.

