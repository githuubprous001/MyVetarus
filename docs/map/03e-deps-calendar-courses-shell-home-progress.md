# docs/map/03e-deps-calendar-courses-shell-home-progress — جدول وابستگی: Persian Calendar، All Courses، Drawer/Bottom nav/Topbar، Home، Progress
> **سابقه‌ی تحلیل (وضعیت: V6.5.4.64).** شماره‌خط‌ها و «فعلی»ها مربوط به زمان نوشتن‌اند؛ جای امروز: `index/app-index.md` و MAP.md §۲. importهایی که اینجا «بی‌مصرف مانده» گزارش شده‌اند در V6.5.4.58 حذف شدند.
> جزئیات MAP.md (بخش‌های قدیمی: ۳٫۱۴–۳٫۱۸؛ خط‌های 464–529 از MAP.md پیش از اسلیم). فهرست: [MAP.md](../MAP.md)

### ۳٫۱۴ جدول وابستگی «Persian Calendar» — تأییدشده ✅ (فاز ۳؛ شماره‌خط‌های مبنا: **V6.5.4.31**؛ استخراج‌شده در V6.5.4.32)

روش: `acorn` + `eslint-scope` (همان اسکریپت ۳٫۱۲) روی `app.js`ِ V6.5.4.31 + grep روی `tests/`، `scripts/`، `ui/`، `features/`. هیچ خطی از بلوک ویرایش نشد.

- **بلوک:** `۹۵۹–۱۰۲۴` (۶۶ خط) زیر بنر `PERSIAN CALENDAR` (۹۵۸): `getPersianCalendarInfo` و `renderCalendar`. بنر در `app.js` ماند و خط `createPersianCalendar(...)` جای بدنه نشست (الگوی Charts).
- **وابستگی‌ها (۲، همه با `ctx`؛ import ندارد):** `esc` (ثابت، خط ۷۳) و `localDateStr` (اعلان تابع، hoisted)؛ بازتخصیص ندارند. فقط `Intl`/`Date` مرورگر.
- **خروجی:** `renderCalendar` ← تنها مصرف‌کننده `renderProgress` (خط ۱۲۰۳ در V6.5.4.31؛ **داخل تابع = زمان اجرا، نه eager**). `getPersianCalendarInfo` فقط داخلی است.
- **state/listener:** `let` سطح‌بالا ندارد ✅؛ listener ندارد ✅.
- **ترتیب فراخوانی:** چون مصرف eager نیست، جای طبیعی (همان بنر، خط ۹۶۰) کافی است؛ `esc` (۷۳) پیش از آن تعریف شده. بررسی `acorn` روی همه‌ی `createX`ها مشکلی نشان نداد.
- **تست:** هیچ تست ایستا یا e2e نام‌ها را نمی‌گیرد (فقط `verify-ui-coverage` نام کلاس CSS `calendar-widget` را در فهرست مؤلفه‌ها دارد). پوشش رفتاری: مقایسه‌ی قدیم/جدید در مرورگر (۲۰ تاریخ با ساعت ساختگی: آغاز/میان/پایان ماه‌های ۳۱، ۳۰ و ۲۹/۳۰ روزه و شروع از روزهای مختلف هفته؛ با سید activity برای ۲ تا ۴ «روز فعال»؛ دسکتاپ و موبایل) ← ۰ تفاوت، ۰ خطای کنسول.
- **ریسک:** خیلی کم ✅ (همان پیش‌بینی ۳٫۱۱).

### ۳٫۱۵ جدول وابستگی «All Courses» — تأییدشده ✅ (فاز ۳؛ شماره‌خط‌های مبنا: **V6.5.4.32**؛ استخراج‌شده در V6.5.4.33)

روش: `acorn` + `eslint-scope` روی `app.js`ِ V6.5.4.32 + grep روی `tests/`، `scripts/`، `ui/`، `features/`. هیچ خطی از بلوک ویرایش نشد.

