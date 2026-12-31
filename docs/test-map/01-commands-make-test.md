# docs/test-map/01-commands-make-test — سرآیند، دستورها، مبنای make test
> جزئیات TEST-MAP.md (بخش‌های قدیمی: سرآیند، ۱، ۲؛ خط‌های 1–44 از TEST-MAP.md پیش از اسلیم). متن زیر بدون هیچ تغییری جابه‌جا شده است. فهرست: [TEST-MAP.md](../TEST-MAP.md)

# TEST-MAP.md — نقشه‌ی تست‌ها و مبنای PASS/FAIL (V6.5.4.23)

> **فهرست بخش‌ها:** ۱) دستورها و محیط · ۲) مبنای `make test` · ۳) مبنای `make e2e` · ۴) نگاشت قابلیت ← تست · ۵) وابستگی تست‌ها به متن کد (R1) · ۶) نکات اجرا
>
> برچسب‌ها: ✅ = اجرا/grep شد · ⚠️ = تأییدنشده.
> محیط اندازه‌گیری: Node v22.23.5 · Python 3.12.3 · Playwright (پایتون) 1.63.0 · Chromium 158.0.8127.107 · ۱ هسته‌ی CPU و ۳ گیگابایت RAM ✅.

---

## مبنای جاری `make test` (V6.5.4.81 + تسک ۳): ۴۰۹ ✓ / ۰ ✗

| فایل | ✓ |
|---|---|
| `scripts/content-lock.mjs check` | ۱ |
| `tests/content-lock.mjs` | ۱۶ |
| `scripts/verify-ui-coverage.mjs` | ۱ |
| `tests/run.mjs` | ۲۲ |
| `tests/parser.mjs` | ۱۳ |
| `tests/loader.mjs` | ۶ |
| `tests/validate.mjs` | ۳۳ (۸ تای آخر: رفتار اجراکننده‌ی e2e با فایل‌های ساختگی) |
| `tests/view-smoke.mjs` | ۱ |
| `tests/worker.mjs` | ۲۹ |
| `tests/agent.mjs` | ۱۸ |
| `tests/tools.mjs` | ۹ |
| `tests/regress.mjs` | ۹ |
| `tests/v64.mjs` | ۱۷۹ |
| `tests/lessons-json.mjs` | ۵۲ |
| `tests/backup-full.mjs` | ۸ |
| `tests/ux-phase5.mjs` | ۷ |
| `scripts/make-index.mjs --check` | ۱ |
| `scripts/style-check.mjs` | ۳ |

بخش ۱ (دستورها) به‌روز است؛ بخش ۲ سابقه‌ی اندازه‌گیری V6.5.4.23 است.

---

## ۱) دستورها

| دستور | کار | یادداشت |
|---|---|---|
| `make build` | `build-all` ← `lessons check all` ← `build-manifest` ← `build-precache` | تولیدی‌ها را می‌سازد؛ در کپی موقت اجرا شد و هیچ فایلی تغییر نکرد ✅ |
| `make test` | `content-lock check`، `verify-ui-coverage`، ۱۵ فایل تست Node، `index-check` و `style-check` (تفکیک: جدول بالا) | حدود ۵ ثانیه ✅ |
| `make style-check` | سه بررسی‌گر ظاهر (مرحله‌ی B): ۱) قواعد `styles/**` (به‌جز `styles/legacy/`) ۲) ratchet پنج CSS قدیمی با `style-baseline.json` ۳) `module-check` | هر کدام در حالت سبز یک ✓؛ در `make test` هم هست ✅ |
| `make e2e` | ۳۱ فایل Playwright به‌ترتیب، با `&&` | **با اولین شکست متوقف می‌شود** ✅؛ فقط روی GitHub Actions |
| `make e2e-all` | هر یک از همان ۳۱ فایل `make e2e` را **جدا** اجرا می‌کند، بعد از شکست ادامه می‌دهد و در پایان فایل‌ها و تست‌های FAIL/crash/timeout را چاپ می‌کند (کد خروج ۱ اگر هرکدام ناموفق باشد). فایل بدون هیچ خط PASS/✓ یا FAIL/✗ (`NORESULT`) هم ناموفق است. لاگ هر فایل همان لحظه و بدون بافر نوشته می‌شود و هنگام timeout یا توقف می‌ماند. در GitHub Actions خلاصه و انتهای لاگ شکست‌ها به‌صورت annotation هم دیده می‌شود. `make e2e-all E2E_ARGS="--only v6549,v65414"` فقط همان فایل‌ها؛ `--list`، `--timeout`، `--logdir` هم دارد. لاگ کامل هر فایل در پوشه‌ی موقت (`/tmp/vet-e2e-all`)، نه داخل پروژه | فایل: `tests/e2e/run_all.py`؛ فهرست فایل‌ها از target ‏`e2e:` خوانده می‌شود؛ `v6544.py` و `v6546.py` هم در آن هستند ✅ اجرا شد (فاز ۲-ج) |
| `make lint` | `lessons check all` + `validate-content` + `check-secrets` | بخشی از `make ci` |
| `make ci` | `build lint eslint test` | CI (`ci.yml`): push فقط همین بررسی‌های سریع؛ تست مرورگری فقط `workflow_dispatch` |
| `make lessons` | جدول وضعیت ۲۰ درس | فقط‌خواندنی |

