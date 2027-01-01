# MAP.md — فهرست نقشه‌ی کد Vet-PWA (مبنا: V6.5.4.81)

> **این فایل فقط فهرست است (زیر ۱۲ کیلوبایت).** اول فقط همین را بخوان، بعد **فقط** فایل جزئیات لازم را از `docs/map/` باز کن (جدول ۴).
> برچسب‌ها: ✅ تأییدشده · ⚠️ تأییدنشده. شماره‌خط دستی اینجا نمی‌آید؛ `app.js`، `facts-view.js` و CSS ← `docs/map/index/` (خودکار، `make index`). با جزئیات نخواند، کد درست است.
> فایل‌های بزرگ را کامل نخوان؛ `sed -n 'a,bp'`؛ فارسی را با پایتون برش بزن. ایندکس خودکار: `docs/map/index/`.

## ۱) فایل‌ها و مسئولیت‌ها ✅ (شرح کامل: `map/01-files.md`)

| فایل/پوشه | مسئولیت |
|---|---|
| `index.html` | پوسته؛ ۵ CSS در `styles/legacy/` به ترتیب `styles` ← `theme-v62` ← `theme-v62-complete` ← `theme-v64` ← `theme-v646-light`، بعد بلوک `styles:begin…end` برای `styles/`؛ Dexie |
| `styles/` | CSS بخش‌های تازه (مرحله‌ی B): `tokens.css` (فقط متغیر تازه)، `features/<نام>.css` (هم‌نام `features/<نام>.js`)، `shared/`؛ قوانین: `CLAUDE.md` «ظاهر و استایل»؛ `make style-check` |
| `app.js` | نقطه‌ی ورود ES Module: وضعیت، هماهنگی ماژول‌ها، `init`؛ بخش‌های استخراج‌شده در `features/` |
| `core/router.js` | مسیریاب Hash |
| `core/srs.js` / `core/fact-srs.js` | SRS اصطلاح (SM-2) / SRS چکیده |
| `core/ai-client.js` / `core/agent-tools.js` | لایه‌ی AI کلاینت / تعریف ابزارها |
| `core/backup.js` | پشتیبان/بازیابی (`BACKUP_VERSION = 6`؛ فهرست جدول‌ها/کلیدها همین‌جا؛ تست `backup-full.mjs`، `e2e/v65457.py`) |
| `ui/a11y.js`, `ui/markdown.js`, `ui/svg-icons.js` | تله‌ی فوکوس / Markdown چت / آیکون SVG |
| `_headers` | هدرهای امنیتی و CSP گزارشی (Cloudflare Pages)؛ تولیدی از `scripts/build-headers.mjs` |
| `sw.js` | Service Worker؛ بلوک `/*PRECACHE:START*/…/*PRECACHE:END*/` تولیدی است |
| `core/` | شش فایل بالا + `db.js` (Dexie)، `study-store`، `progress`، `migrate-v7`، `term-keys`، `liquid*`، `answer-eval`، `fa-digits`، `periods`، `hash`، `ids` (قالب شناسه)، `course-art`، `version.js` (تولیدی از `VERSION`) |
| `content/` | `loader`، `lesson-json`، `catalog`، `topics`، `search` |
| `ui/` | `home`، `stats`، `course-window`، `shared`، `back-to-links`، `overlay-back`، `a11y`، `markdown`، `svg-icons`، `report-sheet` (گزارش مشکل ← تلگرام)، `quiz-result` (نتیجه‌ی آزمون) |
| `features/` | ۲۶ ماژول (جدول ۲) |
| `data/` | `courses.js`، `lessons/<id>/`، `exams/<id>/{terms,facts}` (اسکلت خالی)، `general-dict.js`، `topics.js`، `daily-knowledge.js`؛ تولیدی: `content-manifest.js`، `precache.json` |
| `AGENTS.md` / `CLAUDE.md` | روند کار و ترتیب خواندن (مرجع اصلی) / قوانین فنی دائمی |
| `docs/HANDOFF.md`, `docs/TASKS.md` | وضعیت فعلی / فهرست کارها |
| `.github/workflows/ci.yml` | push: build، lint، eslint، test · مرورگری فقط `workflow_dispatch` (`tests` / `full`) |
| `scripts/` `tests/` `worker/` `docs/` | ساخت/لینت محتوا · تست Node + `e2e/` · Cloudflare Worker (پرامپت و ابزارها را از `core/ai-client.js` و `core/agent-tools.js` import می‌کند) · مستندات |

## ۲) ماژول‌های `features/` (الگوی `createX(ctx)`؛ بدنه عیناً جابه‌جا شده) ✅

