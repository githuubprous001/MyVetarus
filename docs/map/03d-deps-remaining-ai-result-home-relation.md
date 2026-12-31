# docs/map/03d-deps-remaining-ai-result-home-relation — بخش‌های باقی‌مانده، وضعیت ترتیب، نتیجه‌ی AI Chat، رابطه‌ی HOME با ui/home.js
> **سابقه‌ی تحلیل (وضعیت: V6.5.4.64).** شماره‌خط‌ها و «فعلی»ها مربوط به زمان نوشتن‌اند؛ جای امروز: `index/app-index.md` و MAP.md §۲. importهایی که اینجا «بی‌مصرف مانده» گزارش شده‌اند در V6.5.4.58 حذف شدند.
> جزئیات MAP.md (بخش‌های قدیمی: ۳٫۱۱–۳٫۱۳؛ خط‌های 399–463 از MAP.md پیش از اسلیم). فهرست: [MAP.md](../MAP.md)

### ۳٫۱۱ بخش‌های مستقل باقی‌مانده — اندازه و ریسک (برای تأیید ترتیب بعدی)

روش: `acorn` روی بخش‌های بخش ۲ (V6.5.4.29): نام‌های تعریف‌شده، استفاده‌ی بیرونی، استفاده‌ی eager (هنگام ارزیابی ماژول)، `let`ِ مشترک و دستورهای سطح‌ماژول. «ریسک» برآورد من است. بدنه‌ی هر استخراج باید جابه‌جایی خالص با اثبات بایتی باشد.

