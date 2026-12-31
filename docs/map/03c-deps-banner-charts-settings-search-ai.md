# docs/map/03c-deps-banner-charts-settings-search-ai — جدول وابستگی: Update banner (ردشد)، Charts، Settings، Search، تحلیل AI Chat
> **سابقه‌ی تحلیل (وضعیت: V6.5.4.64).** شماره‌خط‌ها و «فعلی»ها مربوط به زمان نوشتن‌اند؛ جای امروز: `index/app-index.md` و MAP.md §۲. importهایی که اینجا «بی‌مصرف مانده» گزارش شده‌اند در V6.5.4.58 حذف شدند.
> جزئیات MAP.md (بخش‌های قدیمی: ۳٫۶–۳٫۱۰؛ خط‌های 286–398 از MAP.md پیش از اسلیم). فهرست: [MAP.md](../MAP.md)

### ۳٫۶ جدول وابستگی «Update banner / Shortcuts / Migration» — تأییدشده ✅؛ **ردشد** (فاز ۳؛ شماره‌خط‌ها: **V6.5.4.27**) — هنوز در `app.js`

روش: grep روی `app.js` برای هر نام + اسکن دستورهای سطح ماژول (ستون ۰). بازه‌ی بلوک: ۴۳۲۷–۴۳۸۴ (۵۸ خط؛ سه بنر پشت‌سرهم).

- **علت رد (قاعده‌ی ۲):** بخش «GLOBAL KEYBOARD SHORTCUTS» یک `document.addEventListener('keydown', …)` **سطح ماژول** دارد (خط ۴۳۴۰). یک listener `keydown` سطح ماژول دیگر در «Answer handling» (خط ۳۹۷۸) هست. استخراج به `createX(ctx)` ثبت listener را از زمان ارزیابی ماژول به زمان فراخوانی می‌برد و ترتیب ثبت نسبت به listenerهای دیگر را وابسته‌ی محل فراخوانی می‌کند؛ بدون اثبات رفتاری جدا، جابه‌جایی خالص نیست.
- Update banner: `showUpdateBanner` (۱ استفاده‌ی بیرونی: INIT، خط ۴۴۷۲)، `hideUpdateBanner` (INIT، خطوط ۴۴۷۴ و ۴۴۹۳)؛ وابستگی ندارد (فقط DOM).
- Migration: `prefillTermMaps` (فقط داخلی)، `runTermMigration` (استفاده‌ی بیرونی: خطوط ۴۱۶۴ و ۴۳۹۸)؛ وابستگی: `DEV_MODE contentDeps logActivity registerTerms termMaps` + واردات `COURSES db loadLessonContent migrateTermKeysOnce reKeyToCurrentIds`.
- Shortcuts: وابستگی: `appState closeFcPills flipCurrentCard nextCard prevCard setStudyMode toggleHardForCurrentCard` (+ `$`).
- ۱۲ وابستگی سطح‌بالای `app.js` در کل بلوک؛ بازتخصیص متغیر ندارد. ریسک این بخش: **متوسط تا بالا (به‌خاطر listener)**؛ فقط با تصمیم جدا قابل انجام است.

### ۳٫۷ جدول وابستگی «Charts» — تأییدشده ✅ (فاز ۳، پیش از استخراج؛ شماره‌خط‌ها: **V6.5.4.27**)

روش: grep روی `app.js` برای هر نام (تعریف، استفاده‌ی بیرونی، بازتخصیص) + اسکن دستورهای سطح ماژول + اسکن لنگرهای `indexOf/slice` در `tests/` و `scripts/`. بازه‌ی بلوک: ۲۴۱۳–۲۵۰۲ (۹۰ خط؛ `renderCharts` و `drawCharts`).

| نام | نوع و محل تعریف | بازتخصیص | ترتیب تعریف تا فراخوانی `createCharts` |
|---|---|---|---|
| `appState` | `const` در `app.js` (خط ۱۸۱) | ندارد (فقط خاصیت‌ها؛ `chartSessionNum` در EVENTS نوشته می‌شود) | پیش از فراخوانی ✅ |
| `esc` | `const` (خط ۶۹) | ندارد | پیش از فراخوانی ✅ |
| `db` | واردات `const` از `core/db.js` | ندارد | ✅ |
| `pctFa` | واردات `const` از `core/fa-digits.js` | ندارد | ✅ |
| `getNumSessions`، `sessLbl` | `function` (۴۵۲، ۳۵۷) | ندارد | hoisted ✅ |

