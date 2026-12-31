# ۱۴ — طرح چیدمان، فیزیو ۱ و آزمون‌ها (مبنا V6.5.4.47؛ فقط طرح)
> **وضعیت (V6.5.4.64):** همه‌ی مرحله‌ها تمام شده‌اند (۲ و ۳ حذف شدند). متن زیر سابقه‌ی طرح است؛ مسیرها و شماره‌خط‌هایش مربوط به زمان نوشتن‌اند.

## تصمیم‌های تازه (V6.5.4.48؛ فقط ثبت‌شده، اجرا نشده)
- مرحله‌ی ۱ ✅ انجام شد.
- مرحله‌ی ۶ (فیزیو ۱ به JSON) ✅ انجام شد (V6.5.4.55). بند ۲ و بند ۶-ب فقط سابقه‌اند.
- مرحله‌ی ۴ (سه فایل UI به `ui/`) ✅ انجام شد (V6.5.4.49).
- مرحله‌ی ۵ (شش فایل هسته به `core/`) ✅ انجام شد (V6.5.4.50).
- مرحله‌ی ۵-الف (پنج CSS به `styles/legacy/`) ✅ انجام شد (V6.5.4.51).
- مرحله‌ی ۵-ب (`facts-view.js` به `features/`) ✅ انجام شد (V6.5.4.52). بند ۱ درباره‌ی ماندن آن در ریشه فقط سابقه است.
- مرحله‌های ۲ و ۳ (فایل آزمون و اتصال آن) **حذف شدند**. آزمون‌ساز در `features/` می‌ماند و `data/exams` خالی می‌ماند تا روزی سؤال دست‌نویس داشته باشم. بند ۳ فقط سابقه است.
- بعد از جابه‌جایی به `core/` (مرحله‌ی ۵) و **قبل از فیزیو ۱** (مرحله‌ی ۶) دو مرحله اضافه شد (۵-الف و ۵-ب در بند ۴). این تصمیم «ماندن `facts-view.js` و پنج CSS در ریشه» (بند ۱) را لغو می‌کند.

## ۱) ریشه
**می‌ماند** (دلیل؛ ارجاع)
- `index.html`، `sw.js` (دامنه‌ی SW؛ `app.js:1149`)، `manifest.json` (`index.html:9`؛ مسیر نسبی `id`).
- `app.js` (ورودی؛ `index.html:77`، `source.mjs`، `make-index:234`، `v64`).
- `admin.html` (نشانی عمومی؛ `v64:480`)، `server.py` (پوشه‌ی خودش را سرو می‌کند).
- `README`، `VERSION`، `CHANGELOG-v6` (`v64:484`)، `CLAUDE.md`، `Makefile` (`run_all.py:36`)، `.gitignore`.
- `content-lock.json`: `build-facts:8`، `validate-content:27`، `validate:12`، `v64:1527`، `ci.yml:11`.
- `facts-view.js` (ارجاع زیاد): `app:17`، `make-index:245`، `verify-ui-coverage:7`، `view-smoke:4`، `v64`، `v6547.py:50`.
- پنج CSS: `CLAUDE.md` جابه‌جایی را منع کرده و زیر `styles/` قاعده‌ی سخت می‌گیرند؛ `index.html:15–19`، `verify-ui-coverage:10`، `v64`.

**مستندات ← `docs/`**
- `CHANGELOG-v4`، `STATUS-physio1` ← `docs/history/` (بی‌ارجاع).
- `CHANGELOG-content` ← `docs/`: `build-facts:8`، `validate-content:28,87`، `lesson.mjs:57`.
- `PROMPT-LESSON-JSON` ← `docs/`: فقط کامنت `lessons.mjs:7`، `lib/lessons:3`، `demo-lesson:2`.

