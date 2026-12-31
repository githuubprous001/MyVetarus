# HANDOFF — وضعیت فعلی کار
فقط وضعیت فعلی؛ قانون‌ها در `AGENTS.md`.

- **شمارنده‌ی تسک‌ها:** ۰ از ۳
- **شاخه:** `work`
- **SHA آخرین commit قدم:** `170138d`
- **تسک و قدم جاری:** تسک ۴ (بند ۵) انجام شد. نقشه‌ی تسک ۵ (بند ۶): `workflow_dispatch` روی `work` با `full=true` (۳۱ فایل، دستور صریح کاربر)؛ شکست‌ها: لاگ ← تشخیص ← اصلاح ← فقط همان تست و مرتبط‌ها
- **فایل‌های تغییرکرده:** `.github/workflows/ci.yml`، `Makefile`، `tests/e2e/run_all.py`، `tests/validate.mjs`، مستندات تست
- **تست‌های اجراشده:** `make build`، `make index`، `make test` (۴۰۷ ✓)، `make lint`، `make eslint` (۱۷ هشدار)
- **آخرین Actions:** `smoke,v6544,v6546` سبز (`c2fc41e`)
- **قدم بعدی:** تسک ۵