| # | بخش | بازه (V6.5.4.29) | خط | وابسته‌ها | `let` مشترک | Listener | یادداشت ریسک | ریسک |
|---|---|---|---|---|---|---|---|---|
| ۱ | PERSIAN CALENDAR | ۹۵۶–۱۰۲۳ | ۶۸ | ۲ | ندارد | ۰ | تنها استفاده‌ی بیرونی `renderCalendar` در صفحه‌ی Progress (داخل تابع) | **خیلی کم** ✅ انجام شد (V6.5.4.32) |
| ۲ | ALL COURSES | ۱۱۱۱–۱۱۵۴ | ۴۴ | ۴+۶ import | ندارد | ۰ | یک استفاده: DISPATCHER (۳۱۴۹) | **کم** ✅ انجام شد (V6.5.4.33) |
| ۳ | Drawer + Bottom nav + Topbar | ۸۴۱–۹۵۵ | ۱۱۵ | ۵+۳ (دو بنر) | ندارد | ۰ | سه نام فقط از DISPATCHER؛ `drawerTrapRelease` در «DRAWER HELPERS» جدا می‌ماند | **کم** ✅ انجام شد (V6.5.4.34) |
| ۴ | HOME (`renderHome` و کمکی‌ها) | ۱۰۲۴–۱۱۱۰ | ۸۷ | ۱۳+۵ | ندارد | ۰ | فقط DISPATCHER (۳۱۴۸، ۳۱۶۶)؛ وابستگی زیاد ولی همه hoisted/const | **کم تا متوسط** ✅ انجام شد (V6.5.4.35؛ جدول ۳٫۱۷) |
| ۵ | PROGRESS (صفحه) | ۱۱۵۵–۱۲۶۲ | ۱۰۸ | ۱۱+۴ | ندارد | ۰ | فقط DISPATCHER (۳۱۶۵)؛ به PERSIAN CALENDAR و STREAK/ACHIEVEMENTS می‌رسد (بهتر بعد از ۱) | **کم تا متوسط** ✅ انجام شد (V6.5.4.36؛ جدول ۳٫۱۸) |
| ۶ | EXPORT / IMPORT | ۳۹۳۹–۳۹۹۱ | ۵۳ | ۱۰+۹ import | ندارد | ۰ | `exportJSON` در `createCommandPalette` (۴۰۴۲) **eager** ← فراخوانی باید پیش از ۴۰۴۲ باشد (جای طبیعی‌اش همان است) | **کم تا متوسط** ✅ انجام شد (V6.5.4.37؛ جدول ۳٫۱۹) |
| ۷ | PROGRESS / STREAK / ACHIEVEMENTS (منطق) | ۵۴۰–۶۲۸ | ۸۹ | ≤۶+۱ (سه بنر) | ندارد | ۰ | محاسبه‌ی خالص؛ مصرف‌کننده: Progress، AI `executeTool`. به‌نظر `core/` مناسب‌تر است تا `features/` | **کم** (ولی دسته‌ی دیگر) |
| ۸ | CARD (`renderCard`) | ۱۳۴۹–۱۴۲۰ | ۷۲ | ۷ | ندارد | ۰ | در `createHardProblem` (۲۲۶۸) **eager**؛ جای طبیعی (۱۳۴۹) قبل از آن است ✅. مصرف‌کنندگان: FCACT، Search، Hard/Problem، factsView | **متوسط** (پرمصرف) |
| ۹ | OFFLINE PREP + DEVELOPER | ۲۴۲۱–۲۵۹۸ | ۱۷۸ | ۱۳+۲ | ندارد | ۷ | `currentAiMode`/`testApiKey` فقط در زمان اجرا؛ بعد از AI یا هم‌زمان باید ساخته شود | **متوسط** |
| ۱۰ | SESSION BAR | ۱۲۶۳–۱۳۴۸ | ۸۶ | ۷+۸ | ندارد | ۲ | استفاده‌ی بیرونی از FCACT، FLIP و EVENTS (سه بخش پراکنده) | **متوسط** |
| ۱۱ | Flashcard + flip toggle | ۱۴۲۱–۱۴۴۹ و ۱۷۶۲–۱۸۶۴ | ۱۳۲ | ۱۹+۲ | ندارد | ۰ | به `studyCache` و Flashcard actions می‌رسد؛ دو بلوک ناپیوسته | **متوسط تا بالا** |
| ۱۲ | QUIZ (صفحه‌ی شروع آزمون) | ۱۸۶۵–۲۲۶۳ | ۳۹۹ | ۱۳+۴ | ندارد | ۰ | بزرگ‌ترین بخش؛ **سه دستور سطح‌ماژول** `onDropdownChange(...)` (۲۰۱۸–۲۰۲۰) ثبت می‌کنند؛ `quizElapsed` (تعریف در Answer handling) در صفحه‌ی شروع (۲۱۲۸، ۲۲۳۲) و QUIZ LOGIC (۳۶۷۲) هم استفاده می‌شود | **بالا** |

**مستقل نیستند (جدا از هم نمی‌روند / رد شده):** Flashcard actions (۱۴۵۰–۱۷۶۱؛ `termFullEl`/`termFullBusy` مشترک با `postRender`)، TOOLTIP+WRAP (۶۳۶–۸۴۰؛ دو listener سراسری `document` + دو `let`؛ `wrapStory` در `createStories` eager)، QUIZ LOGIC + Answer handling (۳۵۸۸–۳۹۳۸؛ دو listener سراسری `document`؛ `cancelCurrentQuiz` در `createCommandPalette` eager)، Empty/Error/Loading (listener سراسری)، TTS (`let ttsVoice` + ۳ listener)، Update banner/Shortcuts/Migration (رد شده در ۳٫۶)، EVENTS، RENDER DISPATCHER، ROUTE HANDLER، INIT، DEXIE HELPERS، LESSON LOADING (لایه‌ی داده، ۱۵۰ خط/۲۷ وابستگی)، STATE، CONSTANTS/HELPERS.

