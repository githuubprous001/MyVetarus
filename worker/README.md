# Worker وِت — استقرار و عملیات

> کد و SQL با SQLite واقعی و Mistral ساختگی تست شده‌اند (`node --no-warnings tests/worker.mjs`)؛ **روی Cloudflare واقعی هنوز اجرا نشده**. بعد از استقرار، بخش «تست دودی» پایین را اجرا کن.

## استقرار (یک‌بار)
```bash
cd worker
npx wrangler login
npx wrangler d1 create vet-db            # database_id را در wrangler.toml بگذار
npx wrangler d1 execute vet-db --remote --file=schema.sql
npx wrangler secret put MISTRAL_API_KEY  # کلید فقط اینجا؛ هرگز در فایل
npx wrangler secret put ADMIN_TOKEN      # برای admin.html (اختیاری ولی توصیه‌شده)
npx wrangler deploy
```
- اگر PWA و Worker روی یک دامنه‌اند (Pages + route `/api/*`): `ALLOWED_ORIGIN` خالی بماند.
- دامنه‌ی جدا: `ALLOWED_ORIGIN = "https://دامنه‌ی-اپ"` را در `[vars]` بگذار.

## توکن بتا
```bash
node scripts/mint-token.mjs "نام یا برچسب" --req 60 --tokens 50000 [--university X]   # دستور wrangler را چاپ می‌کند
```
- فقط **هش** در D1 می‌رود؛ توکن خام را همان لحظه برای کاربر بفرست (دوباره قابل‌بازیابی نیست).
- **ابطال:** `wrangler d1 execute vet-db --remote --command "UPDATE users SET disabled=1 WHERE id='…'"` (کاربر ۴۰۳ می‌گیرد).
- **چرخش:** توکن جدید بساز، قدیمی را disabled کن.
- **حذف داده‌ی کاربر (درخواست او):** `wrangler d1 execute vet-db --remote --command "DELETE FROM users WHERE id='…'"` — trigger داخل `schema.sql` بقیه‌ی جدول‌ها را هم پاک می‌کند. اگر D1 را قبلاً ساخته‌ای، `schema.sql` را دوباره اجرا کن.

## مدت نگهداری داده
| داده | مدت |
|---|---|
| مصرف روزانه (`usage_daily`) و رویدادها (`events`) | ۹۰ روز |
| گزارش خطا (`reports`) | ۳۶۵ روز |
| شمارنده‌ی نرخ (`rate_window`) | ۲ روز |
| حساب (`users`) و `votes` | تا حذف کاربر |
| جمع ماهانه (`usage_monthly`، بی‌نام) | همیشه |

پاک‌سازی هر روز خودکار اجرا می‌شود (`[triggers]` در `wrangler.toml`). پشتیبان‌های D1 را بیش از ۹۰ روز نگه ندار، وگرنه داده‌ی حذف‌شده در آن‌ها می‌ماند.

## مصرف و گزارش‌ها
- صفحه‌ی `admin.html` (روی همان سایت؛ `noindex`) + `ADMIN_TOKEN`: مصرف ۷ روز، پرمصرف‌ها، سقف ماهانه، گزارش‌های باز و «نیازمند بازبینی».
- یا SQL مستقیم: `SELECT * FROM reports_needs_review;` ، `SELECT day, SUM(requests), SUM(prompt_tokens+completion_tokens) FROM usage_daily GROUP BY day;`

## کنترل هزینه
- **kill switch:** `AI_ENABLED="false"` در `[vars]` + `wrangler deploy` → همه‌ی `/api/chat` ۵۰۳ (کلاینت پیام فارسی و پاسخ محلی نشان می‌دهد). فوری‌تر: حذف Secret با `wrangler secret delete MISTRAL_API_KEY`.
- **سقف سراسری ماهانه:** `MONTHLY_TOKEN_CAP` (توکن). بعد از رسیدن، `budget_exhausted` تا ماه بعد. هشدار ۸۰٪ در `admin.html` زرد می‌شود.
- **سقف کاربر:** `daily_req_limit` / `daily_token_limit` در جدول `users` (پیش‌فرض ۶۰ درخواست و ۵۰٬۰۰۰ توکن). توکن هر درخواست پیش از تماس رزرو و بعد با مقدار واقعی جایگزین می‌شود؛ پس درخواست‌های هم‌زمان سقف را دور نمی‌زنند و فقط آخرین درخواستِ پذیرفته‌شده می‌تواند کمی از سقف رد شود.
- **سیاست سمت سرور:** پرامپت سیستم و ابزارها از `core/ai-client.js` و `core/agent-tools.js` داخل Worker باندل می‌شوند؛ پیام `system` و تعریف ابزارِ کلاینت دور ریخته می‌شود. برای هر سؤال فقط ابزارهای مرتبط فرستاده می‌شود (`toolsForMessages`).
- **سقف حجم بدنه:** چت ۱۲۸ KB، گزارش ۱۶ KB، رویداد ۶۴ KB (`BODY_LIMITS`)؛ بیشتر ← ۴۱۳. بعد از تغییر این دو فایل `wrangler deploy` لازم است.
- **مدل:** `DEFAULT_MODEL` / `ALLOWED_MODELS` / `MODEL_FALLBACKS` — برای تغییر مدل کد کلاینت لازم نیست.

## پشتیبان D1
```bash
bash scripts/backup-d1.sh            # wrangler d1 export → backups/vet-db-YYYY-MM-DD.sql  (هفتگی؛ پوشه را خارج از مخزن نگه دار)
```

## تست دودی بعد از استقرار
1. `curl https://…/api/health` → `{"ok":true,"ai":true}`
2. توکن آزمایشی بساز؛ `curl -H "Authorization: Bearer TOKEN" https://…/api/me`
3. از تنظیمات اپ توکن را ذخیره کن؛ یک سؤال ساده در چت؛ `usage_daily` را ببین.
4. ۳۱ درخواست پشت‌سرهم → `rate_limited`؛ توکن غلط → ۴۰۱.
5. **تست واقعی هم‌زمانی روی D1** (تست‌های محلی SQLite تک‌پردازه‌اند): ۵۰ درخواست موازی با `hey`/`ab` با توکن سقف ۲۵ → دقیقاً ۲۵ موفق.
6. `wrangler tail` را باز کن و ببین هیچ متن چتی لاگ نمی‌شود.