**JS ← `core/`** (precache آن‌ها را می‌بیند). A=`app.js`، F=`facts-view.js`؛ `features/` نوشته نشده.
- `srs`: A14، F7، `fact-srs:4,6`، `core/db:5`، `flashcard:16`، `ai-chat:33`، `quiz-logic:20`، `progress:9`.
- `fact-srs`: A34، F6، `ai-chat:30`، `home:9`؛ تست: `view-smoke:5`، `run:4`، `v64:436,1502`.
- `router`: A11، `renderer:11`، `flashcard:15`، `events:11`، `quiz-logic:18`، `command-palette:13`، `session-bar:21`، `regress:5`.
- `backup`: A38، `export-import:7`، `events:14`، `view-smoke:3`، `run:3`، `v64:4`، `smoke.py:123`.
- `ai-client`: A32، `ai-chat:28`، `settings:11`، `events:13`، `agent-eval:8`، `agent:2`.
- `agent-tools`: A16، `ai-chat:29`، `agent-eval:9`، `tools:4`.

**JS ← `ui/`**
- `markdown`: A13، `ai-chat:34`، `regress:4`.
- `a11y`: A15، F8، `term-full:8`، `v64:579,1846`.
- `svg-icons`: A10، F11، `v64:476,492,552,1565`.

درخت: ریشه = ماندنی‌ها؛ `core/`، `ui/`؛ `data/{lessons,exams}/<id>/{terms,facts}`؛ `docs/history/`.

## ۲) فیزیو ۱
**تفاوت:** ۱ = `data/physio1.js` (۲۰۰ اصطلاح، `section` متنی، بدون `factIds`) + `physio1.facts.js` (۱۹۱، تولید از `content/physio1/*.md`)؛ `lessons/physio1/` فقط `stories.json`. ۲/۳ = `lesson.json` + JSON هر مبحث، پیوند با `term.factIds`، شناسه `T-PY2-001`. `loader.js` وقتی JSON می‌خواند که `terms/facts` در `courses.js:9` نباشد.

**شبیه‌سازی در کپی موقت** (شناسه‌ها همان `PY1-T001`):
- برابر: شناسه/ترتیب، فیلدهای اصطلاح (جز `section`)، `contentHash`، مبحث‌ها، کلید و اعضای ۴۱ جلسه.
- بدون تغییر کد فرق: `section` و `metaHash` چکیده (۱۳۲)، `terms` (۳)، `termsApproved` (۵)، `termsProposed` (۴؛ `facts-view:191`).
- با `topic.factName`، `term.proposedFactIds`، `fact.termOrder` (چند خط در `lesson-json.js`) همه برابر شد.
- `term.section` عدد می‌شود (`lesson-json:60`)؛ خواننده‌ی دیده‌شده `topics.js:40` (مبحث خودکار).

**پیشرفت می‌ماند:** کلیدها `subId::termId/factId` (`states/mastery/factStates/factMastery`)، `kind::subId::itemId` (`study-store.js:12`)، `kind::subId::sessionKey` (`:13`)، `subId::sessionNum` (`app.js:266`)؛ همه برابرند. امضای `reKeyToCurrentIds` (`term-keys.js:63`: درس، کوچک‌ترین شناسه، تعداد) عوض نمی‌شود ← مهاجرتی اجرا نمی‌شود. روی IndexedDB واقعی: **تأییدنشده**.

**موانع** (`lessons.mjs check`): T02 (۲۰۰؛ `lib/lessons:130` فقط `T-PY1-NNN`)، T04 (۳۵ `abbr` شیء) ← استثنا؛ M09 (counts) ← مبدل بسازد. تغییر شناسه توصیه نمی‌شود.
**مصرف‌کننده‌ها:** `courses:9`، `validate:11–63`، `v64:6,1168,1228,1519`، `lessons-json:41,119,188`، `view-smoke:6`، `tools:5`، `facts-loader:1`، `v6547.py:24`، `agent-eval:11`، `ci.yml:11`، `build-all`. md ← `docs/history/`.

## ۳) آزمون‌ها
**امروز فایل سؤال وجود ندارد**؛ `data/exams` فقط `.gitkeep` و بی‌خواننده.
- آزمون بر **جلسه** است نه مبحث: `quiz-logic:35–47`، فیلتر غلط/سفارشی `:56–80`، ترتیب تصادفی `:82`، فقط `en` ذخیره می‌شود `:101,105`.
- سؤال هنگام رندر ساخته می‌شود (`quiz.js:263–280`): گیت۱ سه گزینه‌ی غلط تصادفی از کل درس `:267,275–276`؛ متن گیت۱ `:298`، گیت۲ (دو حرف اول) `:306`، گیت۳ `:312`، دوطرفه (جهت زوج/فرد) `:317–324`.