**ترتیب پیشنهادی (برای تأیید):** ۱) AI Chat (پس از تأیید راه حل ترتیب بالا؛ بزرگ‌ترین بدهی؛ ۵۲۴ خط)، سپس ۲) PERSIAN CALENDAR ← ALL COURSES ← Drawer/Bottom nav ← HOME ← PROGRESS (صفحه‌ها، هرکدام یک نسخه)، ۳) EXPORT/IMPORT، ۴) CARD و بعد Developer. QUIZ (۱۲) و Flashcard/Session bar را تا بعد از بخش‌های بالا نگه دارید.

### ۳٫۱۱-الف) وضعیت ترتیب پیشنهادی (به‌روز در V6.5.4.31)

ردیف‌های ۱ تا ۶، ۸ و ۹ و AI Chat استخراج شدند (V6.5.4.31 تا 39). بخش‌های پرریسک (Events، Render dispatcher، Flashcard، Quiz، Quiz logic، Session bar، نمای کامل اصطلاح) هم بعداً استخراج شدند (V6.5.4.41 تا 47؛ فایل‌های ۱۲). منطق Progress/Streak/Achievements، Tooltip/Wrap و لایه‌ی داده در `app.js` ماندند.

### ۳٫۱۲ نتیجه‌ی استخراج «AI Chat» — جدول وابستگی نهایی ✅ (V6.5.4.31؛ شماره‌خط‌های مبنا: **V6.5.4.30**)

روش: `acorn` + `eslint-scope` (متغیر آزاد بلوک‌ها، استفاده‌ی بیرونی به تفکیک eager/زمان اجرا، بازتخصیص) روی `app.js`ِ V6.5.4.30؛ نتیجه با بازسازی معکوس بایتی و `eslint no-undef` بیرونی راستی‌آزمایی شد. هیچ خطی از دو بلوک ویرایش نشد.

**۱) آنچه منتقل شد:** دو بلوک `۲۴۶۰–۲۹۳۲` (۴۷۳ خط) و `۳۸۴۰–۳۸۸۶` (۴۷ خط) = **۵۲۰ خط** (در ۳٫۱۰ «۵۲۴» آمده بود: شمارش بنرها هم شمرده شده بود؛ بنرها در `app.js` ماندند). ماژول: `features/ai-chat.js` (۵۶۱ خط) با `createAIChat(ctx)`؛ بدنه دو بلوک پشت‌سرهم با یک خط خالی، بنرهای فرعی «v6: حالت AI»، «v5: confirm helper»، «v5: executeTool»، «v5: sendChat» داخل ماژول.

**۲) ۲۱ وابستگی مستقیم (import)** — در ماژول: `resolveMode chatCompletion runAgent matchLocalIntent formatLocalAnswer flushOutbox fetchMe AiError AI_ERRORS SYSTEM_PROMPT` ← `core/ai-client.js`؛ `TOOLS` ← `core/agent-tools.js`؛ `countDueFactsToday loadFactMaps counters(factCounters) toggleHard(toggleFactHard)` ← `core/fact-srs.js`؛ `searchContent getContent` ← `content/search.js`؛ `loadLessonContent` ← `content/loader.js`؛ `masteryLevel` ← `core/srs.js`؛ `renderMarkdown` ← `ui/markdown.js`؛ `db` ← `core/db.js`. (تفاوت با ۳٫۱۰: `db` جزو ۲۱ import است؛ پس `ctx` همان ۳۰ نام ماند، نه ۲۹.)

**۳) ۳۰ نام با `ctx` از `app.js`** (هیچ‌کدام بازتخصیص ندارند ✅): `$ $$ aiAddChat aiClearChat aiGet aiGetAllChat aiSet API_URL appState closeModal computeAchievements computeLessonProgress computeStreak contentDeps countDueToday currentTerms DEV_MODE esc findSub getAllMastery getAllStates getDueTerms ic logActivity MODEL_FALLBACK openModalWithFocus shownCourses showStatus tk updateState`. ثابت‌ها (`$ $$ API_URL DEV_MODE MODEL_FALLBACK appState contentDeps esc findSub ic shownCourses tk`) همه پیش از خط ۲۲۸۰ تعریف شده‌اند (≤۴۰۰)؛ بقیه اعلان تابع (hoisted) هستند.

