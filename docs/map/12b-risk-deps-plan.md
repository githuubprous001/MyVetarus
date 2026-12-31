# docs/map/12b-risk-deps-plan — گروه پرریسک: وابستگی بخش‌ها، طرح انتقال state و ترتیب، ریسک هر گام
> **سابقه‌ی تحلیل (وضعیت: V6.5.4.64).** شماره‌خط‌ها و «فعلی»ها مربوط به زمان نوشتن‌اند؛ جای امروز: `index/app-index.md` و MAP.md §۲. importهایی که اینجا «بی‌مصرف مانده» گزارش شده‌اند در V6.5.4.58 حذف شدند.
> جزئیات MAP.md (بخش‌های قدیمی: ۱۲٫۲–۱۲٫۴؛ خط‌های 811–887 از MAP.md پیش از اسلیم). فهرست: [MAP.md](../MAP.md)

### ۱۲٫۲ وابستگی بخش‌ها به هم و به ماژول‌های استخراج‌شده

**الف) یال‌های بین گروه‌ها** (نام‌های واقعی؛ از AST؛ فقط ارجاع‌های داخل بدنه‌ی تابع‌ها):

| از ← به | نام‌ها |
|---|---|
| Session bar ← (هیچ‌کدام از شش گروه) | فقط `app`: `currentTopicInfo`، `getSessionProgress`، `getStudyState`… + import |
| Flashcard ← Session bar | `renderSessionBar`، `refreshSessionBar` |
| Flashcard ← نمای کامل | `openTermFull` |
| Flashcard ← Render dispatcher | `render` |
| نمای کامل ← Flashcard | `closeFcPills` |
| نمای کامل ← ماژول‌ها | `renderCard` (`createCard`)، `factsView` (`createFactsView`)، `createFocusTrap` (import) |
| Quiz ← Quiz logic | `quizElapsed` |
| Quiz logic ← Render dispatcher | `render` |
| Events ← Flashcard | `startReviewQueue`، `termHeadInner`، `setStudyMode`، `bindFlashcardEvents` |
| Events ← نمای کامل / Session bar / Quiz / Quiz logic | `openTermFull` / `refreshSessionBar`، `bindSessionBarEvents` / `updateQuizSessionStatus` / `clearSession`، `cancelCurrentQuiz`، `startQuiz`، `endCurrentQuiz`، `exitCurrentQuiz` |
| Events ← Render dispatcher | `render` |
| Render dispatcher ← Events | `bindEvents`، `openLesson` |
| Render dispatcher ← Flashcard | `openPendingTerm`، `renderStudy` |
| Render dispatcher ← نمای کامل | `closeTermFull` + `isTermFullFor` (✅ از V6.5.4.42؛ پیش‌تر خواندن مستقیم دو `let` `termFullBusy`/`termFullEl`) |
| Render dispatcher ← Quiz / Quiz logic | `renderQuiz` / `paintAnswerUi`، `finalizeSession`، `clearSession` |

**چرخه‌ها (در یک فایل با hoisting بی‌اثرند؛ در ماژول‌ها باید با `ctx` تنبل شکسته شوند):** نمای کامل ↔ Flashcard (`closeFcPills` / `openTermFull`)؛ Flashcard ↔ Render dispatcher (`render` / `renderStudy`، `openPendingTerm`)؛ Events ↔ Render dispatcher (`render` / `bindEvents`، `openLesson`)؛ Quiz logic ↔ Render dispatcher (`render` / `paintAnswerUi`، `finalizeSession`، `clearSession`).

**ب) مصرف از ماژول‌های استخراج‌شده (خروجی `createX`) و `import`ها:** Render dispatcher از ۲۰ نام خروجیِ ۱۳ ماژول می‌خواند (`homeUi`، `renderHome`، `renderTopbar`/`renderBottomNav`/`renderDrawer`، `renderCharts`/`drawCharts`، `bindDeveloperEvents`/`renderDeveloper`، `statsUi`، `renderAllCourses`، `factsView`، `courseWindow`، `renderStories`، `renderHardOrProblem`، `runSearch`/`renderSearch`، `renderSettings`/`renderPrivacy`، `renderProgress`)؛ Events از `createAIChat` (`currentAiMode`، `buildAIContext`، `askModel`، `apiBase`، `updateFab`، `sendPendingReports`، `testApiKey`)، `createFactsView`، `createHelp`، `createSearch`، `createCharts`، `createExportImport`؛ Flashcard و نمای کامل از `factsView`؛ نمای کامل از `renderCard`.

