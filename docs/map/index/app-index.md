ساخته‌شده با make index؛ دستی ویرایش نشود

# app-index — بنرها و توابع سطح‌بالای app.js
> app.js: 1156 خط. بنر = کامنت `// ==== عنوان ====` (`###`) و `// ---- عنوان ----` (`####`)؛ بازه‌ی `a-b` = از خط a تا b (شماره‌خط ویرایشگر؛ خط‌های خالی پایانی کنار گذاشته شد).
> هر ردیف `نام a-b` یک تابع سطح‌بالا (function یا const با arrow/function) است؛ `createX ⇒ { … }` = اتصال ماژول `features/`؛ «متغیر» = const/let سطح‌بالای غیرتابع. ورودی و دستورهای اجرایی ثبت نمی‌شوند.
> 60 بنر، 86 تابع سطح‌بالا. بخش‌های استخراج‌شده (فقط بنر + یک خط createX) در همین فهرست می‌آیند؛ بدنه‌شان در features/ است.

### 1-34 سرآیند و importها
- ic 34
### 37-63 DEXIE — (تعریف در core/db.js)
### 65-76 CONSTANTS
  متغیر: API_URL, MODEL_FALLBACK, SESSION_SIZE, PASS_THRESHOLD, DEFAULT_DAILY_GOAL, LESSON_VIEWS, STUDY_ACTIVITY_TYPES
### 78-111 HELPERS
- $ 79
- $$ 80
- esc 81
- shuffle 82
- localDateStr 84-90
- fmtTime 92-95
- fmtDate 96
- toast 98-111
### 113-143 Empty / Error / Loading
- renderEmptyState 114-123
### 145-160 THEME / TTS
- toggleTheme 146-154
- toggleTTS 156-160
### 162-182 TTS
- initTTS 164-172
- forceSpeak 173-182
  متغیر: ttsVoice
### 184-228 STATE
  متغیر: appState
### 230-306 DEXIE HELPERS
- registerTerms 233
- tk 234
- tid 235
- getState 237-242
- updateState 243-247
- getAllStates 248
- getSessionProgress 250-255
- updateSessionProgress 256-260
- getAllSessionProgress 261
- logActivity 263-265
  متغیر: termMaps
#### 267-306 Phase 3: mastery helpers
- getMastery 268-271
- putMastery 272-275
- getAllMastery 276
- getDueTerms 278-284
- countDueToday 286-291
- aiGet 293
- aiSet 294
- aiGetAllChat 295
- aiAddChat 296-305
- aiClearChat 306
### 308-328 FILE EXISTENCE
- fileExists 310-325
- createJsonFetcher ⇒ { fetchJson } 327
  متغیر: fileExistsCache, contentDeps
### 330-389 V6.4: مطالعه‌ی یکتا / مبحث‌ها (توابع lazy؛ پیش از init فراخوانی نمی‌شوند)
- getStudyState 334-339
- invalidateStudy 340
- allTopics 341
- courseOfTopic 342
- topicOfSessionNum 343
- termSessionObj 344
- sessionOfTerm 345
- sessionOfFact 346
- termSessionNum 348-352
- numTermSessionsOf 354-358
- sessLbl 360-365
- createFactsView ⇒ { factsView } 367-389
  متغیر: studyCache, studyVer
### 391-534 LESSON LOADING
- findSub 393
- shownCourses 394
  متغیر: DEV_MODE
#### 396-534 V6.4: کاتالوگ محتوا + پروفایل + اهداف
- createCatalog ⇒ { catalog } 397
- getModels 398
- getQuizSessions 399
- getProfile 400-407
- getGoals 408-415
- saveGoals 416
- createCourseWindow ⇒ { courseWindow } 418
- createHome ⇒ { homeUi } 419
- createStats ⇒ { statsUi } 420
- loadLesson 422-450
- currentTerms 452
- currentStories 453
- getNumSessions 455-457
- currentTopicInfo 460-464
- termsOfSession 466-481
- getAllViewedTerms 483-491
- afterStudyEvent 494-511
- recordTermStudy 514-525
- markCardStudied 527-534
  متغیر: termStudyInflight
### 535-555 PROGRESS
- computeLessonProgress 536-555
### 557-587 STREAK (Phase 1: local date + study-only)
- computeStreak 558-578
- getActiveDays 580-587
### 589-609 ACHIEVEMENTS
- computeAchievements 602-609
  متغیر: ACHIEVEMENTS
### 611-616 جستجوی یکپارچه (اصطلاح + چکیده)
- searchFacts 612-616
### 618-674 TOOLTIP
- setActiveWord 623-627
- showTipBox 628-651
- hideTipBox 652
  متغیر: tipHideTimer, TIP_GAP, TIP_GAP_FLASHCARD, activeWordEl