**قالب‌ها** (`data/exams/<id>/terms/NN-slug.json`، هر مبحث یک فایل)
| قالب | محتوا | رفتار | حجم ۳ فیزیو | کار |
|---|---|---|---|---|
| الف) تعریف (پیشنهاد) | `{topic, gates[], termIds[]}` | بدون تغییر | ≈۱۰KB | کم: مولد+اعتبارسنج+بارگذار |
| ب) سؤال ازپیش‌ساخته | متن و گزینه‌ی هر گیت | گزینه‌ها ثابت (مگر استخر) | ≈۴۷۰KB (۲۰ درس ≈۳MB) | متوسط |
| ج) دست‌نویس | سؤال و گزینه‌ی تألیفی | تغییر گیت‌ها (خلاف قاعده‌ی فعلی) | نامعلوم | زیاد (۶۰۰ اصطلاح) |

در الف جلسه‌ها عوض نمی‌شوند؛ نبود فایل = رفتار فعلی.
⚠️ `sw.js` فقط `data/*.js` و `data/lessons/**.json` را کش داده می‌کند و `contentUrls` (`lib/lessons.mjs:43`) آزمون را نمی‌بیند؛ هر دو باید گسترش یابند. چکیده‌ها (`facts/`) خالی می‌مانند.

## ۴) مرحله‌ها (هر کدام یک چت/ZIP/نسخه)
برگشت: ZIP قبلی (طرح DB عوض نمی‌شود). پایه‌ی تست: `make build && make test && make lint` + `smoke.py`.
| # | کار | ریسک | تست افزوده |
|---|---|---|---|
| ۱ | چهار md به `docs/` + مسیر اسکریپت‌ها | خیلی کم | `validate.mjs` |
| ~~۲~~ | حذف شد (فایل آزمون) | — | — |
| ~~۳~~ | حذف شد (اتصال آزمون) | — | — |
| ۴ | سه فایل UI به `ui/` | متوسط | `v64.mjs`، `regress` |
| ۵ | شش فایل هسته به `core/` | متوسط | کل `e2e-all`، `agent`/`tools` |
| ۵-الف | پنج CSS ریشه به `styles/`: ترتیب بارگذاری حفظ شود، `url()`ها اصلاح شوند، استثنای صریح در قاعده‌ی `CLAUDE.md` و `style-check` | نامعلوم | تعیین در همان مرحله |
| ۵-ب | `facts-view.js` به `features/` | نامعلوم | تعیین در همان مرحله |
| ۶ | فیزیو ۱ به JSON | زیاد | برابری مدل (بند ۲) قبل از حذف js؛ پیشرفت ازپیش‌کاشته؛ `e2e-all` |

⚠️ (۴–۵، تأییدنشده): SW قدیمی با SWR ممکن است موقتاً کد تازه و کهنه را آمیخته کش کند؛ ارتقای آفلاین تست شود.

## ۵) باقی
- **خانه (حکم):** هیچ کدی `data-home-study/facts/quiz/chat` و `data-continue` نمی‌سازد؛ شنونده‌ها (`events.js:97–109,176`) مرده‌اند (`home.js:80` فقط `data-continue-route`). ✅ در V6.5.4.58 حذف شد.
- CHANGELOG گام ۶: مبنای `v65421` از ۱۵۰/۲ به ۱۴۹/۳ اصلاح شد (e2e اینجا اجرا نشد).
- باز: دو لمس سریع روی چیپ (`docs/history/13-plan-steps-5-7.md:47`، تأییدنشده)؛ importهای بی‌مصرف ✅ در V6.5.4.58 حذف شد؛ `harness.py:30–33` شکست `launch` را نمی‌گیرد (KNOWN-ISSUES:67).

## ۶) تشخیص و طرح روی V6.5.4.52 (فقط ثبت؛ اجرا نشده)

### الف) هشت FAIL در `tests/e2e/v6545.py` — حکم: **تست کهنه**، باگ برنامه نیست
اجرای بدون تغییر: ۱۱۰ PASS / ۸ FAIL.

