# docs/map/12a-risk-state — گروه پرریسک: مقدمه، تعریف گروه‌ها، فهرست کامل state مشترک
> **سابقه‌ی تحلیل (وضعیت: V6.5.4.64).** شماره‌خط‌ها و «فعلی»ها مربوط به زمان نوشتن‌اند؛ جای امروز: `index/app-index.md` و MAP.md §۲. importهایی که اینجا «بی‌مصرف مانده» گزارش شده‌اند در V6.5.4.58 حذف شدند.
> جزئیات MAP.md (بخش‌های قدیمی: ۱۲ (مقدمه)، ۱۲٫۰، ۱۲٫۱؛ خط‌های 689–810 از MAP.md پیش از اسلیم). فهرست: [MAP.md](../MAP.md)

## ۱۲) تحلیل state مشترک و طرح استخراج گروه پرریسک ✅ (فقط مستندات؛ مبنا: **V6.5.4.39**)

> **این تحلیل پیش از استخراج است؛ هر هفت گروه بعداً استخراج شدند (V6.5.4.41 تا 47).** شماره‌خط‌ها برای `V6.5.4.39` هستند.
> **روش:** `acorn` (اسکریپت‌های بیرون از پروژه؛ در ZIP نیستند): همه‌ی `let`های سطح‌بالا و همه‌ی دسترسی‌های `appState.<کلید>` (خواندن/نوشتن، هم‌نام‌سازی، destructuring، spread، `Object.assign`) در `app.js` و همه‌ی `features/*.js` و `facts-view.js`؛ نسبت‌دادن هر دسترسی به «گروه» از روی نام تابع دربرگیرنده؛ ماتریس وابستگی بین گروه‌ها؛ `grep` روی `tests/` و `scripts/`.
> **حدود اعتبار ⚠️ (تأییدنشده):** دسترسی پویا (`appState[x]`) و `onclick` درون‌خطی/رشته‌های HTML دیده نمی‌شود (در `app.js` و ماژول‌ها دسترسی با کلید محاسبه‌شده پیدا نشد؛ هیچ `const s = appState`، destructuring، spread یا `Object.assign(appState, …)` هم نیست). «خوانده/نوشته‌ی کلید» یعنی ارجاع ایستا؛ اجرای پویا بررسی نشده.

### ۱۲٫۰ تعریف گروه‌ها (V6.5.4.39)

| گروه | بخش‌های `app.js` | بازه‌ها | اندازه | توابع |
|---|---|---|---|---|
| **Events** ✅ استخراج‌شده (V6.5.4.46 ← `features/events.js`) | EVENTS + CARD ACTIONS | ۲۰۰۵–۲۳۳۱، ۱۹۳۰–۱۹۵۱ | 349 خط، 17,695 بایت | `bindEvents`، `fillDataHealth`، `backupBannerHtml`، `showStatus`، `openLesson`، `speakTextFor`، `bindCardActions` |
| **Render dispatcher** ✅ استخراج‌شده (V6.5.4.47 ← `features/renderer.js`) | RENDER DISPATCHER + ROUTE HANDLER | ۱۸۳۱–۱۹۲۶، ۲۶۹۸–۲۷۹۲ | 191 خط، 10,447 بایت | `pageKeyOf`، `captureScroll`، `restoreScroll`، `render`، `postRender`، `renderContentByView`، `handleRouteChange` (+ `KNOWN_VIEWS`) |
| **Flashcard** ✅ استخراج‌شده (V6.5.4.45 ← `features/flashcard.js`) | FLASHCARD + v5: Flashcard actions + v5: flip toggle (بدون بلوک نمای کامل) | ۹۵۹–۱۱۲۹، ۱۱۸۴–۱۴۰۲ | 390 خط، 22,300 بایت | ۲۵ تابع (`renderFlashcardView`، `renderListView`، `renderStudy`، `nextCard`، `startReviewQueue`، `fcToolsHtml`، `closeFcPills`، `showTermInList`، …) |
| **Quiz** ✅ استخراج‌شده (V6.5.4.44 ← `features/quiz.js`) | QUIZ + صفحه‌ی شروع آزمون | ۱۴۰۳–۱۸۰۱ | 399 خط، 22,627 بایت | `renderQuiz`، `renderStartDialog`، `quizPick*`، `renderQuizQuestion`، `renderSummary`، … (۲۳ نام) |
| **Quiz logic** ✅ استخراج‌شده (V6.5.4.43 ← `features/quiz-logic.js`) | SESSION HELPERS + QUIZ LOGIC + Answer handling | ۱۹۹۴–۲۰۰۴، ۲۳۳۲–۲۶۸۲ | 362 خط، 16,364 بایت | `clearSession`، `startQuiz`، `finalizeSession`، `handleAnswer`، `recordAnswer`، `quizElapsed`، `advanceQuiz`، … |
| **Session bar** ✅ استخراج‌شده (V6.5.4.41 ← `features/session-bar.js`) | SESSION BAR | ۸۷۰–۹۵۵ (V6.5.4.39) | 86 خط، 4,517 بایت | `renderSessionBar`، `refreshSessionBar`، `bindSessionBarEvents` |
| **نمای کامل اصطلاح** ✅ استخراج‌شده (V6.5.4.42 ← `features/term-full.js`) | بلوک زیر «کارت کامل اصطلاح» داخل v5: Flashcard actions | ۱۱۳۰–۱۱۸۳ (V6.5.4.39) | 54 خط، 4,672 بایت | `stopTermFullSpeech`، `closeTermFull`، `onTermFullKey`، `speakTermFull`، `paintTermFull`، `openTermFull` (+ ۶ `let` و ثابت `TERM_FULL_SPEAK_GAP_MS`) |