**پ) خروجی‌ها به ماژول‌های استخراج‌شده (`ctx` آن‌ها از این گروه‌ها):**

| `createX` (خط) | نام | گروه | نوع | خطر هنگام استخراج |
|---|---|---|---|---|
| `createFactsView` (۳۷۶) | `render`، `openTermCard`←`openTermFull`، `closeTermCard`←`closeTermFull`، `showTermInList` | Dispatcher / نمای کامل / Flashcard | **تابع تنبل `λ`** | ایمن |
| `createHomePage` (۸۶۱) | `backupBannerHtml` | Events | **eager (مقدار مستقیم)** | TDZ اگر `const` بعد از ۸۶۱ بیاید |
| `createCard` (۹۵۷) | `fcToolsHtml` | Flashcard | **eager** | TDZ (فراخوانی Flashcard بعد از ۹۵۷ می‌آید) |
| `createSearch` (۱۸۰۹) | `bindCardActions` | Events | **eager** | TDZ (Events بعد از ۲۰۰۵ است) |
| `createAIChat` (۱۸۱۶) | `showStatus` | Events | **eager** | TDZ |
| `createExportImport` (۲۶۸۴) | `render` | Dispatcher | eager | ایمن فقط اگر فراخوانی Dispatcher ≤ ۱۸۳۱ بماند |
| `createCommandPalette` (۲۶۹۰) | `render`، `cancelCurrentQuiz`، `openLesson` | Dispatcher / Quiz logic / Events | eager | ایمن فقط اگر هر سه پیش از ۲۶۹۰ ساخته شوند |

«eager» یعنی مقدار هنگام ساخت از متغیر خوانده می‌شود؛ بعد از استخراج، `const { … } = createX(…)` تا اجرای خودش در TDZ است. این همان خطری است که برای Palette/Export-Import با ترتیب حل شد؛ برای این گروه **چهار مورد دیگر عقب‌تر از جای طبیعی‌شان‌اند** (`backupBannerHtml`، `fcToolsHtml`، `bindCardActions`، `showStatus`) و فقط با «تبدیل به `λ`» یا جابه‌جایی فراخوانی‌ها حل می‌شوند.

**✅ وضعیت (V6.5.4.40):** هر هشت ورودی eager جدول بالا (`backupBannerHtml`، `fcToolsHtml`، `bindCardActions`، `showStatus`، `render` ×۲، `cancelCurrentQuiz`، `openLesson`) در `app.js` به `name: (...a) => name(...a)` تبدیل شد (خط‌های ۸۶۱، ۹۵۷، ۱۸۰۹، ۱۸۱۶، ۲۶۸۴، ۲۶۹۰؛ فقط افزودن، بدون حذف و بدون تغییر شماره‌خط). هر هشت تابع در `app.js` `function` اعلان‌شده‌اند؛ پس این تبدیل در یک فایل رفتار را عوض نمی‌کند و فقط ترتیب `createX` را برای این نام‌ها بی‌اهمیت می‌کند.

### ۱۲٫۳ طرح پیشنهادی انتقال state و ترتیب استخراج

**اصل ۱ — `let`ها به `appState` نروند.** ۱۳ `let`ِ گروه‌ها خصوصی‌اند و فقط دو خواندنِ بیرونی دارند. انتقال به `appState` یعنی بازنویسی متن ۵۲ محل (نمای کامل ۲۸، Dispatcher ۱۷، Quiz logic ۷)، شکستن تست‌های متنی (`v64.mjs:1746`، `1747`، `336`) و گذاشتن عنصر DOM و timer در شیئی که قرار است داده‌ی برنامه باشد؛ در مقابل، با ماژول خصوصی فقط **یک** خط (`postRender`، ۱۸۹۴) عوض می‌شود. **پیشنهاد:** `let`ها همراه گروهشان به ماژول بروند (خصوصی)، و برای خواندن `postRender` یک تابع بیرون داده شود (مثلاً `isTermFullFor(pend)` که `termFullBusy === pend || termFullEl?.dataset.tid === pend` را برمی‌گرداند).

