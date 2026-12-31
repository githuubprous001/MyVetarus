# docs/map/04-flows — جریان‌های کلیدی
> جزئیات MAP.md §۴. فهرست: [MAP.md](../MAP.md)

**۴.۱ ثبت مطالعه**
چکیده: `factsView` ← `study.reveal/open/finish` (ورودی `createFactsView` در `app.js`) ← `onFlashcardRevealed` / `onListItemOpened` / `recordStudied` (`core/study-store.js`) ← جدول‌های `studied`، `openedInList`، `sessionStudy` ← `invalidateStudy()`. اصطلاح: `recordTermStudy` و `markCardStudied` (`app.js`؛ صدا از `features/flashcard.js` و `features/events.js`) ← همان توابع، و `afterStudyEvent` برای سازگاری با `states.viewed` و `sessionProgress.viewed`.

**۴.۲ تکمیل جلسه**
`evaluateSession` (`core/study-store.js`) بعد از مطالعه‌ی همه‌ی آیتم‌ها `sessionStudy` را می‌نویسد؛ `isSessionDone` و شمارنده‌ها در `core/progress.js`.

**۴.۳ چیپ اصطلاح ← پنجره‌ی کارت**
صفحه‌ی چکیده‌ها: `goTerm` (`features/facts-view.js`) ← `showTermInList` (`features/flashcard.js`): حالت لیست، `appState.pendingTermOpen`، رفتن به `study` و `openTermFull` (`features/term-full.js`) ← `postRender` (`features/renderer.js`) ← `openPendingTerm`. داخل پنجره‌ی چکیده‌ی مرتبط، کارت در همان Sheet باز می‌شود (`termCardHtml`). وضعیت پنجره خصوصیِ `term-full.js` است (`isTermFullFor`).

**۴.۴ آزمون ← پیشرفت**
`startQuiz` (`features/quiz-logic.js`) ← `db.sessions.add` ← هر پاسخ: `handleAnswer` ← `db.answers.add` ← پایان: `finalizeSession` ← `db.sessions.update` و `updateSessionProgress(…, {gate1|gate2|gate3})`. صفحه و سؤال‌ها: `features/quiz.js` (`renderQuizQuestion`)؛ هر چهار حالت از خودِ اصطلاح ساخته می‌شوند.

**۴.۵ خانه ← آمار**
`renderHome` (`features/home.js`) از `createHome` (`ui/home.js`) و `createStats` (`ui/stats.js`) استفاده می‌کند؛ مدل درس‌ها از `content/catalog.js`، مطالعه از `getStudyState`، آزمون‌ها از `getQuizSessions`؛ درصدها: `core/progress.js`.

**۴.۶ راه‌اندازی (`init` در `app.js`)**
TTS، تم و ترجیح‌ها ← `runTermMigration` ← `migrateStudyModelOnce` ← `reconcileOnLayoutChange` ← `startLiquidWaves` ← `bindDropdowns` و پنجره‌ها ← `sendPendingReports` ← `logActivity('app_open')` ← `initOverlayBack` ← `onRouteChange` و `handleRouteChange` ← `updateFab` ← میانبرها ← `checkOnboarding` ← ثبت `sw.js` و بنر به‌روزرسانی.