### ۱۲٫۱ فهرست کامل state مشترک

**الف) همه‌ی `let`های سطح‌بالای `app.js` (۲۰ مورد).** ستون «مالک» از نام تابع‌های نویسنده/خواننده به‌دست آمد.

| `let` | خط (V6.5.4.39) | مقدار اولیه | خواننده‌ها | نویسنده‌ها | مالک | eager در `ctx`؟ |
|---|---|---|---|---|---|---|
| `ttsVoice` | 171 | `null` | `forceSpeak` | `initTTS` | خارج از شش گروه | خیر (هیچ `let` مستقیم در `ctx` نیست) |
| `studyCache` | 342 | `null` | `getStudyState` | `getStudyState`، `invalidateStudy` | خارج از شش گروه | خیر (هیچ `let` مستقیم در `ctx` نیست) |
| `studyVer` | 342 | `0` | `getStudyState` | `invalidateStudy` | خارج از شش گروه | خیر (هیچ `let` مستقیم در `ctx` نیست) |
| `tipHideTimer` | 647 | `null` | `showTipBox`، `hideTipBox`، `@document.addEventListener#L682` | `showTipBox`، `@document.addEventListener#L682` | خارج از شش گروه | خیر (هیچ `let` مستقیم در `ctx` نیست) |
| `activeWordEl` | 650 | `null` | `setActiveWord` | `setActiveWord` | خارج از شش گروه | خیر (هیچ `let` مستقیم در `ctx` نیست) |
| `termFullEl` | 1132 | `null` | `closeTermFull`، `speakTermFull`، `paintTermFull`، `openTermFull` | `closeTermFull`، `openTermFull` | TF ✅ (از V6.5.4.42 `postRender` فقط `isTermFullFor` را می‌پرسد؛ خود `let` خصوصی ماژول است) | خیر (هیچ `let` مستقیم در `ctx` نیست) |
| `termFullRel` | 1132 | `null` | `closeTermFull` | `closeTermFull`، `openTermFull` | TF | خیر (هیچ `let` مستقیم در `ctx` نیست) |
| `termFullPrev` | 1132 | `null` | `closeTermFull` | `closeTermFull`، `openTermFull` | TF | خیر (هیچ `let` مستقیم در `ctx` نیست) |
| `termFullSpeakTok` | 1132 | `0` | `speakTermFull` | `stopTermFullSpeech` | TF | خیر (هیچ `let` مستقیم در `ctx` نیست) |
| `termFullSpeakTimer` | 1132 | `null` | `stopTermFullSpeech` | `stopTermFullSpeech`، `speakTermFull` | TF | خیر (هیچ `let` مستقیم در `ctx` نیست) |
| `termFullBusy` | 1157 | `null` | `openTermFull` | `closeTermFull`، `openTermFull` | TF ✅ (از V6.5.4.42 `postRender` فقط `isTermFullFor` را می‌پرسد؛ خود `let` خصوصی ماژول است) | خیر (هیچ `let` مستقیم در `ctx` نیست) |
| `renderSeq` | 1832 | `0` | `render` | `render` | RD | خیر (هیچ `let` مستقیم در `ctx` نیست) |
| `pendingScroll` | 1837 | `null` | `render` | `render` | RD | خیر (هیچ `let` مستقیم در `ctx` نیست) |
| `lastPageKey` | 1838 | `''` | `handleRouteChange` | `handleRouteChange` | RD | خیر (هیچ `let` مستقیم در `ctx` نیست) |
| `drawerTrapRelease` | 1960 | `null` | `setDrawerOpen` | `setDrawerOpen` | خارج از شش گروه | خیر (هیچ `let` مستقیم در `ctx` نیست) |
| `modalTrapRelease` | 1980 | `null` | `closeModal` | `openModalWithFocus`، `closeModal` | خارج از شش گروه | خیر (هیچ `let` مستقیم در `ctx` نیست) |
| `timerHandle` (حالا خصوصی `quiz-logic.js`) | 2333 | `null` | `stopTimer` | `startTimer`، `stopTimer` | QL | خیر (هیچ `let` مستقیم در `ctx` نیست) |
| `answerInFlight` | 2550 | `false` | `handleAnswer` | `handleAnswer` | QL | خیر (هیچ `let` مستقیم در `ctx` نیست) |
| `routeChanging` | 2699 | `false` | `handleRouteChange` | `handleRouteChange` | RD | خیر (هیچ `let` مستقیم در `ctx` نیست) |
| `routePending` | 2699 | `false` | `handleRouteChange` | `handleRouteChange` | RD | خیر (هیچ `let` مستقیم در `ctx` نیست) |