**اصل ۲ — کلیدهای `appState` دست نمی‌خورند** (مشترک با ارجاع، بدون کپی). مقداردهی پیش‌فرض ۷ کلید پویا اضافه نشود (رفتار `undefined` حفظ شود).

**اصل ۳ — گام «صفر» (کد، نسخه‌ی جدا، بدون جابه‌جایی):** هفت `ctx` eager جدول ۱۲٫۲-پ به `λ` تبدیل شوند (`backupBannerHtml: (...a) => backupBannerHtml(...a)` و مثل آن). رفتار یکسان است؛ ترتیب `createX` برای این نام‌ها بی‌اهمیت می‌شود. تست متنی به این خطوط ارجاع نمی‌دهد (grep ← ۰) ← **تست عوض نمی‌شود**.

**ترتیب پیشنهادی گام‌ها (هر گام یک نسخه و یک ZIP، با همان الزام‌های بالا):**

| گام | بخش | state | `ctx` / خروجی | تست‌هایی که باید عوض شوند (فایل:خط، V6.5.4.39) |
|---|---|---|---|---|
| ۰ | تبدیل ctxهای eager به `λ` ✅ **انجام‌شده در V6.5.4.40** | — | ۷ نام یکتا در ۶ فراخوانی = ۸ ورودی (`render` در دو فراخوانی: Export/Import و Palette) | هیچ (فقط پنج خط نسخه) |
| ۱ | **Session bar** ✅ **انجام‌شده در V6.5.4.41** | بدون `let`؛ کلیدهای `appState` فقط با ارجاع؛ یک کلید پویا (`lastNumericSession`) | خروجی: `renderSessionBar`، `refreshSessionBar`، `bindSessionBarEvents`؛ مصرف‌کننده: Flashcard، Events | `v64.mjs:965` — برش از `function bindSessionBarEvents()` تا بنر `// ============ CARD ============` (پایان در `app.js` می‌ماند، آغاز می‌رود ← برش خالی) → خوانشگر ماژول؛ `v64.mjs:308` بدون تغییر |
| ۲ | **نمای کامل اصطلاح** ✅ **انجام‌شده در V6.5.4.42** | شش `let` + `TERM_FULL_SPEAK_GAP_MS` خصوصی؛ یک خروجی تازه برای `postRender` | خروجی: `openTermFull`، `closeTermFull`، `isTermFullFor`؛ `ctx`: `appState`، `esc`، `ic`، `forceSpeak`، `getState`، `updateState`، `renderCard`، `factsView`، `closeFcPills` (**λ**)، import `createFocusTrap` | `v64.mjs:1143` (برش `openTermFull`←`renderStudyEndScreen` از دو گروه)، `v64.mjs:1746` (متن `termFullBusy === pend` در `postRender` عوض می‌شود)، `v64.mjs:540` (اگر کامنت لنگر `// کارت کامل اصطلاح` همراه بلوک برود، پایان برش پیدا نمی‌شود: `indexOf` ← −۱ و برش «تا انتهای متن» می‌شود، یعنی بی‌صدا ضعیف می‌شود)؛ بدون تغییر: `1147`، `1747` (انجام‌شده: بخش «وضعیت گام ۲» پایین) |
| ۳ ✅ | **Quiz logic** (V6.5.4.43) | `timerHandle`، `answerInFlight` خصوصی؛ دو listener `document` (۲۵۱۱، ۲۵۴۰) با ثبت در لحظه‌ی `createQuizLogic` | خروجی (۸ نام مصرف‌شده بیرون): `clearSession`، `cancelCurrentQuiz`، `startQuiz`، `endCurrentQuiz`، `exitCurrentQuiz`، `paintAnswerUi`، `finalizeSession`، `quizElapsed`؛ `createCommandPalette` (۲۶۹۰) `cancelCurrentQuiz` را eager می‌گیرد (با گام ۰ ایمن) | هیچ (`1600`، `1601`، `1603`، `1608` درون یک ماژول‌اند) |
| ۴ ✅ | **Quiz (صفحه‌ی شروع)** (V6.5.4.44) | بدون `let`؛ سه `onDropdownChange` سطح‌ماژول (ثبت در لحظه‌ی ساخت) | خروجی: `renderQuiz`، `updateQuizSessionStatus`، …؛ `quizElapsed` از Quiz logic | هیچ (`1590`، `1624`، `1648`، `1650`، `1652` همگی درون ماژول) — ⚠️ `1590` برش ۶۰۰۰ نویسه‌ای از `renderQuizQuestion` دارد؛ اگر تابع نزدیک انتهای ماژول باشد به متن ماژول بعدی می‌رسد (بی‌اثر روی گزاره‌های موجود) |
| ۵ ✅ | **Flashcard** | بدون `let` خصوصی؛ listener `document` در ۱۰۴۰؛ بلوک **ناپیوسته** (دو تکه دور بلوک نمای کامل) | خروجی (۹ نام که بیرون مصرف می‌شوند): `fcToolsHtml`، `showTermInList`، `openPendingTerm`، `renderStudy`، `startReviewQueue`، `termHeadInner`، `setStudyMode`، `bindFlashcardEvents`، `closeFcPills`؛ ≈۳۴ نام وارداتی از `app.js`، ماژول‌ها و import؛ `render` را از `ctx` می‌گیرد | `v64.mjs:522` (پایان برش `// ============ v5: flip toggle` در `app.js` می‌ماند)، `v64.mjs:1143` (اگر در گام ۲ نشده)؛ درون‌ماژولی و بدون تغییر: `355`، `363`، `368`، `370`، `374`، `391`، `438`، `527`، `545`، `1152`، `1364`، `1366` |
| ۶ ✅ | **Events** | بدون `let`؛ ۵۵ listener هنگام اجرا؛ ارتباط با ۱۴ خروجی ماژول و هر پنج گروه دیگر | ۴ نام eager به ماژول‌های بالاتر (گام ۰) | هیچ (`1116` درون یک ماژول، اگر Events یک ماژول بماند) |
| ۷ ✅ | **Render dispatcher + Route handler** (V6.5.4.47) | پنج `let` خصوصی | چرخه با Events/Flashcard/Quiz logic؛ ۲۰+ خروجی ماژول | `v64.mjs:336` فقط regex سراسری (بدون تغییر) |