- خروجی به بیرون: `renderCharts` ← DISPATCHER (`case 'charts'`، خط ۳۳۴۳)؛ `drawCharts` ← postRender (خط ۳۳۱۳) و listener تغییر `#chartSessionSelect` در EVENTS (خط ۳۶۹۴).
- state مشترک: `appState.chartSessionNum` (خواندن در بلوک، نوشتن در EVENTS) روی همان شیء؛ بازتخصیص متغیر نیست. Listener در بلوک: ندارد (فقط `document.querySelector`).
- جدول تقریبی بخش ۳ `$` را هم وابستگی شمرده بود و `db` و `pctFa` را نه؛ در متن واقعی بلوک `$` استفاده نشده و `db` و `pctFa` استفاده شده‌اند ← ۶ وابستگی.
- تست ایستا: فقط `verify-ui-coverage` نام کلاس‌های `chart-container` و `v62-chart-svg` را در متن برنامه می‌جوید (از `readApp()` که ماژول را هم می‌خواند)؛ هیچ لنگر `indexOf/slice` در بازه‌ی بلوک نیست.

### ۳٫۸ جدول وابستگی «Settings + Privacy» — تأییدشده ✅ (فاز ۳، پیش از استخراج؛ شماره‌خط‌ها: **V6.5.4.28**)

روش: grep روی `app.js` برای هر نام (تعریف، استفاده‌ی بیرونی، بازتخصیص) + اسکن دستورهای سطح ماژول + اسکن لنگرهای `indexOf/slice` و نام‌ها در `tests/` و `scripts/`. بازه‌ی بلوک: ۲۴۱۸–۲۵۱۳ (۹۶ خط؛ `renderPrivacy` و `renderSettings`)؛ بنر یک‌خطی `SETTINGS` (۲۴۱۶) و بنر «حریم خصوصی» (۲۴۱۷) در `app.js` می‌مانند.

| نام | نوع و محل تعریف | بازتخصیص | ترتیب تعریف تا فراخوانی `createSettings` |
|---|---|---|---|
| `ic` | `const` در `app.js` (خط ۴۰) | ندارد | پیش از فراخوانی ✅ |
| `esc` | `const` (خط ۷۰) | ندارد | پیش از فراخوانی ✅ |
| `aiGet` | `async function` (خط ۲۹۱) | ندارد | hoisted ✅ |
| `currentAiMode` | `async function` (خط ۲۷۵۴؛ بخش «حالت AI») | ندارد | hoisted ✅ |
| `resolveMode` | واردات `const` از `core/ai-client.js` | ندارد | ✅ |

- خروجی به بیرون: `renderSettings` و `renderPrivacy` ← DISPATCHER (`case 'settings'` و `case 'privacy'`، خطوط ۳۲۵۶–۳۲۵۷)؛ هیچ استفاده‌ی دیگر.
- `currentAiMode` وابستگی به بخش AI است ولی اعلان تابع (hoisted) است و فقط در زمان اجرای رندر صدا زده می‌شود، نه هنگام ارزیابی ماژول؛ پس نیازی به ترتیب‌دهی بعد از AI نبود (خلاف احتیاط بخش ۵ برنامه). ارجاع حلقوی: ندارد (AI از این دو تابع چیزی نمی‌خواند).
- جدول تقریبی بخش ۳ `$` را هم وابستگی شمرده بود؛ در متن واقعی `$(`/`$$(` نیست (فقط الگوی `${…}`) و `resolveMode` را نه ← ۵ وابستگی.
- state مشترک و listener در بلوک: ندارد (render-only). دکمه‌ها را `bindEvents` در EVENTS می‌بندد (`#vetTokenSave`، `#settingsSave`، `#settingsToggleVis`، `#settingsClear`، `#clearAll` …) و در `app.js` می‌ماند.
- تست ایستا: هیچ تست یا اسکریپتی نام `renderSettings`/`renderPrivacy` را نمی‌آورد و هیچ لنگر `indexOf/slice` در بازه‌ی بلوک نیست.

### ۳٫۹ جدول وابستگی «Search» — تأییدشده ✅ (فاز ۳، پیش از استخراج؛ شماره‌خط‌ها: **V6.5.4.29**)