نتایج ✅:
- **۱۳ تا از ۲۰ `let` متعلق به این گروه‌ها هستند و هرکدام فقط داخل یک گروه نوشته و خوانده می‌شود:** نمای کامل اصطلاح (شش `let`: `termFullEl`، `termFullRel`، `termFullPrev`، `termFullSpeakTok`، `termFullSpeakTimer`، `termFullBusy`)، Render dispatcher (پنج `let`: `renderSeq`، `pendingScroll`، `lastPageKey`، `routeChanging`، `routePending`) و Quiz logic (دو `let`: `timerHandle`، `answerInFlight`). **تنها خواندنِ بیرون از مالک:** `postRender` (Render dispatcher، `app.js:1894` در V6.5.4.39) `termFullBusy` و `termFullEl` را می‌خواند و `closeTermFull` را صدا می‌زند (همان ردیف «مستقل نیستند» در ۳٫۱۱). ✅ از V6.5.4.42 این خواندن با `isTermFullFor(pend)` جایگزین شد و هر شش `let` خصوصی `features/term-full.js` هستند.
- هفت `let` دیگر (`ttsVoice`، `studyCache`، `studyVer`، `tipHideTimer`، `activeWordEl`، `drawerTrapRelease`، `modalTrapRelease`) به‌هیچ‌کدام از شش گروه ربطی ندارند و دست‌نخورده می‌مانند. (`drawerTrapRelease` در کامنت `shell-nav.js` فقط ذکر شده، کدی از آن نمی‌خواند.)
- **هیچ `let` مستقیم در `ctx` هیچ `createX` رد نمی‌شود** (بررسی acorn روی هر ۲۳ فراخوانی ← ۰) ← «کپی مقدار eager از `let`» وجود ندارد. نمونه‌ی `eager` در این پروژه همیشه از نوع «مقدار تابع/ثابتِ hoisted در `ctx`» است (۱۲٫۲-پ).
- **هیچ `let` در `features/*.js` یا `facts-view.js` به نام اشاره نمی‌شود** (grep روی نام‌ها؛ تنها برخورد، متن کامنت‌هاست).
- **`appState` هرگز serialize/clone/spread نمی‌شود** (`JSON.stringify(appState)`، `structuredClone`، `Object.keys/entries(appState)`، `...appState`، `Object.assign(appState` ← ۰ در `app.js`، `features/`، `facts-view.js`، `ui/`، `core/`).

**ب) همه‌ی کلیدهای `appState` (۴۸ کلید؛ ۴۱ در literal خط ۱۹۳–۲۳۶، ۷ پویا).** گروه‌ها: EV = Events، RD = Render dispatcher، FC = Flashcard، TF = نمای کامل، QS = Quiz (صفحه‌ی شروع)، QL = Quiz logic، SB = Session bar؛ `app` = تابع‌های دیگرِ `app.js` که عضو این شش گروه نیستند؛ `app*` = listener یا دستور سطح‌ماژول؛ نام ماژول = `features/<نام>.js`.