**هر گام بعد از اجرا:** ۵ خط نسخه در `v64.mjs` (۴۸۵–۴۸۹)، `APP_MODULES` در `tests/lib/source.mjs`، و اجرای e2e مرتبط: Session bar/نمای کامل/Flashcard ← `smoke.py`، `v64.py`، `v65414/15/16/18/19/21.py`، `v6547.py`؛ Quiz ← `v6546.py`، `v65410.py`، `v65411.py`، `v654522.py`؛ Events و Dispatcher ← **همه‌ی `make e2e-all`**.

**✅ وضعیت گام ۱ (V6.5.4.41) و جدول وابستگی `features/session-bar.js`:** بلوک ۸۴ خط (۴٬۴۷۴ بایت؛ `app.js` ۸۷۱–۹۵۴ در V6.5.4.40) **عیناً** به `createSessionBar(ctx)` رفت؛ بنر `SESSION BAR` در `app.js` ماند و خط `createSessionBar(...)` جای بدنه نشست (خط ۸۷۲). بدون `let`، بدون listener هنگام بارگذاری. ctx **eager** است و ایمن: هر هفت نام پیش از خط ۸۷۲ تعریف شده‌اند (acorn روی هر ۲۴ `createX` ← ۰ خطر TDZ؛ کنترل منفی با جابه‌جایی فراخوانی ✗). مصرف‌کننده‌ها (Flashcard و Events؛ خط‌های ۱۲۲۶، ۱۲۳۴، ۱۳۱۲، ۱۳۸۲، ۲۱۲۹، ۲۱۶۶ در V6.5.4.40) فقط داخل تابع و هنگام اجرا صدا می‌زنند.