- **بلوک:** `۱۰۵۰–۱۰۹۰` (۴۱ خط، ۲٬۹۴۲ بایت) زیر بنر `ALL COURSES` (۱۰۴۹): فقط `renderAllCourses`. بنر ماند و خط `createAllCourses(...)` جای بدنه نشست.
- **وابستگی‌ها (۱۰):** ۶ مورد مستقیم import — `courseProgress courseKindProgress` ← `core/progress.js`؛ `donut tickIcon DONUT_SIZE DONUT_STROKE` ← `core/liquid.js`؛ ۴ مورد با `ctx`: `esc` (ثابت)، `getStudyState` (ثابت)، `shownCourses` (ثابت)، `getModels` (اعلان تابع، hoisted)؛ همه پیش از فراخوانی تعریف شده‌اند؛ بازتخصیص ندارند. `app.js` همچنان همان importها را دارد (جابه‌جایی خالص؛ lint = ۲۵ هشدار مثل مبنا).
- **خروجی:** `renderAllCourses` ← فقط RENDER DISPATCHER (`case 'all-courses'`، داخل تابع = زمان اجرا، نه eager).
- **state/listener:** `let` سطح‌بالا و listener ندارد ✅ (کلیک/Enter/Space کارت‌ها را `bindEvents` می‌بندد و در `app.js` ماند).
- **⚠️ وابستگی تست (R1):** `tests/v64.mjs:926` (V6.4.7.9 بند ۱۳) از `read('../app.js')` از `async function renderAllCourses` تا اولین بنر `PROGRESS` بعد از آن برش می‌زند. بعد از استخراج، تابع در ماژول است (انتهای `readApp()`)، بنر PROGRESS بعد از آن نیست ← `indexOf` = ‑۱ ← برش تا انتهای متن (فقط همین ماژول) ادامه می‌یابد و **تست بدون تغییر همان رشته‌ها را در همان تابع می‌سنجد**. کنترل منفی (تغییر عمدی `cc-badge` در ماژول) تست را قرمز کرد. هیچ ورودی تست عوض نشد. ⚠️ هر ماژول تازه‌ای که بعد از `all-courses` در `APP_MODULES` بیاید، متن خودش را در برش این تست می‌گذارد (رشته‌ها همچنان فقط در این تابع‌اند).
- **درس:** کامنت سرآیند ماژول نباید عین رشته‌های لنگر تست (`async function renderAllCourses` و بنر `PROGRESS`) را داشته باشد؛ در اولین نسخه‌ی ماژول این رشته‌ها در کامنت آمده بود و برش تست را زودتر می‌برید (۱ قرمز؛ با بازنویسی کامنت رفع شد؛ بدنه‌ی منتقل‌شده هرگز تغییر نکرد).
- **ریسک:** کم ✅ (همان پیش‌بینی ۳٫۱۱).

### ۳٫۱۶ جدول وابستگی «Drawer + Bottom nav + Topbar» — تأییدشده ✅ (فاز ۳؛ شماره‌خط‌های مبنا: **V6.5.4.33**؛ استخراج‌شده در V6.5.4.34)

روش: `acorn` + `eslint-scope` روی `app.js`ِ V6.5.4.33 + grep روی `tests/`، `scripts/`، `ui/`، `features/`. هیچ خطی از بلوک‌ها ویرایش نشد.