| فایل | `createX` ← خروجی | کار | جدول وابستگی |
|---|---|---|---|
| `ai-chat.js` | `createAIChat` ← `{ apiBase, askModel, buildAIContext, currentAiMode, openChatPanel, sendPendingReports, testApiKey, toggleChatPanel, updateFab }` | چت هوشمند/حالت AI/agent | 3c (۳٫۱۰)، 3d (۳٫۱۲) |
| `all-courses.js` | `createAllCourses` ← `{ renderAllCourses }` | صفحه‌ی همه‌ی درس‌ها | 3e (۳٫۱۵) |
| `card.js` | `createCard` ← `{ renderCard }` | کارت اصطلاح | 3f (۳٫۲۰) |
| `charts.js` | `createCharts` ← `{ renderCharts, drawCharts }` | صفحه‌ی نمودارها | 3c (۳٫۷) |
| `command-palette.js` | `createCommandPalette` ← `{ openPalette, closePalette }` | پالت فرمان Ctrl/⌘+K | 3b (۳٫۱) |
| `developer.js` | `createDeveloper` ← `{ renderDeveloper, bindDeveloperEvents }` | آماده‌سازی آفلاین + توسعه‌دهنده | 3f (۳٫۲۱) |
| `events.js` | `createEvents` ← `{ bindEvents, openLesson, bindCardActions, backupBannerHtml, showStatus }` | دکمه‌های کارت، اتصال رویداد همه‌ی صفحه‌ها، بنر پشتیبان (ثبت listenerها فقط هنگام اجرا) | 12b (۱۲٫۳ گام ۶) |
| `export-import.js` | `createExportImport` ← `{ exportJSON, exportXLSX, importJSON }` | خروجی/ورودی پشتیبان | 3f (۳٫۱۹) |
| `facts-view.js` | `createFactsView` ← رابط چکیده‌ها (فهرست، فلش‌کارت، جلسه‌ها، Sheet، چیپ اصطلاح) | facts-view-index |
| `flashcard.js` | `createFlashcard` ← ۱۳ نام (`renderStudy`، `startReviewQueue`، `fcToolsHtml`… ؛ کامل: 12b) | Flashcard (کارت، نمره، swipe، کشوی سخت، لیست، مرور)؛ یک listener `document` capture | 12b (۱۲٫۳ گام ۵) |
| `hard-problem.js` | `createHardProblem` ← `{ renderHardOrProblem }` | صفحه‌های سخت/مشکل‌دار | 3b (۳٫۵) |
| `help.js` | `createHelp` ← `{ showHelpModal }` | پنجره‌ی راهنما | 3b (۳٫۳) |
| `home.js` | `createHomePage` ← `{ renderHome }` | صفحه‌ی خانه | 3e (۳٫۱۷)، 3d (۳٫۱۳) |
| `onboarding.js` | `createOnboarding` ← `{ checkOnboarding }` | پنجره‌ی خوش‌آمد | 3b (۳٫۲) |
| `persian-calendar.js` | `createPersianCalendar` ← `{ renderCalendar }` | تقویم شمسی صفحه‌ی پیشرفت | 3e (۳٫۱۴) |
| `profile.js` | `createProfile` ← `{ renderProfile }` | صفحه‌ی «پروفایل کاربر» | — |
| `progress.js` | `createProgressPage` ← `{ renderProgress }` | صفحه‌ی «پیشرفت من» | 3e (۳٫۱۸) |
| `search.js` | `createSearch` ← `{ renderSearch, runSearch, bindSearchInputs }` | صفحه‌ی جستجو + جستجوی تأخیری | 3c (۳٫۹) |
| `renderer.js` | `createRenderer` ← `{ render, handleRouteChange }` | رندر صفحه‌ها، حفظ اسکرول، `postRender`، پردازش مسیر (پنج `let` خصوصی) | 12b (۱۲٫۳ گام ۷) |
| `session-bar.js` | `createSessionBar` ← `{ renderSessionBar, refreshSessionBar, bindSessionBarEvents }` | نوار جلسه‌ها (دایره‌ها، تاس/کتاب، چیپ گیت) | 12b (۱۲٫۳ گام ۱) |
| `settings.js` | `createSettings` ← `{ renderPrivacy, renderSettings }` | تنظیمات و حریم خصوصی | 3c (۳٫۸) |
| `shell-nav.js` | `createShellNav` ← `{ renderBottomNav, renderDrawer, renderTopbar }` | کشو، نوار بالا، منوی پایین | 3e (۳٫۱۶) |
| `stories.js` | `createStories` ← `{ renderStories }` | صفحه‌ی داستان‌ها | 3b (۳٫۴) |
| `term-full.js` | `createTermFull` ← `{ openTermFull, closeTermFull, isTermFullFor }` | پنجره‌ی کارت کامل اصطلاح (شش `let` خصوصی) | 12b (۱۲٫۳ گام ۲) |
| `quiz-logic.js` | `createQuizLogic` ← `{ clearSession, cancelCurrentQuiz, startQuiz, endCurrentQuiz, exitCurrentQuiz, paintAnswerUi, finalizeSession, quizElapsed }` | منطق آزمون (ساعت، ثبت پاسخ، پایان/خروج/لغو؛ `timerHandle`/`answerInFlight` خصوصی؛ دو listener `document`) | 12b (۱۲٫۳ گام ۳) |
| `quiz.js` | `createQuiz` ← `{ renderQuiz, updateQuizSessionStatus }` | صفحه‌ی آزمون: دیالوگ شروع (سه Dropdown زنجیره‌ای)، وضعیت جلسه، رندر سؤال و خلاصه؛ پنج `onDropdownChange` در لحظه‌ی ساخت؛ ظاهر: `styles/features/quiz.css` | 12b (۱۲٫۳ گام ۴) |

