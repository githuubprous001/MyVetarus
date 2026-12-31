# HANDOFF — وضعیت فعلی کار
فقط وضعیت فعلی؛ قانون‌ها در `AGENTS.md`.

- **شمارنده‌ی تسک‌ها:** ۰ از ۳
- **شاخه:** `work` (و `main` با دستور صریح کاربر fast-forward شد؛ بدون تغییر نسخه)
- **SHA آخرین commit قدم:** `c2fc41e`
- **تسک و قدم جاری:** هیچ؛ رفع موارد بازبینی CI، تست و یکدست‌کردن قوانین تمام شد (جزو شمارش نیست)
- **فایل‌های تغییرکرده:** `.github/workflows/ci.yml`، `.gitignore`، `Makefile`، `tests/e2e/run_all.py`، `tests/validate.mjs`، `AGENTS.md`، `CLAUDE.md`، `docs/{HANDOFF,TEST-MAP}.md`، `docs/map/11-discrepancies.md`، `docs/test-map/{01-commands-make-test,03-feature-test-map}.md`
- **تست‌های اجراشده:** `make build`، `make index`، `make test` (۴۰۰ ✓)، `make lint`، `make eslint`؛ روی Actions: `smoke,v6544,v6546` سبز
- **اجرانشده:** بقیه‌ی تست‌های مرورگری و `e2e-all`
- **آخرین Actions:** `53036255430` روی `work` (`c2fc41e`) موفق؛ آزمون عمدی artifact: `53036260572` ناموفق و artifact ساخته شد (شاخه‌ی موقت پاک شد)
- **قدم بعدی:** `docs/TASKS.md` شماره‌ی ۳
