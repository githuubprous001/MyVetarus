ساخته‌شده با make index؛ دستی ویرایش نشود

# app-index — بنرها و توابع سطح‌بالای app.js
> app.js: 1159 خط. بنر = کامنت `// ==== عنوان ====` (`###`) و `// ---- عنوان ----` (`####`)؛ بازه‌ی `a-b` = از خط a تا b (شماره‌خط ویرایشگر؛ خط‌های خالی پایانی کنار گذاشته شد).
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
### 330-390 V6.4: مطالعه‌ی یکتا / مبحث‌ها (توابع lazy؛ پیش از init فراخوانی نمی‌شوند)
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
- createFactsView ⇒ { factsView } 367-390
  متغیر: studyCache, studyVer
### 392-535 LESSON LOADING
- findSub 394
- shownCourses 395
  متغیر: DEV_MODE
#### 397-535 V6.4: کاتالوگ محتوا + پروفایل + اهداف
- createCatalog ⇒ { catalog } 398
- getModels 399
- getQuizSessions 400
- getProfile 401-408
- getGoals 409-416
- saveGoals 417
- createCourseWindow ⇒ { courseWindow } 419
- createHome ⇒ { homeUi } 420
- createStats ⇒ { statsUi } 421
- loadLesson 423-451
- currentTerms 453
- currentStories 454
- getNumSessions 456-458
- currentTopicInfo 461-465
- termsOfSession 467-482
- getAllViewedTerms 484-492
- afterStudyEvent 495-512
- recordTermStudy 515-526
- markCardStudied 528-535
  متغیر: termStudyInflight
### 536-556 PROGRESS
- computeLessonProgress 537-556
### 558-588 STREAK (Phase 1: local date + study-only)
- computeStreak 559-579
- getActiveDays 581-588
### 590-610 ACHIEVEMENTS
- computeAchievements 603-610
  متغیر: ACHIEVEMENTS
### 612-617 جستجوی یکپارچه (اصطلاح + چکیده)
- searchFacts 613-617
### 619-675 TOOLTIP
- setActiveWord 624-628
- showTipBox 629-652
- hideTipBox 653
  متغیر: tipHideTimer, TIP_GAP, TIP_GAP_FLASHCARD, activeWordEl
### 677-823 WRAP
- findTermMatches 679-695
- termMeaningHtml 701-724
- termExtrasHtml 727-739
- wrapUsage 741-779
- wrapStory 781-817
- buildTermMap 819-823
### 825-826 RENDER: Drawer (v5: no home, no progress, no close X)
- createShellNav ⇒ { renderBottomNav, renderDrawer, renderTopbar } 826
### 828-829 BOTTOM NAV (v5: home left, more right)
### 831-832 PERSIAN CALENDAR
- createPersianCalendar ⇒ { renderCalendar } 832
### 834-835 HOME
- createHomePage ⇒ { renderHome } 835
### 837-838 ALL COURSES
- createAllCourses ⇒ { renderAllCourses } 838
### 841-842 PROGRESS
- createProgressPage ⇒ { renderProgress } 842
### 844-845 SESSION BAR
- createSessionBar ⇒ { renderSessionBar, refreshSessionBar, bindSessionBarEvents } 845
### 847-848 CARD
- createCard ⇒ { renderCard } 848
### 850-856 FLASHCARD
- createTermFull ⇒ { openTermFull, closeTermFull, isTermFullFor } 854
- createFlashcard ⇒ { setStudyMode, fcToolsHtml, closeFcPills, termHeadInner, showTermInList, openPendingTerm, renderStudy, bindFlashcardEvents, startReviewQueue, flipCurrentCard, nextCard, prevCard, toggleHardForCurrentCard } 856
### 858-859 QUIZ
### 861-862 V6.5.4.11: صفحه‌ی شروع آزمون — سه Dropdown اختصاصیِ زنجیره‌ای (درس ← مبحث ← جلسه)
- createQuiz ⇒ { renderQuiz, updateQuizSessionStatus } 862
### 864-865 STORIES
- createStories ⇒ { renderStories } 865
### 867-868 HARD / PROBLEM
- createHardProblem ⇒ { renderHardOrProblem } 868
### 870-871 SEARCH
- createSearch ⇒ { renderSearch, runSearch, bindSearchInputs } 871
### 873-874 CHARTS
- createCharts ⇒ { renderCharts, drawCharts } 874
### 876-878 AI CHAT — فراخوانی createAIChat
- createAIChat ⇒ { apiBase, askModel, buildAIContext, currentAiMode, openChatPanel, sendPendingReports, testApiKey, toggleChatPanel, updateFab } 878
### 880 SETTINGS
### 881-882 حریم خصوصی و سلب مسئولیت (۱۴)
- createSettings ⇒ { renderPrivacy, renderSettings } 882
### 884-885 OFFLINE PREP
- createDeveloper ⇒ { renderDeveloper, bindDeveloperEvents } 885
### 887-888 DEVELOPER
### 890-891 AI CHAT
### 893-894 RENDER DISPATCHER
### 896-897 SEARCH DEBOUNCE
### 899-900 CARD ACTIONS
### 902-907 ONLINE STATUS
- updateOnlineStatus 903-907
### 909-927 DRAWER HELPERS
- setDrawerOpen 912-927
  متغیر: drawerTrapRelease
### 929-945 MODAL HELPERS
- openModalWithFocus 933-937
- closeModal 939-945
  متغیر: modalTrapRelease, modalOnClose
### 947-948 SESSION HELPERS
### 950-951 EVENTS
### 953-955 QUIZ LOGIC
- createQuizLogic ⇒ { clearSession, cancelCurrentQuiz, startQuiz, endCurrentQuiz, exitCurrentQuiz, paintAnswerUi, finalizeSession, quizElapsed, purgeDraftRounds } 955
### 957-958 EXPORT / IMPORT
- createExportImport ⇒ { exportJSON, exportXLSX, importJSON } 958
### 960-961 CHAT PANEL
### 963-964 COMMAND PALETTE
- createCommandPalette ⇒ { openPalette, closePalette } 964
### 966-967 ONBOARDING
- createOnboarding ⇒ { checkOnboarding } 967
### 969-970 HELP (راهنما)
- createHelp ⇒ { showHelpModal } 970
### 972-973 EVENTS — فراخوانی
- createEvents ⇒ { bindEvents, openLesson, bindCardActions, backupBannerHtml, showStatus } 973
### 975-977 ROUTE HANDLER
- createProfile ⇒ { renderProfile } 976
- createRenderer ⇒ { render, handleRouteChange } 977
### 979-989 UPDATE BANNER
- showUpdateBanner 980-986
- hideUpdateBanner 987-989
### 991-1016 GLOBAL KEYBOARD SHORTCUTS
### 1018-1035 MIGRATION: کلید پایدار اصطلاح (B9)
- prefillTermMaps 1019-1024
- runTermMigration 1025-1035
### 1037-1159 INIT
- init 1038-1157