| کلید | تعریف | خوانندگان (گروه‌ها) | نویسندگان (گروه‌ها) | نکته |
|---|---|---|---|---|
| `answerUi` | پویا (در literal نیست) | QL | QL | پویا (در literal نیست) |
| `cardFlipped` | L221 = false | FC، app* | EV، FC |  |
| `chartSessionNum` | L210 = 'all' | charts | EV |  |
| `chatFullscreen` | L209 = false | — | ai-chat، app | فقط نوشته می‌شود |
| `comboCount` | L223 = 0 | QL، QS | QL |  |
| `currentCardIndex` | L220 = 0 | FC | EV، FC |  |
| `currentCourse` | L195 = null | — | app | فقط نوشته می‌شود |
| `currentOptions` | L205 = null | QS | QL، QS |  |
| `currentQuestion` | L204 = null | QL، QS، app* | QL، QS |  |
| `currentSub` | L196 = null | EV، FC، QL، QS، RD، SB، TF، ai-chat، charts، command-palette، facts-view، hard-problem، home، progress، search، shell-nav، app، app* | app |  |
| `currentSubStatus` | پویا (در literal نیست) | — | app | فقط نوشته می‌شود؛ پویا |
| `currentTopicId` | L234 = null | app | app |  |
| `curriculum` | L235 = 'default' | app* | app |  |
| `dev` | پویا (در literal نیست) | facts-view | app | پویا؛ خواننده فقط facts-view |
| `drawerOpen` | L207 = false | shell-nav، app، app* | EV، app |  |
| `facts` | L232 = null | RD، ai-chat، facts-view، search، app | app |  |
| `focusMode` | L208 = false | RD، shell-nav | EV، command-palette |  |
| `lastNumericSession` | پویا (در literal نیست) | SB | SB | پویا (در literal نیست) |
| `lastStudyKey` | L222 = null | FC | FC |  |
| `lesson` | L197 = null | EV، FC، QS، RD، ai-chat، facts-view، shell-nav، app، app* | app |  |
| `lookups` | پویا (در literal نیست) | facts-view | app | پویا؛ خواننده فقط facts-view |
| `models` | L233 = [] | QS، app | app |  |
| `pendingTermOpen` | L219 = null | FC، RD | FC |  |
| `questionStartTime` | L206 = 0 | QL | QS |  |
| `quizCustomPct` | L214 = 30 | QL | EV |  |
| `quizCustomRoundId` | L213 = null | QL | EV، QS |  |
| `quizPausedAt` | پویا (در literal نیست) | QL | QL | پویا (در literal نیست) |
| `quizPick` | L216 = null | EV، QS، RD | QS، RD |  |
| `quizSessionValue` | L215 = 0 | QL | QS |  |
| `quizStartMode` | L211 = 'all' | QL، QS | EV، QS |  |
| `quizTerms` | L217 = [] | — | QS | فقط نوشته می‌شود (خواننده‌ای پیدا نشد) |
| `quizWrongRoundId` | L212 = null | QL | EV، QS |  |
| `randomQueue` | L226 = null | app | FC، SB، app |  |
| `randomQueueSubId` | L227 = null | app | FC، SB، app |  |
| `randomQueueTopic` | پویا (در literal نیست) | app | app | پویا (در literal نیست) |
| `session` | L202 = null | EV، QL، QS، RD، command-palette، app* | QL |  |
| `sessionNum` | L198 = 0 | EV، FC، RD، SB، command-palette، app | EV، FC، QS، RD، command-palette |  |
| `sessionQueue` | L203 = [] | QL، QS | QL |  |
| `sessionReviewedTerms` | L230 = null | — | EV، FC | فقط نوشته می‌شود |
| `sessionViewedLogged` | L231 = false | — | EV، FC | فقط نوشته می‌شود |
| `sidebarCollapsed` | L224 = false | EV، shell-nav | EV، app |  |
| `storyIdx` | L199 = 0 | stories | EV |  |
| `studyMode` | L218 = 'flashcard' | EV، FC، facts-view، app* | EV، FC، command-palette، facts-view، app |  |
| `studyReviewStarted` | L229 = false | — | EV، FC | فقط نوشته می‌شود |
| `studySessionEnded` | L228 = false | FC | EV، FC |  |
| `theme` | L200 = 'dark' | RD، shell-nav، app | app |  |
| `tts` | L201 = false | shell-nav، app، app* | app |  |
| `view` | L194 = 'home' | EV، QL، QS، RD، developer، facts-view، shell-nav، app، app* | FC، RD |  |