اجرای یک تست e2e: `python3 tests/e2e/<نام>.py` (فایل‌ها خودشان سرور استاتیک و Chromium را با `tests/e2e/harness.py` بالا می‌آورند). `v654522.py` متغیر `V654513_ROUTES=route1,route2` را برای محدودکردن مسیرها می‌شناسد ✅.

---

## ۲) مبنای `make test` ✅ (خروجی ۰؛ مجموع **۳۴۲ ✓ / ۰ ✗**؛ ۳۳۸ + یک ✓ برای `index-check` (مرحله‌ی A) + سه ✓ برای `style-check` (مرحله‌ی B))

| فایل | ✓ | موضوع |
|---|---|---|
| `scripts/verify-ui-coverage.mjs` | ۱ (۲۱ خانواده‌ی مسیر، ۳۷ مؤلفه‌ی حیاتی، ۴۸۳ کلاس قالب) | وجود مسیرها/مؤلفه‌ها/کلاس‌ها در `app.js`+`features/facts-view.js`+`ui/*.js`+CSSها |
| `tests/run.mjs` | ۲۱ | پشتیبان/بازیابی (export→clear→import)، اتمی بودن، SRS و جدول‌های چکیده |
| `tests/parser.mjs` | ۱۳ | پارسر `build-facts`: ID تکراری، شکاف، ارقام فارسی، rev |
| `tests/loader.mjs` | ۶ | بارگذاری درس (فقط‌چکیده، draft، empty) |
| `tests/validate.mjs` | ۱۳ | قواعد `validate-content` (L06، L07 …) |
| `tests/view-smoke.mjs` | ۱ | رندر `facts-view` با ۱۶۱ چکیده‌ی دارای چیپ اصطلاح |
| `tests/worker.mjs` | ۲۹ | Worker با SQLite واقعی و Mistral ساختگی |
| `tests/agent.mjs` | ۱۸ | حالت‌های AI (vet/byok/none)، حلقه‌ی agent |
| `tests/tools.mjs` | ۹ | ابزارهای agent و جستجوی محلی/نرمال‌سازی فارسی |
| `tests/regress.mjs` | ۹ | رگرسیون V6.2 (markdown، DB، sw، general-dict) |
| `tests/v64.mjs` | ۱۷۸ | **تست بزرگ ایستا**: ۲۱۱ KB، ۱۸۵۳ خط؛ متن `app.js`/CSS/سایر را می‌خواند (بخش ۵) |
| `tests/lessons-json.mjs` | ۵۲ | «درس JSON»: hash، loader، مبحث‌ها، اعتبارسنج، SW/Worker |
| `scripts/make-index.mjs --check` | ۱ | ایندکس‌های `docs/map/index/` و `style-baseline.json` با کد فعلی (CSS، `features/facts-view.js`، `app.js`) یکسان‌اند؛ کهنه = قرمز ← `make index` |
| `scripts/style-check.mjs` | ۳ | ۱) `styles/**` (به‌جز `styles/legacy/`): رنگ خام، `!important`، `var` تعریف‌نشده، انتخاب‌گر هم‌نام با فایل دیگر ۲) ratchet پنج CSS قدیمی (رنگ خام، `!important`، انتخاب‌گر تکراری؛ افزایش قرمز) ۳) `module-check` (جدول `MAP.md`، ماژول هم‌نامِ CSS، لینک `index.html`، precache) |

---