- **بلوک‌ها:** (۱) `۸۴۶–۹۲۶` (۸۱ خط، ۴٬۸۹۴ بایت) زیر بنر «RENDER: Drawer»: `renderDrawer` و `renderTopbar`؛ (۲) `۹۲۹–۹۵۸` (۳۰ خط، ۱٬۳۳۱ بایت) زیر بنر «BOTTOM NAV»: `renderBottomNav`. دو بنر در `app.js` ماندند؛ خط `createShellNav(...)` جای بدنه‌ی اول و یک خط توضیح جای بدنه‌ی دوم نشست. ماژول: `features/shell-nav.js` (۱۲۹ خط).
- **وابستگی‌ها (۵، همه با `ctx`؛ import ندارد):** `LESSON_VIEWS` (ثابت، خط ۶۶)، `appState` (۱۸۷)، `esc` (۷۵)، `findSub` (۳۹۶)، `ic` (۴۰) — همه ثابت و پیش از خط ۸۴۶؛ بازتخصیص ندارند (نوشتن در خواص `appState` در جاهای دیگر app.js است، نه در این بلوک‌ها).
- **خروجی:** `renderBottomNav`، `renderDrawer`، `renderTopbar` ← فقط تابع رندر صفحه (خط‌های ۲۴۰۳–۲۴۰۶ در V6.5.4.33؛ داخل تابع = زمان اجرا، نه eager).
- **state/listener:** `let` سطح‌بالا ندارد ✅؛ listener ندارد ✅ (رویدادهای `hamburger`، `themeBtn`، `data-tab`، `focusModeBtn` و … در `bindEvents` در app.js می‌مانند).
- **جدا مانده طبق تحلیل:** `drawerTrapRelease` و `setDrawerOpen` (بخش «DRAWER HELPERS»، ۲۴۹۲ در V6.5.4.29 / ۲۳۸۴ فعلی) به‌خاطر `let` و listener؛ هیچ تغییری نکرد.
- **⚠️ وابستگی تست (R1) — سه تست `tests/v64.mjs`:** بند ۱۴ (V6.5.4.6، برش از `renderDrawer` تا `renderTopbar`)، منوی پایین (V6.5.4.10، `indexOf` + ۵۰۰ نویسه) و عنوان نوار بالا (V6.5.4.11، `indexOf` + ۹۰۰ نویسه) تابع را با `indexOf` در `read('../app.js')` پیدا می‌کنند. چون ترتیب نسبی توابع در ماژول همان است و برش‌ها طول ثابت یا بین دو تابع‌اند، **بدون تغییر** سبزند. کنترل منفی (تغییر عمدی `const navContent = isInLesson`، `appState.focusMode` و `gate1: 'آزمون‌ها'` در ماژول) هر سه را قرمز کرد. **درس ۳٫۱۵ رعایت شد:** کامنت‌های سرآیند ماژول (و کامنت توضیحی app.js) عین رشته‌ی «تعریف تابع + نام» این سه تابع را ندارند.
- **ریسک:** کم ✅ (همان پیش‌بینی ۳٫۱۱).

### ۳٫۱۷ جدول وابستگی «Home» — تأییدشده ✅ (فاز ۳؛ شماره‌خط‌های مبنا: **V6.5.4.34**؛ استخراج‌شده در V6.5.4.35)

روش: `acorn` (ترتیب `createX`) + شناسه‌های آزاد با checker زبان TypeScript 6.0.3 + grep روی `tests/`، `scripts/`، `ui/`، `features/`. هیچ خطی از بلوک ویرایش نشد. **⚠️ تفاوت با ۳٫۱۵/۳٫۱۶:** `eslint`/`eslint-scope` در محیط این نسخه نصب‌شدنی نبود (شبکه خاموش)؛ «no-undef بیرونی» با TypeScript (فقط کدهای ۲۳۰۴ و ۲۵۵۲ = «Cannot find name»، بیرون از پروژه) انجام شد. این ابزار روی مبنا کالیبره شد (ماژول‌های `features/` ← ۰ خطا؛ `app.js` ← فقط `XLSX` ×۱۴) و کنترل منفی داشت (حذف `esc` از `ctx` ← ۲ خطا).