| وابستگی | از کجا | نوع |
|---|---|---|
| `db`، `sessKey`، `gateBests`، `gateColor`، `pctFa`، `ringSvg`، `termRingQuarters`، `navigate` | `core/db`، `core/study-store`، `core/progress`، `core/liquid`، `core/fa-digits`، `ui/shared`، `router` | `import` مستقیم |
| `$$`، `appState`، `currentTopicInfo`، `esc`، `getSessionProgress`، `getStudyState`، `ic` | `app.js` (`const` در ۸۰–۸۱، ۴۰، ۱۹۳، ۳۴۳ و `function` hoisted) | `ctx` (eager) |
| خروجی: `renderSessionBar`، `refreshSessionBar`، `bindSessionBarEvents` | — | مصرف: Flashcard، Events |

تست‌ها: فقط `v64.mjs:965` عوض شد (برش از `function bindSessionBarEvents()` تا خط خروجی ماژول، از `readSessionBar()`)؛ `v64.mjs:308` و `:969` بدون تغییر (از `readApp()` می‌خوانند).

**✅ وضعیت گام ۲ (V6.5.4.42) و جدول وابستگی `features/term-full.js`:** بلوک ۵۳ خط (۴٬۶۰۵ بایت؛ `app.js` ۱۰۴۹–۱۱۰۱ در V6.5.4.41) **عیناً** به `createTermFull(ctx)` رفت (بازسازی معکوس `app.js` = V6.5.4.41 بایت‌به‌بایت). بنر «کارت کامل اصطلاح» در `app.js` ماند و خط `createTermFull(...)` جای بدنه نشست (خط ۱۰۵۰). **جابه‌جایی خالص نیست:** `isTermFullFor(pend)` (تازه، همان عبارت قبلی `termFullBusy === pend || termFullEl?.dataset.tid === pend`) و یک خط در `postRender`. شش `let` و `TERM_FULL_SPEAK_GAP_MS` خصوصی ماژول‌اند؛ listener `keydown` فقط هنگام باز بودن پنجره ثبت می‌شود. ctx **eager** به‌جز `closeFcPills` (λ؛ چرخه با Flashcard): هر هشت نام پیش از خط ۱۰۵۰ تعریف شده‌اند (acorn روی هر ۲۵ `createX` ← ۰ خطر TDZ؛ کنترل منفی ✗). مصرف‌کننده‌ها (`createFactsView` با λ در ۳۸۵–۳۸۶، `showTermInList` ۱۰۶۳، `openPendingTerm` ۱۰۷۰، `postRender` ۱۷۶۱، Events ۱۹۹۳) فقط داخل تابع و هنگام اجرا صدا می‌زنند.

| وابستگی | از کجا | نوع |
|---|---|---|
| `createFocusTrap` | `ui/a11y.js` | `import` مستقیم |
| `appState`، `esc`، `ic`، `forceSpeak`، `getState`، `updateState`، `renderCard`، `factsView` | `app.js` (`const` در ۱۹۵، ۸۳، ۴۰، ۸۷۶، ۳۷۸ و `function` hoisted در ۱۸۳، ۲۴۷، ۲۵۳) | `ctx` (eager) |
| `closeFcPills` | `app.js` (`function` ۹۴۴) | `ctx` (**λ** تنبل) |
| خروجی: `openTermFull`، `closeTermFull`، `isTermFullFor` | — | مصرف: factsView (λ)، Flashcard، Events، Render dispatcher |

تست‌ها (فقط همان سه تأییدشده + ابزار): `v64.mjs:1143` (برش از `async function openTermFull` تا خط خروجی ماژول، از `readTermFull()`، به‌علاوه‌ی برش `showTermInList`←`renderStudyEndScreen` در `app.js` تا پوشش قبلی کم نشود)، `:1746` (حالا `isTermFullFor(pend)` در `postRender` و متن دقیق `isTermFullFor` در ماژول)، `:540` (بنر در `app.js` ماند ← برش همان است؛ فقط assertion تازه که لنگر هست و بعد از `renderListView` است، تا نبودنش برش را بی‌صدا «تا انتها» نکند)؛ `:1147` و `:1747` بدون تغییر. `tests/lib/source.mjs`: ورودی `term-full` و `readTermFull`.