روش: تحلیل متغیر آزاد با `acorn` (ابزار بیرون از پروژه، `/tmp`) روی دو بلوک + grep برای بازتخصیص و استفاده‌ی بیرونی + اسکن دستورهای سطح ماژول + اسکن لنگرهای `indexOf/slice` و نام‌ها در `tests/` و `scripts/`. بازه‌ی بلوک‌ها: ۲۲۷۱–۲۴۱۲ (۱۴۲ خط: `renderSearch`، `populateGateRounds`، `runSearch`) و ۳۱۷۱–۳۱۸۴ (۱۴ خط: `searchDebounceTimer`، `bindSearchInputs`)؛ بنرها (`SEARCH` و `SEARCH DEBOUNCE`) در `app.js` می‌مانند. هر دو بلوک در یک `createSearch` آمدند چون `bindSearchInputs` به `runSearch` می‌رسد و `searchDebounceTimer` فقط داخل همین دو است.

| نام | نوع و محل تعریف | بازتخصیص | ترتیب تعریف تا فراخوانی `createSearch` |
|---|---|---|---|
| `$`، `$$`، `esc` | `const` (۶۹، ۷۰، ۷۱) | ندارد | پیش از فراخوانی ✅ |
| `tk`، `appState` | `const` (۲۳۲، ۱۸۳) | ندارد (فقط خاصیت‌ها) | ✅ |
| `factsView` | `const` = `createFactsView(...)` (۳۶۶) | ندارد | پیش از فراخوانی ✅ |
| `db` | واردات `const` از `core/db.js` | ندارد | ✅ |
| `getAllStates` | `async function` (۲۴۶) | ندارد | hoisted ✅ |
| `currentTerms`، `getNumSessions`، `sessLbl`، `termSessionNum`، `searchFacts` | `function` (۴۵۱، ۴۵۴، ۳۵۹، ۳۴۷، ۶۳۰) | ندارد | hoisted ✅ |
| `renderCard`، `renderEmptyState`، `bindCardActions` | `function` (۱۳۵۰، ۱۱۲، ۳۱۹۳) | ندارد | hoisted ✅ |

- ۱۶ وابستگی (جدول تقریبی بخش ۳ «۱۵» گفته بود چون `db` واردات است و شمرده نشده بود). هیچ‌کدام در زمان ارزیابی ماژول **صدا زده** نمی‌شوند؛ فقط مقدارشان در `ctx` گرفته می‌شود.
- خروجی به بیرون: `renderSearch` ← DISPATCHER (`case 'search'`، خط ۳۱۶۰)؛ `runSearch` ← همان case (`setTimeout`) و listener «پاک کردن فیلترها» در بخش «Empty/Error/Loading» (خط ۱۳۷، داخل callback ← زمان اجرا)؛ `bindSearchInputs` ← `bindEvents` (خط ۳۵۰۶). هیچ استفاده‌ی eager (سطح ماژول) از این سه نام نیست ✅.
- state مشترک: ندارد (`searchDebounceTimer` فقط داخلی). Listenerهای بلوک ۳ تا: `input` فیلد متن، `change` شش فیلتر، و `click` ردیف‌های چکیده‌ی نتیجه؛ هیچ listener سطح ماژول/سراسری ندارد.
- تست ایستا: هیچ لنگر `indexOf/slice` در بازه‌ی بلوک‌ها نیست؛ فقط `tests/lib/source.mjs` ورودی `APP_MODULES` گرفت. پوشش e2e: صفحه‌ی `#/search/<درس>` را هیچ فایل e2e مستقیم نمی‌سنجد (فقط جستجوی لیست چکیده و Palette) ← مقایسه‌ی رفتاری قدیم/جدید در مرورگر لازم بود (نتیجه در CHANGELOG V6.5.4.30).

### ۳٫۱۰ جدول وابستگی «AI Chat» — تحلیل پیش از استخراج (فاز ۳؛ شماره‌خط‌ها: **V6.5.4.29**؛ **استخراج شد در V6.5.4.31** ← نتیجه‌ی نهایی در ۳٫۱۲)

روش: `acorn` (متغیر آزاد و استفاده‌ی بیرونی، با جداکردن استفاده‌ی «eager» از داخل-تابع) + grep (بازتخصیص، `appState`، DOM) + اسکن `tests/` و `scripts/`. هیچ کدی عوض نشد.

**۱) بخش‌ها و توابع** — ۲۲ نام در دو بلوک، مجموعاً ۵۲۴ خط:

