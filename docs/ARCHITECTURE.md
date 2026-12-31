# ARCHITECTURE.md — معماری Vet-PWA: وضعیت فعلی و مقصد (مبنا: V6.5.4.22)

> ⚠️ «وضعیت فعلی» زیر مربوط به V6.5.4.22 است (استخراج `app.js` بعداً انجام شد). وضعیت امروز: `docs/MAP.md`.

> **فهرست بخش‌ها:** ۱) خلاصه · ۲) معماری فعلی · ۳) گراف وابستگی ماژول‌ها · ۴) الگوهای موجود · ۵) مشکلات معماری فعلی · ۶) معماری مقصد · ۷) اصول
>
> برچسب‌ها: ✅ = تأییدشده با grep/اجرا · ⚠️ = تأییدنشده. فهرست در `docs/MAP.md` و جزئیات خط‌به‌خط در `docs/map/`.

---

## ۱) خلاصه ✅
PWA آفلاین با ES Module؛ بدون bundler، بدون `package.json`. رابط با رشته‌های HTML ساخته می‌شود (`innerHTML`)، داده در IndexedDB (Dexie سراسری از `vendor/dexie.min.js`) و محتوا از `data/`. بخش بزرگ منطق در یک فایل (`app.js`، ۴۸۷۶ خط) است؛ بقیه به‌تدریج در `core/ content/ ui/` جدا شده‌اند.

## ۲) معماری فعلی ✅

```
index.html ── ۵ CSS (ترتیب مهم) ── vendor/dexie.min.js ── app.js (module)
app.js  (۶۳ بخش، ۲۱۵ تابع سطح‌بالا، ۵۴ const، ۱۸ let، یک appState)
  ├─ createFactsView(...)      ← features/facts-view.js
  ├─ createCatalog(...)        ← content/catalog.js
  ├─ createCourseWindow(...)   ← ui/course-window.js
  ├─ createHome(...)           ← ui/home.js
  └─ createStats(...)          ← ui/stats.js
core/    پایگاه داده، مطالعه‌ی یکتا، پیشرفت، مهاجرت، نوار مایع، ارقام فارسی
content/ بارگذاری و مدل‌سازی محتوا (loader، lesson-json، topics، search)
sw.js    کش آفلاین؛ بلوک PRECACHE تولیدی
worker/  بک‌اند AI (Cloudflare Worker) — جدا از کلاینت
```

## ۳) گراف وابستگی ماژول‌ها ✅
- **هیچ ماژولی `app.js` را import نمی‌کند** (grep روی ریشه، `core/`, `content/`, `ui/`).
- در ماژول‌های `core/ content/ ui/` چرخه‌ی import دیده نشد (از فهرست importها؛ تحلیل خودکار چرخه انجام نشد ⚠️).
- جهت وابستگی: `app.js` ← `ui/*`, `features/facts-view.js` ← `core/*`, `content/*`. نمونه‌ها: `ui/stats.js` ← `core/progress.js` ← `core/study-store.js` ← `core/periods.js`؛ `features/facts-view.js` ← `ui/shared.js`, `ui/back-to-links.js`, `content/search.js`.
- `content/search.js` و `content/topics.js` خالص‌اند (بدون DOM/Dexie؛ طبق سرآیند).

## ۴) الگوهای موجود ✅
- **`createX(deps)`**: وابستگی‌ها تزریق می‌شوند؛ مثال `createHome({ catalog, getStudyState, getProfile, navigate, ic, esc, renderEmptyState, factsView, db })` (`app.js:411`).
- **وضعیت مشترک رابط**: شیء `appState` (`app.js:176`) + ۱۸ `let` سطح‌بالا (۳ تای آن بین بخش‌هاست).
- **رندر**: `render()` ← `renderContentByView()` (switch روی `view`) ← `postRender()`؛ رویدادها در `bindEvents` (EVENTS، ۳۲۷ خط).
- **کلید پایدار**: ردیف‌ها با `subId::termId`.

## ۵) مشکلات معماری فعلی
| مشکل | شواهد |
|---|---|
| `app.js` همه‌چیز است: AI، آزمون، پالت، onboarding، تنظیمات، رندر | ✅ `docs/map/02-app-sections.md` (بخش ۲ قدیمی MAP) |
| هر قابلیت پراکنده در چند بخش (AI در ۵ نقطه، آزمون در ۳) | ✅ |
| وابستگی چرخه‌ای درون `app.js` (AI: `sendChat` ↔ CHAT PANEL) | ✅ `docs/map/03a…03f-deps-*.md` (بخش ۳ قدیمی MAP) |
| EVENTS و RENDER DISPATCHER به تقریباً همه‌چیز وصل‌اند (۴۵ و ۳۶ وابستگی) | ⚠️ تحلیل توکنی |
| تست‌های ایستا به متن `app.js` گره خورده‌اند (۵۵ خواندن در `v64.mjs`) | ✅ `docs/test-map/04-text-dependence.md` |
| precache پوشه‌ی جدید و زیرپوشه را نمی‌بیند | ✅ |
| `make e2e` با اولین شکست متوقف می‌شود و ۱۲ شکست مبنا دارد | ✅ |

## ۶) معماری مقصد (بلندمدت؛ فقط وقتی ساخته می‌شود که بخش مربوط استخراج شود)

```
VET-PWA/
├── index.html · app.js (ورود + هماهنگ‌کننده) · admin.html · sw.js (تولیدی)
├── CLAUDE.md · Makefile · VERSION
├── core/  content/  ui/            ← موجود
├── features/   (هر قابلیت یک فایل؛ فاز ۳)
│     command-palette.js · onboarding.js · help.js · charts.js · settings.js
│     ai-chat.js · stories.js · search.js · …
├── data/  lessons/<درس>/…  ·  exams/<درس>/{terms,facts}/ (اسکلت)
├── scripts/ · tests/ (+ tests/lib/source.mjs) · docs/ · worker/
```

## ۷) اصول
- هر فایل یک مسئولیت؛ `app.js` نقطه‌ی ورود و هماهنگ‌کننده؛ هدف فقط کم‌کردن خط نیست.
- ماژول‌ها وابستگی را با `createX(deps)` می‌گیرند، نه با دسترسی به سراسری‌های `app.js`. هیچ ماژولی در زمان بارگذاری چیزی را از ماژولِ درون چرخه صدا نمی‌زند.
- جابه‌جایی خالص: متن توابع بایت‌به‌بایت؛ فقط `import`/`export` اضافه می‌شود. فرمت‌کننده ممنوع.
- `features/` فعلاً تک‌فایلی و بدون زیرپوشه است (تا زمانی که `build-precache.mjs` بازگشتی شود).
- نمایش/منطق/داده فقط در حدی جدا می‌شوند که جابه‌جایی خالص اجازه می‌دهد؛ بازنویسی منطق جا ندارد.