- **بلوک:** `۸۵۶–۹۴۰` (۸۵ خط، ۵٬۵۲۵ بایت) زیر بنر `HOME` (۸۵۵): `getRecentCourses`، `getTodayCardsViewedCount`، `getContinueInfo`، `localSessNo`، `continueTrailHtml`، `renderHome`. بنر ماند و خط `createHomePage(...)` جای بدنه نشست (ماژول جدید `features/home.js`، ۱۰۹ خط؛ **در `ui/home.js` ادغام نشد**، ۳٫۱۳).
- **وابستگی‌ها (۱۸):** ۵ مورد مستقیم import — `CRUMB_ARROW` ← `ui/shared.js`؛ `countDueFactsToday` ← `core/fact-srs.js`؛ `courseArtUrl` ← `core/course-art.js`؛ `isSessionDone` ← `core/progress.js`؛ `db` ← `core/db.js`. ۱۳ مورد با `ctx`: ثابت‌ها `appState` (۱۸۸)، `esc` (۷۶)، `getStudyState` (۳۳۸)، `findSub` (۳۹۷)، `homeUi` (۴۲۳)، `statsUi` (۴۲۴)، `ic` (۴۰)؛ اعلان‌های تابع hoisted `backupBannerHtml` (۲۷۳۲)، `countDueToday` (۲۸۹)، `getAllStates` (۲۵۱)، `getModels` (۴۰۲)، `localDateStr` (۷۹)، `topicOfSessionNum` (۳۴۷). همه پیش از فراخوانی (خط ۸۵۶) تعریف یا hoisted‌اند؛ هیچ‌کدام بازتخصیص ندارند (`let` نیست).
- **خروجی:** `renderHome` ← فقط RENDER DISPATCHER (خط‌های ۲۳۳۰ و ۲۳۴۸ در V6.5.4.34؛ داخل تابع = زمان اجرا، نه eager ✅ با acorn).
- **state/listener:** `let` سطح‌بالا و listener ندارد ✅.
- **کد مرده:** `getRecentCourses`، `getTodayCardsViewedCount`، `localSessNo` در V6.5.4.63 حذف شدند، همراه چهار وابستگی `ctx` (`findSub`، `getAllStates`، `localDateStr`، `topicOfSessionNum`).
- **importهای تازه‌بی‌مصرف در `app.js`:** `CRUMB_ARROW`، `countDueFactsToday`، `courseArtUrl` (طبق رویه‌ی استخراج‌های قبلی دست نخوردند؛ `CRUMB_ARROW` را تست `v64.mjs:986` با `app.includes('CRUMB_ARROW }')` از خط import می‌خواند). ✅ در V6.5.4.58 حذف شدند.
- **ترتیب `createX` ✅:** `acorn` روی هر ۱۹ فراخوانی (۱۸ قبلی + `createHomePage`) ← ۰ مشکل؛ کنترل منفی (جابه‌جایی عمدی فراخوانی Home پیش از `homeUi`) ← ✗ با نام `homeUi` و `statsUi`. فراخوانی Home (۸۵۷) بعد از `homeUi`/`statsUi` (۴۲۳/۴۲۴ ← ۴۲۴/۴۲۵ فعلی) است.
- **⚠️ وابستگی تست (R1):** تنها ارجاع مستقیم: `tests/v64.mjs:986` (V6.4.7.19 بند ۴: کارت «ادامه مطالعه»)؛ با `read('../app.js')` (= `readApp`) رشته‌ها را در متن ماژول می‌یابد؛ **بدون تغییر سبز**. کنترل منفی (فاصله‌ی اضافه در `<small>${continueTrailHtml(continueInfo)}</small>` در یک کپی موقت) آن تست را قرمز کرد. تست `v64.mjs:926` (برش از `renderAllCourses`، بنر `PROGRESS`) بعد از افزودن `home` به `APP_MODULES` (انتهای فهرست) سبز ماند.
- **درس ۳٫۱۵ رعایت شد:** سرآیند `features/home.js` هیچ‌کدام از رشته‌های لنگر تست‌ها (بنرهای `// ============ …`، `async function renderAllCourses`، «فکت»، `.focus()`) را عیناً ندارد ← از این بابت ۰ قرمز.
- **مقایسه‌ی مرورگری و تست‌ها ✅:** قدیم/جدید (Chromium، دسکتاپ و موبایل، ۴ حالت × کلیک تک‌تک کنترل‌ها) عیناً برابر، ۰ خطای کنسول؛ `make test` = ۳۳۸ ✓ / ۰ ✗؛ `make lint` = ۰ خطا / ۲۵ هشدار؛ smoke = ۲۳/۲۳؛ e2e مرتبط به تفکیک نام = مبنا (`v64.py` ۶۲۷/۴ + crash در `v64.py:1117`، `v6548.py` ۶۰/۰، `v6549.py` ۸۰/۴، `v65412.py` ۱۲۹/۰).
- **ریسک:** کم ✅ (پیش‌بینی ۳٫۱۱: «کم تا متوسط» — وابستگی‌ها زیاد ولی همه const/hoisted بودند).

### ۳٫۱۸ جدول وابستگی «Progress (صفحه)» — تأییدشده ✅ (فاز ۳؛ شماره‌خط‌های مبنا: **V6.5.4.35**؛ استخراج‌شده در V6.5.4.36)