### 676-821 WRAP
- findTermMatches 678-694
- termMeaningHtml 700-723
- termExtrasHtml 726-737
- wrapUsage 739-777
- wrapStory 779-815
- buildTermMap 817-821
### 823-824 RENDER: Drawer (v5: no home, no progress, no close X)
- createShellNav ⇒ { renderBottomNav, renderDrawer, renderTopbar } 824
### 826-827 BOTTOM NAV (v5: home left, more right)
### 829-830 PERSIAN CALENDAR
- createPersianCalendar ⇒ { renderCalendar } 830
### 832-833 HOME
- createHomePage ⇒ { renderHome } 833
### 835-836 ALL COURSES
- createAllCourses ⇒ { renderAllCourses } 836
### 839-840 PROGRESS
- createProgressPage ⇒ { renderProgress } 840
### 842-843 SESSION BAR
- createSessionBar ⇒ { renderSessionBar, refreshSessionBar, bindSessionBarEvents } 843
### 845-846 CARD
- createCard ⇒ { renderCard } 846
### 848-854 FLASHCARD
- createTermFull ⇒ { openTermFull, closeTermFull, isTermFullFor } 852
- createFlashcard ⇒ { setStudyMode, fcToolsHtml, closeFcPills, termHeadInner, showTermInList, openPendingTerm, renderStudy, bindFlashcardEvents, startReviewQueue, flipCurrentCard, nextCard, prevCard, toggleHardForCurrentCard } 854
### 856-857 QUIZ
### 859-860 V6.5.4.11: صفحه‌ی شروع آزمون — سه Dropdown اختصاصیِ زنجیره‌ای (درس ← مبحث ← جلسه)
- createQuiz ⇒ { renderQuiz, updateQuizSessionStatus } 860
### 862-863 STORIES
- createStories ⇒ { renderStories } 863
### 865-866 HARD / PROBLEM
- createHardProblem ⇒ { renderHardOrProblem } 866
### 868-869 SEARCH
- createSearch ⇒ { renderSearch, runSearch, bindSearchInputs } 869
### 871-872 CHARTS
- createCharts ⇒ { renderCharts, drawCharts } 872
### 874-876 AI CHAT — فراخوانی createAIChat
- createAIChat ⇒ { apiBase, askModel, buildAIContext, currentAiMode, openChatPanel, sendPendingReports, testApiKey, toggleChatPanel, updateFab } 876
### 878 SETTINGS
### 879-880 حریم خصوصی و سلب مسئولیت (۱۴)
- createSettings ⇒ { renderPrivacy, renderSettings } 880
### 882-883 OFFLINE PREP
- createDeveloper ⇒ { renderDeveloper, bindDeveloperEvents } 883
### 885-886 DEVELOPER
### 888-889 AI CHAT
### 891-892 RENDER DISPATCHER
### 894-895 SEARCH DEBOUNCE
### 897-898 CARD ACTIONS
### 900-905 ONLINE STATUS
- updateOnlineStatus 901-905
### 907-925 DRAWER HELPERS
- setDrawerOpen 910-925
  متغیر: drawerTrapRelease
### 927-943 MODAL HELPERS
- openModalWithFocus 931-935
- closeModal 937-943
  متغیر: modalTrapRelease, modalOnClose
### 945-946 SESSION HELPERS
### 948-949 EVENTS
### 951-953 QUIZ LOGIC
- createQuizLogic ⇒ { clearSession, cancelCurrentQuiz, startQuiz, endCurrentQuiz, exitCurrentQuiz, paintAnswerUi, finalizeSession, quizElapsed } 953
### 955-956 EXPORT / IMPORT
- createExportImport ⇒ { exportJSON, exportXLSX, importJSON } 956
### 958-959 CHAT PANEL
### 961-962 COMMAND PALETTE
- createCommandPalette ⇒ { openPalette, closePalette } 962
### 964-965 ONBOARDING
- createOnboarding ⇒ { checkOnboarding } 965
### 967-968 HELP (راهنما)
- createHelp ⇒ { showHelpModal } 968
### 970-971 EVENTS — فراخوانی
- createEvents ⇒ { bindEvents, openLesson, bindCardActions, backupBannerHtml, showStatus } 971
### 973-975 ROUTE HANDLER
- createProfile ⇒ { renderProfile } 974
- createRenderer ⇒ { render, handleRouteChange } 975
### 977-987 UPDATE BANNER
- showUpdateBanner 978-984
- hideUpdateBanner 985-987
### 989-1014 GLOBAL KEYBOARD SHORTCUTS
### 1016-1033 MIGRATION: کلید پایدار اصطلاح (B9)
- prefillTermMaps 1017-1022
- runTermMigration 1023-1033
### 1035-1156 INIT
- init 1036-1154