| بنر | بازه | خط | نام‌ها |
|---|---|---|---|
| AI CHAT | ۲۵۹۹–۲۶۵۷ | ۵۹ | `buildAIContext` |
| v6: حالت AI | ۲۶۵۸–۲۶۸۹ | ۳۲ | `apiBase` (`const` تابع‌پیکانی)، `currentAiMode`، `askModel`، `sendPendingReports`، `lessonsForSearch`، `testApiKey` |
| v5: confirm helper | ۲۶۹۰–۲۷۲۰ | ۳۱ | `confirmToolAction` |
| v5: executeTool | ۲۷۲۱–۲۸۸۶ | ۱۶۶ | `getDueFactsList`، `executeTool` |
| v5: sendChat | ۲۸۸۷–۳۰۷۳ | ۱۸۷ | `localAnswer`، `sendChat`، `appendBubble`، `removeBubble`، `renderChatPanel`، `renderChatSetup`، `bindChatSetupEvents`، `loadChatIntoPanel` |
| CHAT PANEL (بلوک جدا) | ۳۹۹۲–۴۰۴۰ | ۴۹ | `toggleChatPanel`، `openChatPanel`، `bindChatEvents`، `updateFab` |

**۲) `let`/state:** `let` سطح‌بالا **ندارد** ✅. state روی `appState`: `chatFullscreen` (تعریف ۱۹۹؛ نوشتن در بلوک و در `init` خط ۴۲۶۶)، و خواندن `currentSub`/`lesson`/`facts`. DOM: `#chatFab` و `#chatPanel` (در `index.html`)؛ استفاده‌ی بیرونی فقط انتخاب‌گر: EVENTS (۳۳۳۱)، شنونده‌ی کلیک «Answer handling» (۳۷۹۹)، Esc سراسری (۴۱۷۹)، `init` (۴۲۶۲–۴۲۶۶).

**۳) Listenerها:** ۱۴ مورد (۷ در `bindChatEvents`، ۴ در `bindChatSetupEvents`، ۳ در `confirmToolAction`) و **هیچ listener سطح ماژول/سراسری** ✅ (همه روی عناصر پنل).

**۴) وابستگی از بیرون — ۳۰ نام `app.js`:** `$ $$ aiAddChat aiClearChat aiGet aiGetAllChat aiSet API_URL appState closeModal computeAchievements computeLessonProgress computeStreak contentDeps countDueToday currentTerms DEV_MODE esc findSub getAllMastery getAllStates getDueTerms ic logActivity MODEL_FALLBACK openModalWithFocus shownCourses showStatus tk updateState`. هیچ‌کدام بازتخصیص ندارد ✅؛ همه پیش از خط ۲۵۹۹ تعریف شده‌اند یا اعلان تابع (hoisted)‌اند (`contentDeps` ۳۲۷، `DEV_MODE` ۳۹۱، `findSub` ۳۹۲، `shownCourses` ۳۹۳ و …). ۲۱ import (مستقیم در ماژول قابل‌import‌اند و لازم نیست در `ctx` بیایند): `AI_ERRORS AiError chatCompletion fetchMe flushOutbox formatLocalAnswer matchLocalIntent resolveMode runAgent SYSTEM_PROMPT` ← `core/ai-client.js`؛ `countDueFactsToday factCounters loadFactMaps toggleFactHard` ← `core/fact-srs.js`؛ `getContent searchContent` ← `content/search.js`؛ `loadLessonContent` ← `content/loader.js`؛ `masteryLevel` ← `core/srs.js`؛ `renderMarkdown` ← `ui/markdown.js`؛ `TOOLS` ← `core/agent-tools.js`؛ `db` ← `core/db.js`.

**۵) استفاده‌ی بیرونی از ۹ نام AI** (خطوط، به تفکیک eager یا در-زمان‌اجرا):

| نام | استفاده‌ی بیرونی | نوع |
|---|---|---|
| `currentAiMode` | ۲۴۱۹ (`createSettings({...})`)، ۲۴۸۴ (Developer)، ۳۴۱۳ (EVENTS) | **۲۴۱۹ = eager** (مقدار هنگام فراخوانی `createSettings` گرفته می‌شود)؛ بقیه زمان اجرا |
| `openChatPanel` | ۴۰۴۲ (`createCommandPalette({...})`) | **eager** |
| `testApiKey` | ۲۵۹۲ (Developer)، ۳۵۳۴ (EVENTS) | زمان اجرا |
| `buildAIContext`، `askModel` | ۳۴۱۵، ۳۴۱۶ (EVENTS) | زمان اجرا |
| `apiBase` | ۳۵۲۱ (EVENTS) | زمان اجرا |
| `updateFab` | ۳۵۲۴، ۳۵۲۷، ۳۵۳۵، ۳۵۳۸ (EVENTS)، ۴۲۴۳ (INIT) | زمان اجرا |
| `sendPendingReports` | ۳۵۲۴ (EVENTS)، ۴۲۲۹–۴۲۳۰ (INIT) | زمان اجرا |
| `toggleChatPanel` | ۴۲۴۶ (INIT) | زمان اجرا |

