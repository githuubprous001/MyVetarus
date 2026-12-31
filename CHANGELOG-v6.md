# CHANGELOG — از V6.2

## V6.5.4.82 — 2027-01-01 (مخفف، هدف‌گذاری، چیپ اصطلاح)
- مخفف دیگر «[object Object]» نیست؛ «کوتاه — کامل» نمایش داده می‌شود.
- هدف‌گذاری: «تعداد» و واحد («اصطلاح»/«چکیده») وسط عمودی کادر.
- چیپ اصطلاحِ پایین چکیده فقط پنجره‌ی کارت را باز می‌کند؛ صفحه همان چکیده‌ها می‌ماند.
- فایل‌ها: `app.js`، `features/facts-view.js`، `styles/legacy/theme-v64.css`، تست‌ها. اجرا: `make test`؛ `smoke,v64` روی Actions.

## V6.5.4.81 — 2026-12-31 (رفع FAILهای v64)
علت سه مورد اندازه‌ای: فونت داخلی Vazirmatn (V6.5.4.78)؛ بدون فونت هر سه سبز بودند.
- تیک «جلسه کامل شد»: ۱٫۱px بالاتر از مرکز متن بود؛ دوباره کمی پایین‌تر از متن است (`top: .1em`).
- ردیف چکیده‌ای که کلمه‌ی لاتین دارد ۵۴٫۸px می‌شد؛ `.ltr-run` دیگر ارتفاع خط را زیاد نمی‌کند.
- کادر عدد هدف: عدد ۴ رقمی ۷px بریده می‌شد (رقم هم‌عرضِ ورودی حذف شد)؛ کادر ۵۹ ← ۶۰٫۵px.
- «opened persisted after reload»: تست ناپایدار بود؛ با تأیید کاربر، بعد از reload اول منتظر رسم فهرست می‌ماند (شرط تست همان). بعد از این تغییر اجرا نشده.
- فایل‌ها: styles/legacy/{styles,theme-v64}.css، VERSION (و تولیدی‌ها). tests/e2e/v64.py (فقط انتظار مورد ۷).
- تست مرورگری (پیش از تغییر مورد ۷): smoke، v64، v65480، v65412، v65413، v65415، v65417، v65418، v6548، v6549، v654522.
- مورد ۲۳ چک‌لیست (فقط مستندات؛ نسخه عوض نشد): ورودی‌های قدیمی‌تر از ده نسخه‌ی آخر به `docs/history/CHANGELOG-v6-archive.md` رفت. فایل‌ها: `CHANGELOG-v6.md`، آرشیو، `CLAUDE.md`، `docs/map/01-files.md`. تست مرورگری: اجرا نشد.

- آماده‌سازی GitHub (فقط مستندات): `AGENTS.md` و `docs/HANDOFF.md` تازه؛ `docs/map/01-files.md`؛ `docs/TASKS.md` (فهرست کارها). تست مرورگری: اجرا نشد.

## V6.5.4.80 — 2026-12-31 (فاز ۵: موارد ۳۹ تا ۴۱)
- ۳۹: صفحه‌ی پروفایل پر شد: ویرایش نام نمایشی و پیوند به هدف‌گذاری، پیشرفت و تنظیمات.
- ۴۰: «4-MP» در کارت علمی، چکیده‌ها و جستجو یک تکه‌ی چپ‌به‌راست است.
- ۴۱: در آزمون چندگزینه‌ای، پاسخ درست زیر ۳ ثانیه «خوب» ثبت می‌شود؛ پاسخ تایپی مثل قبل.
- فایل‌ها: features/{profile,renderer,quiz-logic,facts-view}.js، styles/features/profile.css، app.js، ui/home.js، core/srs.js، content/search.js، data/daily-knowledge.js، index.html، tests/ux-phase5.mjs، tests/e2e/v65480.py، Makefile، VERSION.
- تست مرورگری: v65480، smoke، v65479، v65417، v65477، v654522 قبول؛ v64 هفت FAIL دارد که عیناً روی V6.5.4.79 دست‌نخورده هم هست.

