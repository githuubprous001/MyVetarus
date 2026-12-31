# طرح گام‌های ۵ تا ۷ (فقط طرح؛ مبنا V6.5.4.44)

> **وضعیت (V6.5.4.45):** گام‌های ۵ (Flashcard) و ۶ (Events، V6.5.4.46) ✅ انجام شدند؛ گام ۷ (Render dispatcher) مانده است. جزئیات و نتایج: `12b` و `CHANGELOG-v6.md`.

## مبنا ✅
`make test` ۳۴۲/۰؛ lint ۰ خطا/۲۵ هشدار. `e2e-all`: ۲۹۱۷ PASS، ۲ FAIL، بدون crash/timeout.
smoke 23، v64 785، v6547 143، v6548 60، v6549 84، v65410 250، v65411 296، v65412 129، v65413 76، v65414 100، v65415 88، v65416 116، v65417 136، v65418 193، v65419 72، v65420 60، v65421 150 (+۲ FAIL ناپایدارِ شناخته‌شده: «right after the click…»)، v654522 156.

روش: وابستگی‌ها با acorn/eslint-scope؛ تست‌ها با انتقال آزمایشی متن در کپی موقت و اجرای `v64.mjs`، `verify-ui-coverage`، `lessons-json`. اجرای برنامه‌ی منتقل‌شده در مرورگر **تأییدنشده**.

## ترتیب: ۵ ← ۶ ← ۷ (هر کدام یک ZIP)
محل `createX` (بدون چرخه‌ی eager): `createFlashcard` بعد از `createTermFull` (۱۰۵۲)؛ `createEvents` بعد از `createHelp` (۱۸۱۷)؛ `createRenderer` آخر، در ROUTE HANDLER. در ۵ و ۶، `render` حتماً **λ** (در ۷ از `function` به `const` می‌رود؛ وگرنه TDZ). ورودی‌های فعلیِ `createX` برای این نام‌ها از قبل λ‌اند. اینکه هیچ `createX` این λها را هنگام ساخت صدا نمی‌زند: تأییدنشده.

## گام ۵ — `features/flashcard.js`
- بلوک‌ها: ۸۸۱–۱۰۴۹ (۱۶۹ خط) و ۱۰۵۴–۱۲۷۰ (۲۱۷ خط). `let`: ندارد.
- هنگام ساخت: `document` click با capture (۹۶۱–۹۶۴). بین ۹۶۴ و ۱۰۵۲ ثبت `document` دیگری هنگام بارگذاری نیست. ۶ ثبت دیگر در `bindFlashcardEvents`.
- import: `navigate applyReview sessKey faNum crumbHtml`
- ctx eager: `ic SESSION_SIZE esc appState tk getStudyState toast renderEmptyState getState updateState getAllStates logActivity getMastery putMastery getDueTerms sessionOfTerm sessLbl currentTopicInfo termsOfSession recordTermStudy markCardStudied termMeaningHtml wrapUsage buildTermMap factsView renderSessionBar refreshSessionBar openTermFull`؛ λ: `render`
- خروجی (۱۳؛ 12b نُه تا داشت): `setStudyMode fcToolsHtml closeFcPills termHeadInner showTermInList openPendingTerm renderStudy bindFlashcardEvents startReviewQueue flipCurrentCard nextCard prevCard toggleHardForCurrentCard`
- چرخه: با نمای کامل (`closeFcPills` از قبل λ) و Dispatcher.
- تست: فقط `v64.mjs:540–541` عوض می‌شود (لنگر پایان ← `// V6.4.7.34:` از خوانشگر ماژول). اگر بنر `flip toggle` (۱۱۶۹) در `app.js` بماند، `:522` هم عوض می‌شود؛ پیشنهاد: بنر همراه بلوک برود.
- سناریو (دسکتاپ/موبایل، از کارت ۳ جلسه‌ی ۲): چرخاندن، چهار نمره، قبلی/بعدی، swipe، کلیدها، کشوی سخت، لیست ← کارت، پایان جلسه، مرور موعددار، چیپ از چکیده.
- جهش: حذف capture؛ حذف `keepScroll`؛ حذف `markCardStudied`؛ برعکس‌کردن swipe؛ حذف `syncHardPill`؛ λِ `render` بی‌اثر؛ `pendingTermOpen` پاک نشود.

