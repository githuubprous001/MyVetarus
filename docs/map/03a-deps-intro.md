# docs/map/03a-deps-intro — معیار و فهرست جدول‌های وابستگی
> **سابقه‌ی تحلیل (وضعیت: V6.5.4.64).** شماره‌خط‌ها و «فعلی»ها مربوط به زمان نوشتن‌اند؛ جای امروز: `index/app-index.md` و MAP.md §۲. importهایی که اینجا «بی‌مصرف مانده» گزارش شده‌اند در V6.5.4.58 حذف شدند.
> جزئیات MAP.md (بخش‌های قدیمی: ۳ (مقدمه)؛ خط‌های 150–178 از MAP.md پیش از اسلیم). فهرست: [MAP.md](../MAP.md)

## ۳) جدول وابستگی بخش‌های کاندیدای استخراج

> منبع اعداد: تحلیل توکنی بخش ۲ (⚠️ تقریبی). «ریسک» ارزیابی من بر پایه‌ی همین اعداد است و **تأییدنشده** تا قبل از فهرست‌برداری کامل همان مرحله (بخش ۸ دستورالعمل).

| بخش | صادرشده (استفاده‌ی بیرونی) | وابسته به | `let`/state مشترک | Listenerها | ریسک استخراج |
|---|---|---|---|---|---|
| Command Palette | ✅ **استخراج شد** (V6.5.4.23) ← `features/command-palette.js`؛ جدول تأییدشده در ۳٫۱ | — | `paletteFiltered/Index/Items` فقط داخلی ✅ | — | انجام شد |
| Onboarding | ✅ **استخراج شد** (V6.5.4.24) ← `features/onboarding.js`؛ جدول تأییدشده در ۳٫۲ | — | ندارد ✅ | — | انجام شد |
| Help | ✅ **استخراج شد** (V6.5.4.25) ← `features/help.js`؛ جدول تأییدشده در ۳٫۳ | — | ندارد ✅ | — | انجام شد |
| Charts | ✅ **استخراج شد** (V6.5.4.28) ← `features/charts.js`؛ جدول تأییدشده در ۳٫۷ | — | ندارد ✅ | — | انجام شد |
| Settings+Privacy | ✅ **استخراج شد** (V6.5.4.29) ← `features/settings.js`؛ جدول تأییدشده در ۳٫۸ | — | ندارد ✅ | — | انجام شد |
| Offline prep + Developer | ✅ **استخراج شد** (V6.5.4.39) ← `features/developer.js` | — | خصوصی ماژول یا ندارد | — | انجام شد |
| AI Chat (دو بلوک) | ✅ **استخراج شد** (V6.5.4.31) ← `features/ai-chat.js`؛ تحلیل در ۳٫۱۰ و جدول نهایی در ۳٫۱۲ | — | ندارد ✅ (`appState.chatFullscreen` روی همان شیء) | — | انجام شد |
| Stories | ✅ **استخراج شد** (V6.5.4.26) ← `features/stories.js`؛ جدول تأییدشده در ۳٫۴ | — | ندارد ✅ | — | انجام شد |
| Hard/Problem | ✅ **استخراج شد** (V6.5.4.27) ← `features/hard-problem.js`؛ جدول تأییدشده در ۳٫۵ | — | ندارد ✅ | — | انجام شد |
| Search | ✅ **استخراج شد** (V6.5.4.30) ← `features/search.js`؛ جدول تأییدشده در ۳٫۹ | — | `searchDebounceTimer` فقط داخلی ✅ | — | انجام شد |
| Persian Calendar | ✅ **استخراج شد** (V6.5.4.32) ← `features/persian-calendar.js`؛ جدول تأییدشده در ۳٫۱۴ | — | ندارد ✅ | — | انجام شد |
| All Courses | ✅ **استخراج شد** (V6.5.4.33) ← `features/all-courses.js`؛ جدول تأییدشده در ۳٫۱۵ | — | ندارد ✅ | — | انجام شد |
| Drawer + Bottom nav + Topbar | ✅ **استخراج شد** (V6.5.4.34) ← `features/shell-nav.js`؛ جدول تأییدشده در ۳٫۱۶؛ `drawerTrapRelease`/`setDrawerOpen` در app.js ماندند | — | ندارد ✅ | — | انجام شد |
| Export/Import | ✅ **استخراج شد** (V6.5.4.37) ← `features/export-import.js` | — | خصوصی ماژول یا ندارد | — | انجام شد |
| Update banner / Shortcuts / Migration (۴۱۴۵–۴۲۰۲) | **ردشد** (listener سطح ماژول در Shortcuts؛ جدول تأییدشده در ۳٫۶) | `show/hideUpdateBanner`, `runTermMigration` ← INIT | ۱۲ وابستگی | ~۲ (یکی سطح ماژول) | متوسط تا بالا |
| Render Dispatcher | ✅ **استخراج شد** (V6.5.4.47) ← `features/renderer.js` | — | خصوصی ماژول یا ندارد | — | انجام شد |
| Events | ✅ **استخراج شد** (V6.5.4.46) ← `features/events.js` | — | خصوصی ماژول یا ندارد | — | انجام شد |
| Flashcard actions + نمای اصطلاح | ✅ **استخراج شد** (V6.5.4.45، 42) ← `features/flashcard.js`، `features/term-full.js` | — | خصوصی ماژول یا ندارد | — | انجام شد |
| Quiz و Quiz logic | ✅ **استخراج شد** (V6.5.4.44، 43) ← `features/quiz.js`، `features/quiz-logic.js` | — | خصوصی ماژول یا ندارد | — | انجام شد |

سه `let` مشترک بین بخش‌ها ✅ (grep و شمارش توکنی تطابق دارد): `termFullEl`/`termFullBusy` (تعریف ۱۵۹۴ و ۱۶۱۹؛ استفاده‌ی بیرونی در `postRender` خط ۳۱۳۷) و `lastPageKey` (تعریف ۳۰۸۱؛ استفاده در ۴۱۳۶–۴۱۳۷). ۱۵ `let` دیگر فقط درون بخش خودشان‌اند (سه‌تای `palette*` در V6.5.4.23 با Palette به `features/command-palette.js` رفت؛ `searchDebounceTimer` در V6.5.4.30 با Search به `features/search.js` رفت؛ ۱۱ مورد دیگر در `app.js` ماند). فهرست کامل ۱۸ `let` (پیش از استخراج): `ttsVoice studyCache tipHideTimer activeWordEl termFullEl termFullBusy renderSeq pendingScroll lastPageKey searchDebounceTimer drawerTrapRelease modalTrapRelease timerHandle answerInFlight paletteFiltered paletteIndex paletteItems routeChanging`. **امروز:** `let`های گروه‌های استخراج‌شده خصوصی ماژول خودشان‌اند.