فهرست صریح ماژول‌ها برای تست‌ها: `tests/lib/source.mjs` ← `APP_MODULES`. `build-precache` پوشه‌ی `features/` را بازگشتی می‌بیند.

## ۳) بخش‌های باقی‌مانده‌ی `app.js` ✅

بازه‌ی خط و نام توابع: `docs/map/index/app-index.md` (خودکار). در `app.js` مانده: import و ثابت‌ها · کمک‌تابع‌ها · Empty/Error/Loading · تم و TTS · STATE و لایه‌ی Dexie · مطالعه‌ی یکتا و مبحث‌ها · بارگذاری درس · Progress/Streak/Achievements · Tooltip/Wrap · فراخوانی `createX`ها · Drawer/Modal · بنر به‌روزرسانی · میانبرها · مهاجرت · `init`.

## ۴) فایل‌های جزئیات (`docs/map/`) — کِی بازش کنم

| فایل | بخش قدیمی | کِی بازش کنم |
|---|---|---|
| `00-header-line-conversion.md` | سرآیند | تبدیل شماره‌خط نسخه‌های قدیمی (V6.5.4.22…42) به V6.5.4.39 تا ۴۶←۴۷ |
| `01-files.md` | ۱ | شرح کامل هر فایل/پوشه |
| `02-app-sections.md` | ۲ | ترتیب فراخوانی `createX` و قید TDZ (بازه‌ها: `index/app-index.md`) |
| `03a-deps-intro.md` | ۳ (مقدمه) | معیار ریسک و فهرست کاندیدهای استخراج |
| `03b-deps-palette-onboarding-help-stories-hard.md` | ۳٫۱–۳٫۵ | وابستگی‌های Command Palette، Onboarding، Help، Stories، Hard/Problem |
| `03c-deps-banner-charts-settings-search-ai.md` | ۳٫۶–۳٫۱۰ | Update banner/Shortcuts/Migration (ردشد)، Charts، Settings، Search، تحلیل AI Chat |
| `03d-deps-remaining-ai-result-home-relation.md` | ۳٫۱۱–۳٫۱۳ | بخش‌های مستقل باقی‌مانده و ریسک، نتیجه‌ی AI Chat، رابطه‌ی HOME با `ui/home.js` |
| `03e-deps-calendar-courses-shell-home-progress.md` | ۳٫۱۴–۳٫۱۸ | Persian Calendar، All Courses، Drawer/Bottom nav/Topbar، Home، Progress |
| `03f-deps-export-card-developer.md` | ۳٫۱۹–۳٫۲۱ | Export/Import، CARD، OFFLINE PREP + DEVELOPER |
| `04-flows.md` | ۴ | جریان داده/رویداد: ثبت مطالعه، تکمیل جلسه، چیپ ← پنجره، آزمون، خانه، `init` |
| `05-indexeddb.md` | ۵ | طرح `VetLearningDB`/`VetAIDB`، storeها، مهاجرت‌ها |
| `06-07-content-routing-sw.md` | ۶ و ۷ | بارگذاری محتوا (`courses.js` ← `content/`)، مسیریابی، SW |
| `08-10-generated-tests-exams.md` | ۸ و ۹ و ۱۰ | فهرست فایل‌های تولیدی (ویرایش دستی ممنوع)، اشاره به TEST-MAP، `data/exams` |
| `11-discrepancies.md` | ۱۱ | مغایرت‌ها و یافته‌های بدون اصلاح |
| `12a-risk-state.md` | ۱۲ (مقدمه)، ۱۲٫۰، ۱۲٫۱ | گروه پرریسک: state مشترک (`let`ها و `appState`)، تعریف گروه‌ها |
| `12b-risk-deps-plan.md` | ۱۲٫۲–۱۲٫۴ | گروه پرریسک: وابستگی بخش‌ها، طرح انتقال state و ترتیب (گام ۰ ✅ V6.5.4.40، گام ۱ ✅ ۴۱، گام ۲ ✅ ۴۲، گام ۳ ✅ ۴۳، گام ۴ ✅ ۴۴، گام ۵ ✅ ۴۵، گام ۶ ✅ ۴۶، گام ۷ ✅ ۴۷)، برو/نرو |
| `14-plan-layout.md` | — | طرح چیدمان: فایل‌های ریشه، فیزیو ۱ ← JSON، آزمون‌ها ← `data/exams`، ترتیب مرحله‌ها |

فایل‌های ۰۳ و ۱۲ سابقه‌ی تحلیل استخراج‌اند (شماره‌خط نسخه‌های قدیمی). اسناد تاریخی (فقط سابقه، نه مرجع): `docs/history/`.

**نگهداری:** با هر ماژول تازه: ردیف جدول ۲ و در صورت لزوم فایل جزئیات؛ زیر ۱۲ کیلوبایت.