## گام ۶ — `features/events.js`
- بلوک‌ها: ۱۴۰۷–۱۴۲۶ و ۱۴۷۴–۱۷۹۸. `let`: ندارد؛ هنگام ساخت listener ندارد. اجرا: ۵۵ در `bindEvents` و ۲ در `bindCardActions`.
- import: `navigate pctFa fetchMe AiError requestPersist backupReminder db aidb`
- ctx eager: `ic $ $$ appState getStudyState findSub shownCourses toast toggleTheme toggleTTS forceSpeak getState updateState logActivity aiSet loadLesson getNumSessions recordTermStudy setDrawerOpen` + Flashcard: `setStudyMode termHeadInner bindFlashcardEvents startReviewQueue` + `factsView refreshSessionBar bindSessionBarEvents openTermFull updateQuizSessionStatus bindSearchInputs drawCharts` + AI: `apiBase askModel buildAIContext currentAiMode sendPendingReports testApiKey updateFab` + آزمون: `clearSession cancelCurrentQuiz startQuiz endCurrentQuiz exitCurrentQuiz` + `exportJSON exportXLSX importJSON showHelpModal`؛ λ: `render`
- خروجی: `bindEvents openLesson bindCardActions backupBannerHtml showStatus`
- تست: هیچ.
- **یک ماژول** (حدود ۳۴۵ خط؛ کمتر از `quiz.js`). شکستن یعنی تغییر متن `bindEvents` و خطر ترتیب (یک عنصر می‌تواند چند selector داشته باشد؛ اندازه‌گیری نشده).
- سناریو: همه‌ی لینک‌های کشو و تب‌ها؛ کارت‌های خانه؛ ردیف اصطلاح؛ خروج از آزمون (تأیید/لغو)؛ تنظیمات؛ ورود/خروج فایل؛ پاک‌کردن همه (لغو). شمارش listener به تفکیک عنصر و ترتیب، قدیم/جدید.
- جهش: حذف `bindCardActions`؛ حذف `stopPropagation`؛ حذف `confirm`؛ جابه‌جایی دو ثبت روی `#wrongRoundSelect`؛ `bindEvents` دو بار.

## گام ۷ — `features/renderer.js` ✅ انجام شد (V6.5.4.47)
- بلوک‌ها: ۱۳۰۸–۱۴۰۱ و ۱۸۲۰–۱۹۱۲. `let` خصوصی: `renderSeq pendingScroll lastPageKey routeChanging routePending`؛ ثابت `KNOWN_VIEWS`. listener ندارد (`onRouteChange` در `init`).
- import: `parseHash skeletonFor`
- ctx eager: `ic LESSON_VIEWS` (هنگام ساخت مصرف می‌شود) `$ esc appState findSub shownCourses toast renderEmptyState getModels openPendingTerm renderStudy updateOnlineStatus bindEvents openLesson factsView courseWindow homeUi statsUi renderBottomNav renderDrawer renderTopbar renderHome renderAllCourses renderProgress closeTermFull isTermFullFor renderQuiz renderStories renderHardOrProblem renderSearch runSearch renderCharts drawCharts renderPrivacy renderSettings renderDeveloper bindDeveloperEvents clearSession paintAnswerUi finalizeSession`
- خروجی: `render handleRouteChange`
- تست: هیچ.
- سناریو: همه‌ی viewها؛ مسیر ناشناخته؛ درس فقط‌چکیده؛ حفظ/صفرشدن اسکرول؛ ناوبری پشت‌سرهم؛ آزمون نیمه‌کاره (تأیید/لغو)؛ خطای رندر.
- جهش: حذف کنترل `seq`؛ `lastPageKey` ثبت نشود؛ حذف `routePending`؛ حذف `closeTermFull`؛ حذف `vet:rendered`.

## تمیزکاری و یافته‌ها (بدون اصلاح)
- `app.js` ۴۳ نام import بی‌مصرف دارد (از جمله `dropdownHtml`، `onDropdownChange`).
- `harness.py:30–33`: شکست `launch` سرور و Playwright را باز می‌گذارد (`__exit__` اجرا نمی‌شود).
- دو لمس سریع روی چیپ اصطلاح: از روی کد، احتمال بستن زودهنگام پنجره‌ها (`facts-view.js:492–499`، `term-full.js:49`)؛ تأییدنشده.
- `v64.mjs:927`: برش تا بنر PROGRESS روی `readApp()` تقریباً تا انتهای متن می‌رود (۱۰۱ هزار نویسه).
- `handleRouteChange`: خط `routeChanging = true;` تکراری است.