**✅ وضعیت گام ۳ (V6.5.4.43) و جدول وابستگی `features/quiz-logic.js`:** سه بلوک (`clearSession` ۹ خط؛ QUIZ LOGIC ۱۷۶ خط؛ Answer handling ۱۷۱ خط؛ جمعاً ۳۵۸ خط با دو خط خالی میانی) **عیناً** به `createQuizLogic(ctx)` رفت؛ بازسازی معکوس `app.js` = V6.5.4.42 بایت‌به‌بایت (SHA-256 یکسان). `app.js` ۲۸۳۸ ← ۲۴۸۴ خط؛ ماژول ۳۸۵ خط. بنر QUIZ LOGIC و SESSION HELPERS در `app.js` ماند (با یک کامنت)؛ بنر «Answer handling» حذف شد؛ خط `createQuizLogic(...)` در ۲۱۹۴ **جای بلوک قبلی** (پیش از EXPORT / IMPORT) نشست تا ترتیب ثبت دو listener `document` (`click`، `keydown`) نسبت به بقیه‌ی listenerها عوض نشود. **جابه‌جایی خالص است؛ هیچ کد تازه‌ای نیست.** `timerHandle`، `answerInFlight`، `QUIZ_TICK_SVG`، `QUIZ_CROSS_SVG` خصوصی ماژول‌اند. مصرف‌کننده‌های هشت خروجی (Events، Render dispatcher، صفحه‌ی آزمون، `createCommandPalette` با λ) فقط داخل تابع صدا می‌زنند (acorn ← ۰ خطر TDZ؛ کنترل منفی ✗).

| وابستگی | از کجا | نوع |
|---|---|---|
| `db`، `navigate`، `evaluateAnswer`، `acceptedFor`، `gradeFromAnswer`، `applyReview`، `pctFa` | `core/db.js`، `core/router.js`، `core/answer-eval.js`، `core/srs.js`، `core/fa-digits.js` | `import` مستقیم |
| `$`، `$$`، `appState`، `fmtTime`، `getAllViewedTerms`، `getMastery`، `getSessionProgress`، `getState`، `localDateStr`، `logActivity`، `PASS_THRESHOLD`، `putMastery`، `shuffle`، `termsOfSession`، `toast`، `updateSessionProgress`، `updateState` | `app.js` (`const` یا `function` hoisted، همگی پیش از خط ۲۱۹۴) | `ctx` (eager) |
| `render` | `app.js` (`function` hoisted) | `ctx` (**λ** تنبل؛ چرخه با Render dispatcher) |
| خروجی: `clearSession`، `cancelCurrentQuiz`، `startQuiz`، `endCurrentQuiz`، `exitCurrentQuiz`، `paintAnswerUi`، `finalizeSession`، `quizElapsed` | — | مصرف: Events، Render dispatcher، صفحه‌ی آزمون، Command Palette (λ) |

تست‌ها: هیچ تست متنی عوض نشد (همه از `readApp()` می‌خوانند)؛ فقط ورودی `quiz-logic` در `tests/lib/source.mjs` و پنج خط نسخه در `v64.mjs`.

**✅ وضعیت گام ۴ (V6.5.4.44) و جدول وابستگی `features/quiz.js`:** دو بلوک (`renderQuiz` ۶ خط؛ «صفحه‌ی شروع آزمون» ۳۸۹ خط؛ جمعاً ۳۹۶ خط با یک خط خالی میانی؛ ۲۲٬۴۲۸ بایت) **عیناً** به `createQuiz(ctx)` رفت؛ بازسازی معکوس `app.js` = V6.5.4.43 بایت‌به‌بایت (SHA-256 یکسان). `app.js` ۲۴۸۴ ← ۲۰۹۲ خط؛ ماژول ۴۲۰ خط. هر دو بنر در `app.js` ماند (QUIZ با یک کامنت)؛ خط `createQuiz(...)` **جای بدنه‌ی بلوک دوم** نشست (خط ۱۲۷۶) تا ثبت سه `onDropdownChange` نسبت به بقیه‌ی کدهای سطح‌ماژول همان ترتیب را داشته باشد. بلوک بدون `let` است و شامل `renderQuizQuestion` و `renderSummary` هم هست؛ بیرون فقط `renderQuiz` (Render dispatcher) و `updateQuizSessionStatus` (`postRender`) مصرف می‌شوند. `quizElapsed` خروجی `createQuizLogic` است که پایین‌تر ساخته می‌شود ← به‌صورت λ (`(...a) => quizElapsed(...a)`) داده شد.