نتایج ✅ (همه با اسکریپت؛ ⚠️ فقط درباره‌ی پویا بودن):
- **۲۱ کلید چندنویسنده‌اند** (بین گروه‌ها یا ماژول): `cardFlipped`، `currentCardIndex`، `currentOptions`، `currentQuestion`، `quizCustomRoundId`، `quizPick`، `quizStartMode`، `quizWrongRoundId`، `randomQueue`، `randomQueueSubId`، `sessionNum` (پنج نویسنده)، `sessionReviewedTerms`، `sessionViewedLogged`، `studyMode` (پنج نویسنده)، `studyReviewStarted`، `studySessionEnded`، `view`، `drawerOpen`، `focusMode`، `sidebarCollapsed`، `chatFullscreen`. چون `appState` از طریق `ctx` **با ارجاع** مشترک است، این الگو با جابه‌جایی گروه‌ها **خراب نمی‌شود** (هیچ ماژولی کپی نمی‌گیرد).
- **۷ کلید فقط نوشته می‌شوند** (هیچ خواننده‌ای در ایستا نیست): `chatFullscreen`، `currentCourse`، `currentSubStatus`، `quizTerms`، `sessionReviewedTerms`، `sessionViewedLogged`، `studyReviewStarted` — ⚠️ احتمال کد مرده؛ **حذفشان خارج از محدوده است** و بدون بررسی پویا نباید انجام شود.
- **۷ کلید پویا** (در literal نیستند؛ قبل از اولین نوشتن `undefined`‌اند): `answerUi`، `currentSubStatus`، `dev`، `lastNumericSession`، `lookups`، `quizPausedAt`، `randomQueueTopic`. هر استخراج باید نبودنِ مقدار پیش‌فرض را حفظ کند (مقداردهی اولیه‌ی «تمیزکننده» رفتار را عوض می‌کند، مثلاً `quizPausedAt`).
- **مصرف بیرون از شش گروه:** `facts-view.js` (`view`، `studyMode`، `lesson`، `lookups`، `dev`، `facts`)، `command-palette.js` (`sessionNum`، `studyMode`، `focusMode`، `session`)، `shell-nav.js` (`view`، `theme`، `tts`، `drawerOpen`، `focusMode`، `sidebarCollapsed`، `lesson`)، `ai-chat.js`، `charts.js`، `search.js`، `home.js`، `progress.js`، `hard-problem.js`، `stories.js`، `developer.js` (`view` در `runTest`).

**پ) دستورها و listenerهای سطح‌ماژول داخل این گروه‌ها** (با جابه‌جایی، ثبتشان به لحظه‌ی فراخوانی `createX` می‌رود؛ ترتیب ثبت بین listenerهای `document` باید همان بماند):

| گروه | خط | دستور |
|---|---|---|
| Flashcard | ۱۰۴۰–۱۰۴۳ | `document.addEventListener('click', …closeFcPills…, true)` (capture) |
| Quiz | ۱۵۵۶–۱۵۵۸ | سه `onDropdownChange('qzCourse'/'qzTopic'/'qzSession', …)` |
| Quiz logic | ۲۵۱۱–۲۵۳۹، ۲۵۴۰–۲۵۴۸ | دو listener `document` (`click` روی `.quiz-option`، و `keydown` برای Enter) |
| Events، Render dispatcher، Session bar، نمای کامل | — | هیچ (listenerها داخل `bindEvents`/`bindSessionBarEvents`/`openTermFull` و هنگام اجرا بسته می‌شوند) |

(بیرون از این گروه‌ها هم listenerهای سطح‌ماژول هست: ۱۳۳، ۶۸۲، ۷۰۲، ۲۸۰۶ و `init()` در ۲۹۷۲ — دست نمی‌خورند.)


> V6.5.4.46: گروه Events استخراج شد (`features/events.js`)؛ `let` نداشت.

> V6.5.4.47: پنج `let` گروه Dispatcher (`renderSeq`, `pendingScroll`, `lastPageKey`, `routeChanging`, `routePending`) خصوصی `features/renderer.js` شدند؛ به `appState` نرفتند.
