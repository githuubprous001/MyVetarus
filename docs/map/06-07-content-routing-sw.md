# docs/map/06-07-content-routing-sw — مسیر بارگذاری محتوا، مسیریابی و Service Worker
> جزئیات MAP.md (بخش‌های قدیمی: ۶ و ۷؛ خط‌های 620–638 از MAP.md پیش از اسلیم). فهرست: [MAP.md](../MAP.md)

## ۶) مسیر بارگذاری محتوا ✅ (جزئیات داخلی ⚠️ فقط تا سطح تابع)

`data/courses.js` (`COURSES`؛ ردیف هر درس: `status` = `ready|beta|hidden`، `content.dir` برای «درس JSON» یا `terms/facts` برای قالب قدیمی) ← `content/catalog.js` (`createCatalog`) و `content/loader.js` (`visibleCourses`, `findSub`, `loadLessonContent`, `numSessions`) ← درس JSON: `content/lesson-json.js` (`createJsonFetcher`: `lesson.json` + `terms/*.json` + `facts/*.json`) ← مدل «درس ← مبحث ← جلسه»: `content/topics.js` ← در `app.js`: `getModels`، `loadLesson`، `currentTerms`.
وضعیت درس‌ها (`make lessons`، در کپی موقت) ✅: `physio1` درس JSON از V6.5.4.55 (`beta`: ۳ مبحث، ۲۰۰ اصطلاح و ۱۹۱ چکیده)؛ `physio2` و `physio3` درس JSON (`beta`: ۱۲ و ۱۱ مبحث، ۲۰۰ اصطلاح و ۱۹۰/۱۹۸ چکیده)؛ ۱۷ درس دیگر `hidden` با پوشه‌ی خالی (`.gitkeep`).

---

## ۷) مسیریابی و Service Worker

**مسیریابی** ✅ (`core/router.js`): `#/` خانه · `#/study[/<subId>[/<جلسه>]]` · `#/facts/<subId>[/s<N>/<basic|challenge>/<learn|review|list|sessions>[/<n>]]` · `#/course/<id>[/terms|facts]` · `#/results/<q>` · `#/quiz/<gate1|gate2|gate3|bidirectional>` · سایر `#/<view>`. توزیع‌کننده: `renderContentByView` (`features/renderer.js`) با `case`های: `home all-courses course results profile goals facts study gate1 gate2 gate3 bidirectional stories hard problem search charts settings privacy developer progress`. `handleRouteChange` در همان فایل.

**Service Worker و آفلاین** ✅:
- `scripts/build-precache.mjs` فهرست را از فایل‌های واقعی می‌سازد: همه‌ی `*.js|*.css` **ریشه** (به‌جز `sw.js`) + فقط فایل‌های `.js` **یک‌سطحیِ** `content/ core/ ui/` (`readdirSync` بدون بازگشت) + `assets/` + چند فایل ثابت + داده‌های درس (`contentUrls`).
- **`features/` از ۲-الف دیده می‌شود** ✅ (`RECURSIVE_DIRS` در `scripts/build-precache.mjs`؛ بازگشتی، فقط `*.js`؛ با فایل آزمایشی `features/_probe.js` و `features/sub/_probe2.js` وارد `sw.js` و `data/precache.json` شد و بعد از حذف خروجی‌ها بایت‌به‌بایت مثل قبل شدند). هر پوشه‌ی دیگر و زیرپوشه‌های `content/ core/ ui/` همچنان دیده نمی‌شوند. `styles/` هم بازگشتی (فقط `*.css`) دیده می‌شود.
- خروجی: `data/precache.json` + بلوک تولیدی `sw.js`؛ `buildHash` (SHA-1 هش محتوای همه‌ی فایل‌ها) نام کش‌ها را می‌سازد. مقدار فعلی و فهرست فایل‌ها: `data/precache.json`.
- استراتژی‌ها (V6.5.4.53، کامنت `sw.js`): `/api/*` عبور مستقیم؛ فایل‌های پیش‌کش و صفحه‌ی برنامه = فقط کش همان نسخه (نوشتن فقط در `install` با `addAll`)؛ سایر ناوبری‌ها = network-first؛ خارج از فهرست: فونت/تصویر cache-first، بقیه stale-while-revalidate. `buildHash` منطق `sw.js` را هم می‌بیند. آزمون: `tests/e2e/v65453.py`.

---