**۴) خروجی ماژول و مصرف بیرونی** (خط‌ها در V6.5.4.30):

| نام | مصرف بیرونی | نوع |
|---|---|---|
| `currentAiMode` | ۲۲۷۹ (`createSettings`)، ۲۳۴۴ (Developer)، ۳۲۶۰ (EVENTS) | **۲۲۷۹ = eager** |
| `openChatPanel` | ۳۸۸۹ (`createCommandPalette`) | **eager** |
| `testApiKey` | ۲۴۵۲ (Developer)، ۳۳۸۱ (EVENTS) | زمان اجرا |
| `buildAIContext`، `askModel` | ۳۲۶۲، ۳۲۶۳ (EVENTS) | زمان اجرا |
| `apiBase` | ۳۳۶۸ (EVENTS) | زمان اجرا |
| `updateFab` | ۳۳۷۱، ۳۳۷۴، ۳۳۸۲، ۳۳۸۵ (EVENTS)، ۴۰۹۰ (INIT) | زمان اجرا |
| `sendPendingReports` | ۳۳۷۱ (EVENTS)، ۴۰۷۶–۴۰۷۷ (INIT) | زمان اجرا |
| `toggleChatPanel` | ۴۰۹۳ (INIT) | زمان اجرا |

**۵) ترتیب فراخوانی `createX` (TDZ) — بررسی همه‌ی ۱۵ فراخوانی ✅** (اسکریپت `acorn` بیرون از پروژه؛ هر آرگومان `ctx`: یا اعلان تابع/import است یا `const/let`ی که خطش **پیش از** فراخوانی باشد، و محصول هیچ `createX`ی که بعد از آن بیاید نیست): `createJsonFetcher`(۳۲۸) ← `createFactsView`(۳۶۸) ← `createCatalog`(۳۹۸) ← `createCourseWindow`(۴۱۹) ← `createHome`(۴۲۰) ← `createStats`(۴۲۱) ← `createStories`(۲۲۶۷) ← `createHardProblem`(۲۲۷۰) ← `createSearch`(۲۲۷۳) ← `createCharts`(۲۲۷۶) ← **`createAIChat`(۲۲۸۰)** ← `createSettings`(۲۲۸۴) ← `createCommandPalette`(۳۳۷۶) ← `createOnboarding`(۳۳۷۹) ← `createHelp`(۳۳۸۲). `createAIChat` **باید** پیش از `createSettings` (مقدار `currentAiMode`) و `createCommandPalette` (مقدار `openChatPanel`) بیاید؛ کنترل منفی (جابه‌جایی عمدی بعد از `createSettings`) خطای ترتیب داد. ترتیب آینده: هر `createX` تازه باید این بررسی را دوباره بگذراند.

**۶) state/listener:** `let` سطح‌بالا ندارد ✅؛ ۱۴ listener (۷ در `bindChatEvents`، ۴ در `bindChatSetupEvents`، ۳ در `confirmToolAction`)، هیچ‌کدام سطح ماژول/سراسری ✅. `appState.chatFullscreen` را همین ماژول و `init` می‌نویسند (V6.5.4.30: خط ۴۲۶۶ در تحلیل ۳٫۱۰).

