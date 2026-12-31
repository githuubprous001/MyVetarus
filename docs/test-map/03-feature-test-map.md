# docs/test-map/03-feature-test-map — نگاشت قابلیت ← تست
> جزئیات TEST-MAP.md (بخش‌های قدیمی: ۴؛ خط‌های 128–163 از TEST-MAP.md پیش از اسلیم). متن زیر بدون هیچ تغییری جابه‌جا شده است. فهرست: [TEST-MAP.md](../TEST-MAP.md)

## ۴) نگاشت قابلیت ← تست

> شمارش‌ها: عنوان `t(...)` در `v64.mjs` با کلیدواژه (تقریبی، ⚠️؛ یک تست ممکن است در چند ردیف بیاید).
> e2e: هر فایل `vXXXX.py` فقط بخش‌های همان نسخه را می‌سنجد (از docstring) ✅.

| قابلیت | تست‌های واحد/ایستا | e2e | اجرای سریع |
|---|---|---|---|
| ساخت/لینت محتوا (md→facts، lock، manifest) | `parser`, `validate`, `lessons-json` | — | `make lint` |
| بارگذاری درس (قدیمی + JSON)، مبحث‌ها، hash | `loader`, `lessons-json` | `smoke.py` (hidden) | `node tests/lessons-json.mjs` |
| مطالعه‌ی یکتا، پیشرفت، جلسه، شمارش | `v64.mjs` (≈۳ تست «یکتا/شمارش» + بخش‌های مطالعه) | `v64.py` | `node tests/v64.mjs` |
| فلش‌کارت اصطلاح/چکیده | `v64.mjs` (≈۲۳ «فلش»؛ برش `renderListView` از `readFlashcard()` — V6.5.4.45)، `view-smoke` | `v64.py`، `v6547.py` (جهت فلش‌ها)، `v6545.py`، `v65414.py` | |
| آزمون: گیت ۱/۲/۳ و دوطرفه | `v64.mjs` (≈۱۴ «آزمون/گیت») | `v65410.py` (آزمون‌ها)، `v65411.py` (صفحه‌ی شروع آزمون)، `quiz-model.mjs` (کمکی e2e) | `python3 tests/e2e/v65410.py` |
| فهرست و رابط چکیده‌ها، Sheet، چیپ اصطلاح، پیوندها | `v64.mjs` (≈۴۳ «چکیده/پنجره»)، `view-smoke`، `verify-ui-coverage` | `smoke.py`، `v6545.py`، `v65413.py`، `v65415–v65421.py` | |
| خانه، آمار، هدف‌گذاری (صفحه‌ی خانه: `features/home.js`) | `v64.mjs` (≈۱۴؛ کارت «ادامه مطالعه»: `:986`) | `v64.py`، `v65412.py` (هدف‌گذاری)، `v6548.py`، `v6549.py` | در V6.5.4.35 علاوه بر این با سناریوی مقایسه‌ی قدیم/جدید (چهار حالت: بدون پیشرفت، با «ادامه مطالعه»، با مرورهای موعددار اصطلاح/چکیده، با بنر پشتیبان؛ دسکتاپ و موبایل؛ کلیک تک‌تک کنترل‌های صفحه؛ ۰ خطای کنسول) پوشش داده شد؛ کنترل منفی مقایسه تفاوت را گرفت |
| صفحه‌ی «پیشرفت من» (`features/progress.js`) | `verify-ui-coverage` (نام کلاس‌های `progress-block`، `stat-card`، `calendar-widget`، `mastery-overview`)؛ هیچ تست متنی رشته‌ای از داخل بلوک نمی‌خواند (grep ← ۰) | هیچ e2e اختصاصی؛ مسیر `#progress` را `smoke.py` و حلقه‌ی صفحه‌های `v64.py:237` فقط باز می‌کنند ← در V6.5.4.36 با سناریوی مقایسه‌ی قدیم/جدید (بدون داده و با داده‌ی واقعی: رگه ۳ روز، ۴ روز فعال، ۵ مرور موعد، دستاورد ۴/۷، دقت ۶۷٪، هر پنج سطح تسلط؛ تم تیره و روشن؛ دسکتاپ و موبایل؛ کلیک هر ۸ کنترل صفحه؛ ۰ خطای کنسول) پوشش داده شد؛ کنترل منفی مقایسه تفاوت را گرفت | — |
| جستجو (یکپارچه + نتایج؛ `features/search.js`) | `tools.mjs`، `v64.mjs` (≈۵) | `v64.py`، `v6545.py`، `v65420.py` (جستجوی لیست چکیده و Palette)؛ **صفحه‌ی `#/search/<درس>` را هیچ e2e مستقیم نمی‌سنجد** ← در V6.5.4.30 با سناریوی مقایسه‌ی قدیم/جدید (بیرون از پروژه) پوشش داده شد؛ در صورت نیاز e2e دائمی بعداً اضافه شود | |
| Command Palette (`features/command-palette.js`) | `verify-ui-coverage` (مؤلفه‌ها)، `v64.mjs` (≈۱؛ CSS و `focus()`) | `smoke.py` مورد ۱۸ (Ctrl+K ← چکیده ← Sheet) ✅ (اصلاح ادعای قبلی «e2e پیدا نشد»)؛ فقط همین یک مسیر پالت را می‌سنجد | `make e2e-all E2E_ARGS="--only smoke"` |
| AI chat / agent / Worker (چت، حالت AI، ابزارها، پنل؛ `features/ai-chat.js`) | `agent`, `tools`, `worker`، `v64.mjs` (۵ خط نسخه) | `smoke.py` موارد ۱۱–۱۷ (توکن، ابزار `search_content`، ۴۲۹ + پاسخ محلی، outbox، راهنمای راه‌اندازی)؛ **پنل تمام‌صفحه، `use_history`، دکمه‌های سریع، ابزارهای تأییدی و مسیرهای خطا را هیچ e2e دائمی نمی‌سنجد** ← در V6.5.4.31 با سناریوی مقایسه‌ی قدیم/جدید (بیرون از پروژه، ۴۶ مرحله، `route` شبیه‌سازی‌شده) پوشش داده شد | `node --no-warnings tests/worker.mjs` ؛ `make e2e-all E2E_ARGS="--only smoke"` |
| تقویم شمسی صفحه‌ی پیشرفت (`features/persian-calendar.js`) | `verify-ui-coverage` (فقط نام کلاس `calendar-widget`) | — (هیچ e2e تقویم را نمی‌سنجد) ← در V6.5.4.32 با سناریوی مقایسه‌ی قدیم/جدید (۲۰ تاریخ با ساعت ساختگی، بیرون از پروژه) پوشش داده شد | — |
| صفحه‌ی همه‌ی درس‌ها (`features/all-courses.js`) | `v64.mjs:926` (کارت سه نما؛ **برش متن با `indexOf`**، بخش ۵) | `smoke.py` فقط مسیر را باز نمی‌کند؛ هیچ e2e مستقیم ← در V6.5.4.33 با سناریوی مقایسه‌ی قدیم/جدید (صفر و پیشرفت واقعی، کلیک/Enter/Space کارت، دسکتاپ و موبایل) پوشش داده شد | — |
| کشو، نوار بالا و منوی پایین (`features/shell-nav.js`) | `v64.mjs:1482`، `:1611`، `:1618` (برش متن با `indexOf`؛ بخش ۵) | `smoke.py` فقط غیرمستقیم (همبرگر، راهنما)؛ هیچ e2e مستقیم ← در V6.5.4.34 با سناریوی مقایسه‌ی قدیم/جدید (۱۰ صفحه شامل حالت درس، همبرگر/overlay، تم، TTS، جمع‌کردن، آکاردئون، لینک‌ها، تب‌ها، حالت تمرکز، نشان آفلاین؛ دسکتاپ و موبایل) پوشش داده شد | — |
| تنظیمات، حریم خصوصی (`features/settings.js`)، Developer (`features/developer.js`) | `verify-ui-coverage`, `v64.mjs` (≈۱؛ در `:936` فقط نام مسیر `'developer'`)؛ هیچ تست متنی رشته‌ای از بلوک Developer نمی‌خواند (grep ← ۰) | `smoke.py` (راهنما ؟، پشتیبان)؛ در V6.5.4.39 با سناریوی مقایسه‌ی قدیم/جدید (بیرون از پروژه) پوشش داده شد | |
| پشتیبان/بازیابی (`features/export-import.js`) | `run.mjs` (E8، اتمی)؛ هیچ تست متنی رشته‌ای از بلوک نمی‌خواند (grep ← ۰) | `smoke.py` (#۲۲: `#exportJson`، `#importFile`) | `node tests/run.mjs`. در V6.5.4.37 علاوه بر این با سناریوی مقایسه‌ی قدیم/جدید (۷ گام × دسکتاپ و موبایل: خروجی JSON؛ Excel بدون کتابخانه و با کتابخانه‌ی جعلیِ ردیاب برای هر ۱۴ استفاده‌ی `XLSX`؛ ورودی معتبر با دیالوگ تأیید و پشتیبان خودکار `vet-pre-import`؛ ورودی لغوشده؛ JSON خراب؛ ساختار نامعتبر — مقایسه‌ی پیام‌ها، فایل‌های دانلودی و وضعیت کامل پایگاه‌داده؛ ۰ خطای کنسول) پوشش داده شد؛ کنترل منفی مقایسه تفاوت را گرفت |
| کارت اصطلاح (`features/card.js`: `renderCard`) | `v64.mjs:1139` (**برش متن؛ در V6.5.4.38 به `readSource('features/card.js')` رفت**، بخش ۵)، `verify-ui-coverage` (نام کلاس‌ها) | `smoke.py`، `v64.py` (۲۷ مورد کلاس/انتخابگر کارت)، `v65414/15/16/18/19/21.py`، `v654522.py` ← در V6.5.4.38 با سناریوی مقایسه‌ی قدیم/جدید (۱۷ اسنپ‌شات، دسکتاپ و موبایل) پوشش داده شد | `node tests/v64.mjs` |
| نوار جلسه‌ها (`features/session-bar.js`: `renderSessionBar`، `refreshSessionBar`، `bindSessionBarEvents`) | `v64.mjs:308` (برش `indexOf` بین دو تابعِ هر دو در ماژول؛ **بدون تغییر**)، `v64.mjs:965` (**در V6.5.4.41 به `readSessionBar()` رفت**؛ برش از `function bindSessionBarEvents()` تا `  return { renderSessionBar`)، `:969` (`includes` روی `readApp()`) | `smoke.py`، `v64.py`، `v65414/15/16/18/19/21.py`، `v6547.py` ← در V6.5.4.41 با سناریوی مقایسه‌ی قدیم/جدید (بیرون از پروژه؛ رندر، تاس/کتاب، کلیک/Enter/Space، درصد گیت، حلقه‌ی مطالعه‌شده، یک کلیک = یک ناوبری؛ دسکتاپ و موبایل) پوشش داده شد | `node tests/v64.mjs` |
| پنجره‌ی کارت کامل اصطلاح (`features/term-full.js`: `openTermFull`، `closeTermFull`، `isTermFullFor`) | `v64.mjs:1143` (**در V6.5.4.42 عوض شد**؛ برش از `async function openTermFull` تا `  return { openTermFull` در `readTermFull()` + برش `showTermInList`←`renderStudyEndScreen` در `app.js`)، `:1746` (**عوض شد**؛ `isTermFullFor(pend)` در `postRender` + متن دقیق `isTermFullFor` در ماژول)، `:540` (**عوض شد**؛ فقط assertion وجود لنگر بنر در `app.js`)، `:1147` و `:1747` بدون تغییر | `smoke.py`، `v64.py`، `v65414/15/16/18/19/21.py`، `v6547.py` ← با سناریوی مقایسه‌ی قدیم/جدید (بیرون از پروژه؛ ۴۰ مشاهده در دسکتاپ و موبایل: باز/بستن، بلندگو و بستن زودهنگام، کشوی «سخت»، «مرتبط»، دوباره‌بازکردن، کلیک بیرون، چیپ چکیده با و بدون تأخیر DB، تغییر مسیر) و ۶ جهش (همه دیده شدند) | `node tests/v64.mjs` |
| منطق آزمون (`features/quiz-logic.js`: `startQuiz`، `finalizeSession`، `recordAnswer`، `paintAnswerUi`، `quizElapsed`، `endCurrentQuiz`، `exitCurrentQuiz`، `cancelCurrentQuiz`، `clearSession`) | `v64.mjs` ۱۵۹۵–۱۶۰۹ و بقیه (از `readApp()`؛ **در V6.5.4.43 بدون تغییر**)؛ e2e: `v6546`، `v65410`، `v65411`، `v654522` | بدون تغییر؛ ورودی `quiz-logic` در `tests/lib/source.mjs` |
| آفلاین / SW / precache | `regress`, `lessons-json` (می‌خواند `sw.js`) | `smoke.py` (آفلاین-منطق) | |
| «بدون پرش به بالا» + focus | `v64.mjs` (≈۷؛ `docs/RULES-NO-SCROLL-JUMP.md`) | `v654522.py` (همه‌ی مسیرها) | `python3 tests/e2e/v654522.py` |
| ارقام فارسی | `v64.mjs` (≈۳)، `parser` | `v64.py` | |
| CSS/تم تیره و روشن | `v64.mjs` (≈۱۳ + می‌خواند ۵ CSS)، `verify-ui-coverage` (فقط وجود کلاس) | همه‌ی e2eها در دو تم | |
| منوی همبرگری | — | `v6546.py` (**در Makefile نیست**) | `python3 tests/e2e/v6546.py` |
| صفحه‌های V6.5.4.4 (لیست چکیده + پنجره) | — | `v6544.py` (**در Makefile نیست**) | |
| رویدادها (`features/events.js`) | `v64.mjs` (`speakTextFor`) | همه‌ی e2eها | `make e2e-all` |
| هماهنگی نسخه | `v64.mjs` خطوط ۴۸۳–۴۸۸ | — | |

**تست‌های چندقابلیتی (اول اجرا شوند):** `tests/v64.mjs` (۱۷۸ تست روی ده‌ها قابلیت)، `scripts/verify-ui-coverage.mjs`، `tests/lessons-json.mjs` (می‌خواند `app.js`, `sw.js`, `theme-v64.css`, `data/courses.js`, `worker/src/index.js`).

---

> رندر و مسیر (`features/renderer.js`، V6.5.4.47): `v64.mjs` (اسکرول V6.5.4.22 و regex `render`)، `tests/e2e/smoke.py`، `v64.py`.