| وابستگی | از کجا | نوع |
|---|---|---|
| `db`، `pctFa`، `dropdownHtml`، `onDropdownChange` | `core/db.js`، `core/fa-digits.js`، `ui/shared.js` | `import` مستقیم |
| `$`، `appState`، `currentTerms`، `esc`، `fmtTime`، `getNumSessions`، `getSessionProgress`، `ic`، `loadLesson`، `renderEmptyState`، `sessLbl`، `shuffle`، `termsOfSession` | `app.js` (`const` ۴۰–۸۵، ۱۹۶ و `function` hoisted؛ همگی پیش از خط ۱۲۷۶) | `ctx` (eager) |
| `quizElapsed` | `createQuizLogic` (خط ۱۸۰۲) | `ctx` (**λ** تنبل) |
| خروجی: `renderQuiz`، `updateQuizSessionStatus` | — | مصرف: Render dispatcher، `postRender` |

تست‌ها: هیچ تست متنی عوض نشد؛ فقط ورودی `quiz` و خوانشگر `readQuiz` در `tests/lib/source.mjs` و پنج خط نسخه در `v64.mjs`. لنگر برشی `v64.mjs:1591` (۶۰۰۰ نویسه از `renderQuizQuestion`) قرمز نشد. importهای `dropdownHtml` و `onDropdownChange` در `app.js` بی‌مصرف ماندند (مثل گام‌های قبل). حالت «سفارشی» برای جلسه‌ی تکی همواره غیرفعال است و شاخه‌ی `'all-viewed'`/`getNumSessions` از این صفحه قابل‌رسیدن نیست (از روی کد).

### ۱۲٫۴ ریسک هر گام و پیشنهاد برو / نرو

> **وضعیت:** گام‌های ۰ تا ۷ همه انجام شدند؛ ستون «پیشنهاد» و «جمع‌بندی» فقط سابقه‌ی تصمیم‌اند.

| گام | ریسک | علت | پیشنهاد |
|---|---|---|---|
| ۰ تبدیل ctx به `λ` ✅ | **خیلی کم** | هفت نام، رفتار یکسان، بدون تست متنی | **برو** |
| ۱ Session bar ✅ | **کم** | بدون state خصوصی، ۸۶ خط، مصرف‌کننده‌ها تنبل | **برو** ← انجام‌شده در V6.5.4.41 |
| ۲ نمای کامل اصطلاح ✅ | **متوسط** | ۶ `let` + یک خواندن از `postRender` (۱ خط کد عوض می‌شود، پس **جابه‌جایی خالص نیست**)؛ چرخه با Flashcard (یک `λ`)؛ سه تست متنی | **برو، شرطی:** تأیید تغییر یک‌خطی `postRender` و سه تست (`1143`، `1746`، `540`) ← انجام‌شده در V6.5.4.42 |
| ۳ Quiz logic ✅ | **متوسط** | دو `let`ِ خصوصی (بی‌خطر)، دو listener سراسری که ترتیب ثبتشان باید حفظ شود، `quizPausedAt`/`answerUi` پویا؛ ساعت آزمون با e2e ناپایدار می‌شود | **برو** (بعد از گام ۰؛ e2e quiz الزامی) |
| ۴ Quiz (شروع) ✅ | **کم تا متوسط** | بزرگ (۳۹۹ خط، ۲۲٫۶ KB) ولی بدون `let`؛ سه `onDropdownChange` سطح‌ماژول | **برو** (بعد از ۳) |
| ۵ Flashcard ✅ (V6.5.4.45) | **بالا** | ۳۹۰ خط ناپیوسته، ≈۳۴ نام وارداتی، چرخه با Dispatcher و نمای کامل، کلیدهای چندنویسنده‌ی مشترک با Events و Dispatcher (`cardFlipped`، `currentCardIndex`، `studyMode`، `sessionNum`، `view`، …)، listener capture، ۱۴ تست متنی (فقط یکی عوض می‌شود ولی همه به ترتیب توابع حساس‌اند) | **نرو** تا گام‌های ۰–۴ تمام و تأیید شوند؛ سپس برو با مقایسه‌ی مرورگری فلش‌کارت (جلو/عقب، ارزیابی، ۴ حالت پایان) |
| ۶ Events ✅ | **خیلی بالا** | `bindEvents` ۳۲۷ خط، ۵۵ listener، وابسته به تقریباً همه‌ی ماژول‌ها (۱۴ خروجی ماژول + هر پنج گروه دیگر)؛ ۴ ctx eager به آن | **نرو** تا گام ۰ و پیش از آن، **پیشنهاد:** بخش‌بندی دو مرحله‌ای (کمکی‌های `backupBannerHtml`، `showStatus`، `speakTextFor`، `bindCardActions`، `openLesson` سپس `bindEvents`) و تأیید جدا |
| ۷ Render dispatcher ✅ | **خیلی بالا** | هسته‌ی برنامه؛ چهار چرخه؛ ۲۰+ خروجی ماژول؛ ۵ `let`؛ `handleRouteChange` از `init`؛ هر خطا یعنی صفحه‌ی سفید | **نرو** تا Events و Flashcard استخراج شوند و ثبت‌کننده‌ی دیرهنگام (مثلاً `late: () => ({ … })` در `ctx`) طراحی و جدا تأیید شود |