## V6.5.4.79 — 2026-12-31 (رفع بیرون‌زدن متن کارت درس)
- «همه درس‌ها» تا عرض ۷۰۰px یک‌ستونه شد؛ اندازه‌ی متن، آیکون و دونات تغییر نکرد.
- فایل‌ها: styles/legacy/theme-v62-complete.css، tests/e2e/v65479.py، Makefile
- تست مرورگری: v65479، smoke.

## V6.5.4.78 — 2026-12-31 (فاز ۵: موارد ۳۶ تا ۳۸)
- ۳۶: فونت Vazirmatn داخل برنامه و پیش‌کش.
- ۳۷: برچسب نوار پایین ۱۲px؛ دکمه‌های ۳۸px ← ۴۸px؛ عنوان نوار بالا h1.
- ۳۸: دکمه‌ی چت از روی محتوا به نوار بالا منتقل شد.
- فایل‌ها: fonts/*، index.html، sw.js، scripts/build-precache.mjs، features/shell-nav.js، styles/legacy/{styles,theme-v62,theme-v62-complete}.css
- تست مرورگری: smoke، v65411، v65465.

## V6.5.4.77 — 2026-12-30 (فاز ۴ چک‌لیست: مورد ۳۲)

- `_headers` (تولیدی، `scripts/build-headers.mjs`): هدرهای امنیتی اجرایی و CSP **فقط گزارشی** با هش اسکریپت‌های درون‌خطی.
- Worker: `POST /api/csp-report` فقط لاگ می‌کند (بدون ذخیره)؛ `observability` روشن؛ پاسخ‌های API هدر `nosniff` دارند.
- اجرایی‌کردن CSP (بعد از دیدن گزارش‌ها): در `build-headers.mjs` نام هدر عوض و `frame-ancestors 'none'` اضافه شود. با هر تغییر `_headers` باید `VERSION` هم بالا برود تا کش Service Worker تازه شود.
- فایل‌ها: `_headers`، `scripts/build-headers.mjs`، `worker/{src/index.js,wrangler.toml}`، `tests/{validate,worker}.mjs`، `tests/e2e/v65477.py`، `Makefile`، `.github/workflows/ci.yml`، `CLAUDE.md`، `VERSION`.
- تست مرورگری اجراشده: `smoke.py`، `v65453.py`، `v65454.py`، `v65477.py`.

## V6.5.4.76 — 2026-12-30 (فاز ۳ چک‌لیست: موردهای ۲۷، ۲۸، ۲۹)

- ۲۷: سقف حجم بدنه برای `/api/chat`، `/api/reports`، `/api/events`؛ حذف کاربر با trigger همه‌ی جدول‌ها را پاک می‌کند؛ پاک‌سازی روزانه (مصرف و رویداد ۹۰ روز، گزارش ۳۶۵ روز، شمارنده‌ی نرخ ۲ روز) و یک خط در صفحه‌ی حریم.
- ۲۸: برای هر سؤال فقط ابزارهای مرتبط فرستاده می‌شود؛ سؤال‌های کاملاً ساده (سخت‌ها، مشکل‌دارها، پیشرفت، مرور امروز) محلی و بدون مصرف توکن جواب می‌گیرند. «پیشرفت» محلی حالا از کل اصطلاح‌های درس حساب می‌شود.
- ۲۹: علامت‌زدن اصطلاح ناموجود دیگر رکورد نمی‌سازد (هر سه ابزار اصطلاح). تست `v65467.py` از یک اصطلاح ناموجود استفاده می‌کرد و اصلاح شد.
- فایل‌ها: `features/ai-chat.js`، `features/settings.js`، `core/ai-client.js`، `core/agent-tools.js`، `worker/{src/index.js,schema.sql,wrangler.toml,README.md}`، `tests/{agent,worker}.mjs`، `tests/e2e/{smoke,v65467,v65476}.py`، `Makefile`، `VERSION`.
- تست مرورگری اجراشده: `smoke.py`، `v65465.py`، `v65467.py`، `v65469.py`، `v65476.py`.

## V6.5.4.75 — 2026-12-30 (فاز ۳ چک‌لیست: موردهای ۲۴، ۲۵، ۲۶)

- ۲۴: در حالت توکن وِت، برنامه درخواست را زیر سقف سرور نگه می‌دارد (`fitMessages`): اول تاریخچه‌ی قدیمی حذف و بعد خروجی ابزارها کوتاه می‌شود. حالت کلید شخصی تغییری نکرده.
- ۲۵: Worker توکن را پیش از تماس رزرو می‌کند (روزانه و ماهانه) و بعد با مقدار واقعی جایگزین می‌کند؛ ساختار D1 تغییری نکرده.
- ۲۶: پرامپت سیستم و ابزارها را خود Worker می‌گذارد؛ `system` و تعریف ابزارِ کلاینت دور ریخته می‌شود.
- فایل‌ها: `core/ai-client.js`، `features/ai-chat.js`، `features/events.js`، `worker/src/index.js`، `worker/README.md`، `tests/agent.mjs`، `tests/worker.mjs`، `tests/e2e/smoke.py`، `VERSION`.
- تست مرورگری اجراشده: `smoke.py`.

## V6.5.4.74 — 2026-12-30 (تاریخ ساخت خودکار)

- `APP_BUILD` هم در `core/version.js` تولید می‌شود. تاریخ فقط با عوض‌شدن `VERSION` تازه می‌شود تا `make build` دوباره (مثلاً در CI) فایل را تغییر ندهد.
- فایل‌ها: `VERSION`، `scripts/build-version.mjs`، `core/version.js`، `app.js`، `tests/v64.mjs`.
- تست مرورگری اجراشده: `smoke.py`.

## V6.5.4.73 — 2026-12-30 (فاز ۲ چک‌لیست: مورد ۲۲)

- شماره‌ی نسخه فقط در فایل `VERSION` نوشته می‌شود؛ `make build` از روی آن `core/version.js` را می‌سازد و `app.js` آن را import می‌کند.
- شماره‌ی نسخه از سرآیند `sw.js`، عنوان `README.md` و عنوان این فایل برداشته شد. تنها نوشته‌ی دستیِ دیگر، عنوان ورودی همین CHANGELOG است که تست آن را با `VERSION` مقایسه می‌کند.
- پنج خط تست نسخه در `tests/v64.mjs` با یک تست بدون شماره‌ی ثابت جایگزین شد. CI تغییرنکردن `core/version.js` بعد از build را هم بررسی می‌کند.
- فایل‌ها: `VERSION`، `scripts/build-version.mjs`، `core/version.js`، `app.js`، `sw.js`، `README.md`، `Makefile`، `.github/workflows/ci.yml`، `tests/v64.mjs`، `CLAUDE.md`، `docs/MAP.md`.
- تست مرورگری اجراشده: `smoke.py`، `v65453.py`، `v65454.py`.

## V6.5.4.72 — 2026-12-30 (فاز ۲ چک‌لیست: مورد ۲۱ — بخش اول)

- `ESLint` برای متغیرهای تعریف‌نشده (خطا) و بلااستفاده (هشدار، سقف ۱۷): `scripts/eslint.config.mjs`، `make eslint`، مرحله‌ی تازه در CI. بسته‌ای به پروژه اضافه نشد (`npx` با نسخه‌ی ثابت ۹.۳۹.۴؛ اینترنت لازم است). متغیر تعریف‌نشده‌ای در کد پیدا نشد.
- چهار تست متنی در `tests/v64.mjs` رفتاری شدند: کش Service Worker، حفظ اسکرول در `render`، کلیک دوباره‌ی تاس/کتاب، دراپ‌داون‌های زنجیره‌ای آزمون. ابزارشان: `tests/lib/behave.mjs`. هر کدام با خراب‌کردن موقت کد قرمز شد.
- مانده از مورد ۲۱: بقیه‌ی تست‌های وابسته به متن کد (از جمله تست‌های CSS که رفتاری‌شدنشان مرورگر می‌خواهد).
- فایل‌ها: `Makefile`، `.github/workflows/ci.yml`، `scripts/eslint.config.mjs`، `tests/v64.mjs` (چهار تست و پنج خط نسخه)، `tests/lib/behave.mjs`، `CLAUDE.md`، مستندات. برنامه فقط شماره‌ی نسخه عوض شد.
- تست مرورگری اجراشده: `smoke.py`. CI روی GitHub و e2eهای دیگر اجرا نشده‌اند.

> نسخه‌های قدیمی‌تر (V6.5.4.71 و پیش از آن): `docs/history/CHANGELOG-v6-archive.md`