روش: مثل ۳٫۱۷ (`acorn`؛ شناسه‌های آزاد با checker زبان TypeScript 6.0.3 — **⚠️ نه eslint**، چون در این محیط نصب‌شدنی نبود، کالیبره‌شده روی مبنا — و grep روی `tests/`، `scripts/`، `ui/`، `features/`). هیچ خطی از بلوک ویرایش نشد.

- **بلوک:** `۸۶۴–۹۶۹` (۱۰۶ خط، ۵٬۳۰۴ بایت) زیر بنر `PROGRESS` (۸۶۳): فقط `renderProgress`. بنر ماند و خط `createProgressPage(...)` جای بدنه نشست (ماژول جدید `features/progress.js`).
- **گره‌خوردگی با منطق Progress/Streak/Achievements (طبق دستور بررسی شد): ندارد ✅.** `renderProgress` فقط توابع `computeStreak`، `getActiveDays` و `computeAchievements` را **صدا می‌زند**؛ تعریف آن‌ها (بخش‌های STREAK/ACHIEVEMENTS، خط‌های ۵۸۱–۶۳۳ در V6.5.4.35؛ `STUDY_ACTIVITY_TYPES` در خط ۷۱ و `ACHIEVEMENTS` سطح‌ماژول) در `app.js` ماند و از `ctx` می‌آید. `let` مشترک و بازتخصیص ندارد.
- **وابستگی‌ها (۱۵):** ۴ مورد مستقیم import — `db` ← `core/db.js`؛ `masteryLevel MASTERY_LABELS` ← `core/srs.js`؛ `pctFa` ← `core/fa-digits.js`. ۱۱ مورد با `ctx`: ثابت‌ها `appState`، `esc`، `ic`، `statsUi`، `renderCalendar` (خروجی `createPersianCalendar`، ساخته‌شده در خط ۸۵۵ ← **پیش از** فراخوانی Progress در ۸۶۵؛ هر دو شماره در V6.5.4.36 ✅)؛ اعلان‌های تابع hoisted `computeAchievements`، `computeStreak`، `countDueToday`، `currentTerms`، `getActiveDays`، `getAllMastery`. بازتخصیص ندارند.
- **خروجی:** `renderProgress` ← فقط RENDER DISPATCHER (`case 'progress'`، داخل تابع = زمان اجرا، نه eager).
- **importهای `app.js`:** `masteryLevel`، `MASTERY_LABELS`، `pctFa` همچنان در `app.js` import می‌شوند (جابه‌جایی خالص؛ `lint` = ۰ خطا / ۲۵ هشدار مثل مبنا).
- **ترتیب `createX` ✅:** `acorn` روی هر ۲۰ فراخوانی ← ۰ مشکل. فراخوانی Progress (۸۶۵) پس از `createPersianCalendar` (۸۵۵) است.
- **⚠️ وابستگی تست (R1):** هیچ تستی رشته‌ای از داخل بلوک را مستقیم نمی‌سنجد (grep روی `renderProgress`، `progress-v3`، `aiSummaryBtn`، `mastery-segment`، `achievements-list` … ← ۰). تنها لنگر مرتبط، بنر `// ============ PROGRESS` در `tests/v64.mjs:926` است که در `app.js` ماند (قبل از متن ماژول‌ها)؛ `<li>${tickIcon(cp.p, 15)}` در ماژول Progress نیست، پس شمارش «دو» در برش تست ۹۲۶ تغییر نکرد (آن تست سبز ماند). اسکریپت `scripts/verify-ui-coverage.mjs` کلاس‌های `progress-block`، `stat-card`، `calendar-widget`، `mastery-overview` را از راه `readApp()` در ماژول می‌یابد.
- **درس ۳٫۱۵ رعایت شد:** سرآیند ماژول هیچ‌کدام از رشته‌های لنگر تست‌ها را عیناً ندارد؛ ۰ قرمز از این بابت.
- **ریسک:** کم ✅ (همان پیش‌بینی ۳٫۱۱: «کم تا متوسط» ← عملاً کم؛ فقط فراخوانی تابع).