**بند ۱۱ (۴ مورد).** خط دوم «اصطلاح Purkinje cell ← سلول پورکنژ» درست است (معنی فارسی، نه تعریف). تست فهرست نام‌ها را از `/tmp/py1.json` می‌خواند (خط ۹)؛ هیچ فایلی در مخزن آن را نمی‌سازد؛ نبودش = فهرست خالی = هر خط اصطلاح «بد». با ساختن فایل از `data/physio1.js`: ۱۱۴ PASS / ۴ FAIL.

**بند ۱۳ (۴ مورد).** اندازه: `.q-hit.on` ← `background-color: rgba(0, 0, 0, 0)` در هر چهار حالت. علت: حذف عمدی مستطیل رنگی در V6.5.4.16 (CHANGELOG، بند ۱۲؛ `styles/legacy/theme-v64.css:1327`). تست V6.5.4.5 به‌روز نشده است.

**کوچک‌ترین اصلاح (دو خط، فقط همین تست):**
1. بعد از `p = open_list(s, 'سلول')`: `DATA = p.evaluate("async()=>(await import('/data/physio1.js')).PHYSIO1")`
2. assert بند ۱۳: `any(x['on'] for x in g) and all(x['bg'] == 'rgba(0, 0, 0, 0)' for x in g)` با پیام «no highlight rectangle, pen line only».

آزموده در کپی موقت، بدون `/tmp/py1.json`: ۱۱۸ PASS / ۰ FAIL.
- `v6545.py` در `make e2e` و `e2e-all` نیست (`11-discrepancies.md` ردیف ۳)؛ برای همین کهنه ماند.
- بررسی «رنگ بعد از خط» اکنون فقط زمان کلاس `.on` را می‌سنجد، نه چیز دیدنی.
- اگر مرحله‌ی ۶ اجرا شود، اصلاح ۱ باید از JSON بخواند.

**✅ اجرا شد:** اصلاح تست و افزودن به `make e2e` (جزئیات: `docs/test-map/02-e2e-baselines.md`).

### ب) فیزیو ۱ — بازسنجی بند ۲ (تبدیل آزمایشی بیرون از پروژه)
- برابر: ۲۰۰ اصطلاح و ۱۹۱ چکیده با همان شناسه و ترتیب؛ `contentHash` همه؛ ۴۱ جلسه (کلید، `topicId`، اعضا)، وقتی نام مبحث‌ها از `data/topics.js` بیاید.
- فرق بدون تغییر کد: `terms` (۳ چکیده)، `metaHash` (۳)، `termsApproved` (۵)، `termsProposed` (۴؛ نشان «پیشنهادی» در `features/facts-view.js:191` گم می‌شود). در اصطلاح‌ها `section/factIds/topicId/topicN` (مدل JSON).
- نام بخشِ چکیده (`fact.section`) در این اجرا با نام مبحث‌های `data/topics.js` ساخته شد و فرقی گزارش نشد.

**اثبات حفظ پیشرفت (ترتیب اجرا در مرحله‌ی ۶):**
1. قبل از حذف js: اسکریپت برابری مدل و جلسه‌ها (قدیم در برابر JSON)؛ هر فرق = توقف.
2. IndexedDB واقعی: `vendor/dexie.min.js` لازم است (`make vendor`)؛ بدون آن تست‌ها شیم `localStorage` دارند. روی نسخه‌ی قدیم پیشرفت بکار (states، mastery، answers، factStates، factMastery، studied، openedInList، sessionStudy)، نسخه‌ی تازه را روی همان origin بالا بیاور، همه‌ی storeها را dump و ردیف‌به‌ردیف مقایسه کن.
3. `meta.termIdSignature` ثابت بماند (`physio1:PY1-T001:200`) و `preReKeyBackup` تازه ساخته نشود.
4. ارتقای آفلاین با Service Worker جداگانه.

وضعیت مرحله‌های ۲ تا ۴: **تأییدنشده** (اجرا نشده).

**ارزش/ریسک:** سود کاربر صفر؛ سود فقط یک‌دست‌شدن قالب است. هزینه: استثنای T02/T04 در اعتبارسنج، مبدل، چند خط `lesson-json.js`، مصرف‌کننده‌های فهرست بند ۲ و بررسی‌های کیفی خط تولید md. **پیشنهاد: تعویق** تا وقتی ویرایش محتوای فیزیو ۱ لازم شود.
