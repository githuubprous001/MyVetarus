# docs/map/08-10-generated-tests-exams — فایل‌های تولیدی، اشاره‌ی نقشه‌ی تست، data/exams
> جزئیات MAP.md (بخش‌های قدیمی: ۸ و ۹ و ۱۰؛ خط‌های 639–668 از MAP.md پیش از اسلیم). فهرست: [MAP.md](../MAP.md)

## ۸) فایل‌های تولیدی (دستی ویرایش نشوند) ✅

مبنا: `Makefile`، سرآیند فایل‌ها، و **اجرای `make build` در کپی موقت: هیچ فایلی تغییر نکرد** (ساخت پایدار است).

| فایل | تولیدکننده | یادداشت |
|---|---|---|
| `data/<sub>.facts.js` (فقط درس‌های md؛ از V6.5.4.55 هیچ درسی) | `scripts/build-facts.mjs` (از `content/<sub>/*.md`؛ با `scripts/build-all.mjs`) | فیزیو ۱ دیگر تولیدی نیست؛ منبعش `data/lessons/physio1/` است |
| `data/content-manifest.js` | `scripts/build-manifest.mjs` | سرآیند «تولیدشده» |
| `data/precache.json` و بلوک PRECACHE در `sw.js` | `scripts/build-precache.mjs` | بقیه‌ی `sw.js` دستی است |
| `content-lock.json` | `scripts/content-lock.mjs` (`make build` فقط می‌افزاید؛ `lock-approve`/`lock-retire`)؛ `build-facts.mjs` فقط برای درس‌های md | قفل «شناسه ← متن» سه درس |

از V6.5.4.56 `scripts/content-lock.mjs` قفل هر سه درس را نگه می‌دارد؛ `tests/v64.mjs` همان فیلدهای `hash/rev/aliases` فیزیو ۱ را می‌خواند (اصلاح تأییدشده با `make lock-approve` هر دو را هماهنگ می‌کند).
| `reports/*.lint.json` | `build-all.mjs` / `lessons.mjs check` | گزارش لینت |
| `reports/validate.json`, `reports/readiness.json` | `validate-content.mjs` / `readiness-gate.mjs` | گزارش |
| `docs/map/index/*` (چهار ایندکس و `style-baseline.json`) | `scripts/make-index.mjs` (`make index`) | کهنه باشد `make test` قرمز است |

CI (`.github/workflows/ci.yml`) بعد از `make build` این‌ها را با `git diff --exit-code` می‌سنجد: `data/content-manifest.js data/precache.json sw.js content-lock.json core/version.js _headers`.
`data/*.js` دیگر: ⚠️ تولیدی بودنشان تأیید نشد (سرآیند خوانده نشد)؛ دست نزن.

---

## ۹) نقشه‌ی تست
→ `docs/TEST-MAP.md` (دستورها، مبنای PASS/FAIL و نگاشت قابلیت ← تست).

---

## ۱۰) `data/exams` ✅
- گیت‌ها (`gate1/2/3/bidirectional`) از روی اصطلاح ساخته می‌شوند و بانک سؤال جدا ندارند.
- `data/exams/<id>/{terms,facts}/` برای ۲۰ درس ساخته شده (۴۰ فایل `.gitkeep`، بدون JSON)؛ `data/quizzes` وجود ندارد. تنها برخورد `quizzes` در CSS یک کامنت است (`styles/legacy/theme-v62.css`).
- هیچ کدی به این پوشه‌ها وصل نیست.

---