**جمع‌بندی:** گام‌های ۰–۴ (Session bar، نمای کامل اصطلاح، Quiz logic، Quiz) **قابل استخراج‌اند**؛ Flashcard فقط بعد از آن‌ها؛ Events و Render dispatcher **نه** تا زمانی که چرخه‌ها با `λ`/ثبت‌کننده‌ی دیرهنگام شکسته شوند. **هیچ‌کدام نیازی به انتقال `let`ها به `appState` ندارند** (اصل ۱).

**وضعیت گام ۵ (V6.5.4.45) ✅ انجام و تأییدشده:** `features/flashcard.js` (`createFlashcard`، ۴۱۳ خط)، فراخوانی در `app.js:887` بعد از `createTermFull`. ۱۳ خروجی، ۵ import، ۲۸ نام eager + `render` λ. ترتیب ثبت listener (۳۶ ثبت) و رفتار مرورگر (دسکتاپ+موبایل) با قدیم یکسان؛ تنها تست متنیِ عوض‌شده `v64.mjs:540–541`. حدِّ شناخته‌شده: جهش «حذف keepScroll» بی‌اثر است (دیسپچر پیش‌فرض اسکرول را نگه می‌دارد).

**✅ وضعیت گام ۶ (V6.5.4.46) و وابستگی `features/events.js`:** دو بلوک (۲۰ + ۳۲۵ خط) عیناً به `createEvents(ctx)` رفت (بازسازی معکوس SHA-256 برابر). import: `navigate pctFa fetchMe AiError requestPersist backupReminder db aidb`؛ ۴۷ نام `ctx` (همه eager جز `render` = λ)؛ خروجی: `bindEvents openLesson bindCardActions backupBannerHtml showStatus` (همه‌ی مصرف‌کننده‌های قدیمی λ). `speakTextFor` و `fillDataHealth` خصوصی‌اند. هنگام ساخت listener ندارد؛ هیچ تست متنی عوض نشد. فراخوانی بعد از `createHelp`.

**✅ وضعیت گام ۷ (V6.5.4.47) و وابستگی `features/renderer.js`:** دو بلوک (۹۴ + ۹۳ خط) عیناً به `createRenderer(ctx)` رفت (بازسازی معکوس SHA-256 برابر).

| وابستگی | از کجا | چگونه |
|---|---|---|
| `parseHash`، `skeletonFor` | `core/router.js`، `ui/shared.js` | `import` |
| ۴۱ نام (فهرست: خط `createRenderer` در `app.js`) | `app.js` و خروجی ماژول‌های قبلی | `ctx` eager ← فراخوانی باید آخرین `createX` باشد |
| خروجی: `render`، `handleRouteChange` | — | `createX`های قبلی `render` را λ می‌گیرند؛ `handleRouteChange` از `init` |