**۷) اثبات و آزمون:** بازسازی معکوس (ماژول ← جای دو بلوک، حذف یک `import` و چهار خط فراخوانی، برگرداندن `APP_VERSION`) `app.js`ِ V6.5.4.30 را بایت‌به‌بایت ساخت؛ هر بلوک در ماژول یک‌بار و در `app.js` جدید صفر بار است. `eslint no-undef`: `ai-chat.js` صفر خطا؛ `app.js` فقط `XLSX` (۱۴، مثل مبنا)؛ کنترل منفی (حذف `esc` از `ctx`) خطا داد. مقایسه‌ی رفتاری مرورگر (Chromium دسکتاپ و موبایل، `/api/**` و Mistral با `route` شبیه‌سازی‌شده): ۴۶ مرحله در هر نمایشگر — حالت none (پنل راه‌اندازی، نمایش کلید، ذخیره‌ی توکن خالی/۴۰۱، کلید با ۴۰۱/۴۰۳/۴۲۹/۵۰۰/قطع شبکه/موفق)، حالت وِت (ذخیره از تنظیمات، FAB، پنل و تمام‌صفحه، بستن/باز کردن، ارسال، ماندگاری تاریخچه، `use_history` روشن/خاموش، پاک‌کردن، چهار دکمه‌ی سریع)، ۱۲ ابزار خواندنیِ agent (همه جز `read_sessions` و `read_answers`؛ `search_content/get_content` هم روی صفحه‌ی چکیده‌ها) و چهار مسیر تأییدی (`mark_as_hard/problem`، `unmark_term`، `mark_fact_hard`؛ لغو و تأیید، وضعیت DB)، خطاها (۴۲۹ با پاسخ محلی، ۴۰۱، ۵۰۰، ۴۲۹ توکن، آفلاین)، Palette → دستیار، «خلاصه‌ی هوشمند»، flush صندوق گزارش، پاک‌کردن توکن — **عیناً برابر** (۰ تفاوت، ۰ خطای کنسول). کنترل منفی (حذف عمدی `classList.toggle('fullscreen')`) در مقایسه آشکار شد. `make test` = ۳۳۸ ✓ / ۰ ✗؛ `make lint` = ۰ خطا / ۲۵ هشدار؛ `smoke.py` = ۲۳/۲۳.

### ۳٫۱۳ رابطه‌ی بخش HOME در `app.js` با `ui/home.js` ✅ (V6.5.4.30؛ ثبت — بعداً در V6.5.4.35 طبق همین رابطه استخراج شد، جدول ۳٫۱۷)

این دو **تکراری نیستند؛ مکمل‌اند** (جلوگیری از کار دوباره):

- `ui/home.js` (`createHome`، ساخته‌شده در `app.js:۴۲۰`) ← **هدر/پروفایل/کاروسل/جستجوی صفحه‌ی اصلی**: `renderHero`، `searchHtml`، `renderResults`، `renderProfile`، `bindHome`، `bindResults`، `restartCarousel`، `stopCarousel` (هشت نامی که `app.js` از `homeUi` می‌گیرد: DISPATCHER، `postRender`، EVENTS، INIT).
- بخش HOME در `app.js` (بنر `HOME`، ۱۰۲۵–۱۱۱۰ در V6.5.4.30) ← **ترکیب‌کننده‌ی صفحه** `renderHome` (صدا زده از DISPATCHER ۳۰۰۸ و ۳۰۲۶): `homeUi.renderHero()` + `homeUi.searchHtml()` + کارت «ادامه‌ی مطالعه» (`getContinueInfo`، `continueTrailHtml`) + کارت «مرورهای آماده امروز» (`countDueToday`، `countDueFactsToday`) + `statsUi.renderHomeGoal()` (از `ui/stats.js`، `createStats`) + `backupBannerHtml`.
- پس بخش HOME وابسته‌ی `ui/home.js` است (از ثابت `homeUi` که **پیش‌شرط** است)، نه جایگزین آن. اگر روزی استخراج شود، مقصدش یک ماژول `features/home.js`ِ تازه (با `createHomePage`) است که `homeUi` و `statsUi` را از `ctx` بگیرد؛ **ادغام در `ui/home.js` نباید انجام شود** (جداکردن «سازنده‌ی بخش‌های ظاهری» از «تصمیم‌های جریان صفحه»).
- سه تابع مرده‌ی این بخش (`getRecentCourses`، `getTodayCardsViewedCount`، `localSessNo`) در V6.5.4.63 حذف شدند؛ بدنه‌ی صفحه اکنون `features/home.js` است.

