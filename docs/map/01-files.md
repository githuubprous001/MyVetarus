# docs/map/01-files — فایل‌ها و مسئولیت‌ها
> جزئیات MAP.md §۱. فهرست: [MAP.md](../MAP.md)

## ریشه

| فایل | مسئولیت |
|---|---|
| `index.html` | پوسته؛ ۵ CSS در `styles/legacy/` (`styles` ← `theme-v62` ← `theme-v62-complete` ← `theme-v64` ← `theme-v646-light`)، بعد بلوک `styles:begin…end`؛ `vendor/dexie.min.js`؛ بارگذار تنبل XLSX (`__ensureXLSX`)؛ `app.js` فقط اگر Dexie باشد بارگذاری می‌شود |
| `app.js` | نقطه‌ی ورود ES Module: وضعیت، کمک‌تابع‌ها و لایه‌ی داده، مطالعه و درس، اتصال ماژول‌ها (`createX`)، `init`؛ بخش‌ها: `index/app-index.md` |
| `admin.html` | داشبورد مدیر Worker (`/api/admin/summary`؛ توکن مدیر) |
| `sw.js` | Service Worker؛ **بلوک `/*PRECACHE:START*/…/*PRECACHE:END*/` تولیدی است**؛ باقی دستی (کامنت نسخه در خط ۲) |
| `server.py` | سرور استاتیک محلی (پورت 8008) |
| `manifest.json`, `icons/`, `assets/`, `vendor/` | PWA، آیکون، تصویر، Dexie (`vendor/xlsx.full.min.js` اختیاری است و در بسته نیست) |
| `VERSION`, `CHANGELOG-v6.md`, `README.md`, `AGENTS.md` (روند کار)، `CLAUDE.md` (قوانین فنی)، `Makefile`, `content-lock.json` | نسخه، تاریخچه، مستندات، قوانین، ساخت، قفل محتوا (تولیدی) |

## پوشه‌ها

| پوشه | محتوا |
|---|---|
| `core/` | `db` (Dexie)، `router`، `srs`، `fact-srs`، `study-store`، `progress`، `backup`، `ai-client`، `agent-tools`، `answer-eval`، `migrate-v7`، `term-keys`، `liquid`، `liquid-wave`، `fa-digits`، `periods`، `hash`، `course-art`، `version.js` (تولیدی) |
| `content/` | `loader`، `lesson-json`، `catalog`، `topics`، `search` |
| `ui/` | `home`، `stats`، `course-window`، `shared`، `back-to-links`، `overlay-back`، `a11y`، `markdown`، `svg-icons` |
| `features/` | ماژول‌های `createX(ctx)`؛ فهرست و خروجی‌ها: MAP.md §۲. برای تست‌ها: `tests/lib/source.mjs` ← `APP_MODULES` |
| `styles/` | `legacy/` پنج CSS قدیمی (ترتیب بارگذاری بخشی از ظاهر است)؛ `tokens.css`؛ `features/` (`profile.css`) و `shared/` (فعلاً خالی) برای CSS تازه |
| `data/` | `courses.js`، `lessons/<id>/`، `exams/<id>/{terms,facts}/` (فقط `.gitkeep`؛ بی‌خواننده)، `general-dict.js`، `topics.js`، `daily-knowledge.js`؛ تولیدی: `content-manifest.js`، `precache.json` |
| `scripts/` | ساخت و لینت محتوا، precache، `make-index`، `style-check`، `content-lock` |
| `tests/` | تست‌های Node (`*.mjs`)، `e2e/` (Playwright پایتونی؛ `run_all.py`)، `lib/`، `fixtures/` |
| `.github/workflows/ci.yml` | CI: push فقط بررسی سریع؛ تست مرورگری فقط دستی |
| `worker/` | Cloudflare Worker — تست: `tests/worker.mjs` |
| `docs/` | `HANDOFF.md`، `TASKS.md`، `MAP.md` و `map/`، `TEST-MAP.md` و `test-map/`، `history/` (فقط سابقه؛ از جمله `CHANGELOG-v6-archive.md`) و سندهای راهنما |
