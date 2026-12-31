ساخته‌شده با make index؛ دستی ویرایش نشود

# app-index — بنرها و توابع سطح‌بالای app.js
> app.js: 1157 خط. بنر = کامنت `// ==== عنوان ====` (`###`) و `// ---- عنوان ----` (`####`)؛ بازه‌ی `a-b` = از خط a تا b (شماره‌خط ویرایشگر؛ خط‌های خالی پایانی کنار گذاشته شد).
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
### 676-822 WRAP
- findTermMatches 678-694
- termMeaningHtml 700-723
- termExtrasHtml 726-738
- wrapUsage 740-778
- wrapStory 780-816
- buildTermMap 818-822
### 824-825 RENDER: Drawer (v5: no home, no progress, no close X)
- createShellNav ⇒ { renderBottomNav, renderDrawer, renderTopbar } 825
### 827-828 BOTTOM NAV (v5: home left, more right)
### 830-831 PERSIAN CALENDAR
- createPersianCalendar ⇒ { renderCalendar } 831
### 833-834 HOME
- createHomePage ⇒ { renderHome } 834
### 836-837 ALL COURSES
- createAllCourses ⇒ { renderAllCourses } 837
### 840-841 PROGRESS
- createProgressPage ⇒ { renderProgress } 841
### 843-844 SESSION BAR
- createSessionBar ⇒ { renderSessionBar, refreshSessionBar, bindSessionBarEvents } 844
### 846-847 CARD
- createCard ⇒ { renderCard } 847
### 849-855 FLASHCARD
- createTermFull ⇒ { openTermFull, closeTermFull, isTermFullFor } 853
- createFlashcard ⇒ { setStudyMode, fcToolsHtml, closeFcPills, termHeadInner, showTermInList, openPendingTerm, renderStudy, bindFlashcardEvents, startReviewQueue, flipCurrentCard, nextCard, prevCard, toggleHardForCurrentCard } 855
### 857-858 QUIZ
### 860-861 V6.5.4.11: صفحه‌ی شروع آزمون — سه Dropdown اختصاصیِ زنجیره‌ای (درس ← مبحث ← جلسه)
- createQuiz ⇒ { renderQuiz, updateQuizSessionStatus } 861
### 863-864 STORIES
- createStories ⇒ { renderStories } 864
### 866-867 HARD / PROBLEM
- createHardProblem ⇒ { renderHardOrProblem } 867
### 869-870 SEARCH
- createSearch ⇒ { renderSearch, runSearch, bindSearchInputs } 870
### 872-873 CHARTS
- createCharts ⇒ { renderCharts, drawCharts } 873
### 875-877 AI CHAT — فراخوانی createAIChat
- createAIChat ⇒ { apiBase, askModel, buildAIContext, currentAiMode, openChatPanel, sendPendingReports, testApiKey, toggleChatPanel, updateFab } 877
### 879 SETTINGS
### 880-881 حریم خصوصی و سلب مسئولیت (۱۴)
- createSettings ⇒ { renderPrivacy, renderSettings } 881
### 883-884 OFFLINE PREP
- createDeveloper ⇒ { renderDeveloper, bindDeveloperEvents } 884
### 886-887 DEVELOPER
### 889-890 AI CHAT
### 892-893 RENDER DISPATCHER
### 895-896 SEARCH DEBOUNCE
### 898-899 CARD ACTIONS
### 901-906 ONLINE STATUS
- updateOnlineStatus 902-906
### 908-926 DRAWER HELPERS
- setDrawerOpen 911-926
  متغیر: drawerTrapRelease
### 928-944 MODAL HELPERS
- openModalWithFocus 932-936
- closeModal 938-944
  متغیر: modalTrapRelease, modalOnClose
### 946-947 SESSION HELPERS
### 949-950 EVENTS
### 952-954 QUIZ LOGIC
- createQuizLogic ⇒ { clearSession, cancelCurrentQuiz, startQuiz, endCurrentQuiz, exitCurrentQuiz, paintAnswerUi, finalizeSession, quizElapsed } 954
### 956-957 EXPORT / IMPORT
- createExportImport ⇒ { exportJSON, exportXLSX, importJSON } 957
### 959-960 CHAT PANEL
### 962-963 COMMAND PALETTE
- createCommandPalette ⇒ { openPalette, closePalette } 963
### 965-966 ONBOARDING
- createOnboarding ⇒ { checkOnboarding } 966
### 968-969 HELP (راهنما)
- createHelp ⇒ { showHelpModal } 969
### 971-972 EVENTS — فراخوانی
- createEvents ⇒ { bindEvents, openLesson, bindCardActions, backupBannerHtml, showStatus } 972
### 974-976 ROUTE HANDLER
- createProfile ⇒ { renderProfile } 975
- createRenderer ⇒ { render, handleRouteChange } 976
### 978-988 UPDATE BANNER
- showUpdateBanner 979-985
- hideUpdateBanner 986-988
### 990-1015 GLOBAL KEYBOARD SHORTCUTS
### 1017-1034 MIGRATION: کلید پایدار اصطلاح (B9)
- prefillTermMaps 1018-1023
- runTermMigration 1024-1034
### 1036-1157 INIT
- init 1037-1155