بقیه‌ی ۱۳ نام (`lessonsForSearch`، `confirmToolAction`، `getDueFactsList`، `executeTool`، `localAnswer`، `sendChat`، `appendBubble`، `removeBubble`، `renderChatPanel`، `renderChatSetup`، `bindChatSetupEvents`، `loadChatIntoPanel`، `bindChatEvents`) فقط داخل خود AI استفاده می‌شوند ✅.

**۶) حلقه‌ی ارجاع:** `sendChat`/`bindChatSetupEvents` ← `updateFab`/`openChatPanel` (CHAT PANEL) و CHAT PANEL ← `sendChat` و رندرهای چت. هر دو طرف در **همین مجموعه‌ی AI** هستند؛ پس اگر هر دو بلوک در یک ماژول بروند، حلقه درون یک بسته (closure) می‌ماند. تنها ارجاع به بیرونِ مجموعه که به AI برمی‌گردد `showStatus` (EVENTS؛ اعلان تابع، hoisted) است ← در `ctx` می‌آید.

**۷) تست:** هیچ تست ایستا نام‌های AI را با `indexOf/slice` نمی‌گیرد. فقط e2e: `smoke.py` موارد ۱۱–۱۷ (چت‌پنل: `#chatFab/#chatInput/#chatSend/#chatMessages/#chatVetToken`، سهمیه‌ی ۴۲۹، outbox).

**۸) ریسک و حکم:**
- **امن است همین‌طور (دو بلوک در یک `createAIChat`) جدا شود**، ولی **این‌ها اول باید حل شوند**:
  1. **ترتیب فراخوانی (مانع اصلی):** `createSettings({ aiGet, currentAiMode, ... })` (خط ۲۴۱۹) مقدار `currentAiMode` را همان لحظه می‌خواهد. امروز اعلان تابع است (hoisted) و مشکلی نیست؛ بعد از استخراج `currentAiMode` یک `const` ساخت‌گرفته از `createAIChat` می‌شود و اگر فراخوانی `createAIChat` **بعد از** ۲۴۱۹ بیفتد ← خطای TDZ هنگام بارگذاری (کل برنامه بالا نمی‌آید). پس فراخوانی `createAIChat` باید **پیش از** `createSettings` (و پیش از `createStories`) بیاید؛ همه‌ی ۳۰ وابستگی‌اش تا آن نقطه تعریف‌شده‌اند (بزرگ‌ترین خط وابستگی ۳۹۳). بدنه‌ی ماژول جابه‌جا نمی‌شود، فقط جای یک خط فراخوانی انتخاب می‌شود. (راه دوم: دادن `() => currentAiMode()` به `createSettings` که یک خط غیر-AI را عوض می‌کند و «جابه‌جایی خالص» را می‌شکند؛ توصیه نمی‌شود.)
  2. **`openChatPanel` در `createCommandPalette` (۴۰۴۲)** هم eager است؛ با فراخوانی بالاتر از ۲۴۱۹ خودکار حل می‌شود.
  3. **Developer (۲۴۶۹–۲۵۹۸)** `currentAiMode` و `testApiKey` را فقط در زمان اجرا می‌خواند؛ اگر بعداً جدا شود باید بعد از `createAIChat` ساخته شود.
  4. **دو بلوک ناپیوسته** (۲۵۹۹–۳۰۷۳ و ۳۹۹۲–۴۰۴۰)؛ همان الگوی Search (متن هر دو پشت‌سرهم در ماژول؛ بنر بلوک دوم می‌ماند).
  5. اندازه: ۵۲۴ خط، `ctx` با ۳۰ نام (تا ۲۹ اگر `db` را مستقیم import کنیم)، ۱۴ listener؛ بزرگ‌ترین استخراج تا امروز. اثبات یکی‌بودن متن و مقایسه‌ی رفتاری باید `smoke.py` ۱۱–۱۷ + سناریوی مرورگر چت (پنل، تمام‌صفحه، `use_history`، دکمه‌های سریع، ابزار تأییدی) را شامل شود.
- ریسک نهایی: **متوسط** (در جدول قبلی «متوسط تا بالا» بود؛ با تحلیل کامل، چرخه درونی و بدون `let` و بدون listener سراسری است، ولی ترتیب TDZ حیاتی است).

