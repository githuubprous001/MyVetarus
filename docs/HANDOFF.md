# HANDOFF — وضعیت فعلی کار
فقط وضعیت فعلی؛ قانون‌ها در `AGENTS.md`.

- **شمارنده‌ی تسک‌ها:** ۰ از ۳ (شمارش از این قانون شروع می‌شود)
- **شاخه:** `work`
- **SHA آخرین commit قدم:** `90ba0c4`
- **تسک و قدم جاری:** رفع موارد بازبینی CI و تست (دستور کاربر؛ جزو شمارش نیست). نقشه: ۱) اجراکننده، ۲۹→۳۱ فایل e2e، تست رفتاری ۲) CI: push فقط `work`، artifact هنگام شکست، Node 24 ۳) یکدست‌کردن قوانین ۴) Actions: `smoke,v6544,v6546` ۵) fast-forward `main` (دستور صریح کاربر)
- **فایل‌های تغییرکرده:** `AGENTS.md`، `CLAUDE.md`، `README.md`، `.github/workflows/ci.yml`، `tests/validate.mjs` (فقط تست CI)، `docs/{HANDOFF,TASKS,TEST-MAP,MAP,RULES-NO-SCROLL-JUMP}.md`، `docs/map/{01-files,08-10-generated-tests-exams}.md`، `docs/test-map/{01-commands-make-test,05-run-notes}.md`، `docs/history/README-history.md`
- **تست‌های اجراشده:** `make build`، `make index`، `make test` (۳۹۴ ✓)، `make lint` (۰ خطا)، `make eslint` (۰ خطا)؛ روی Actions: `smoke`
- **اجرانشده:** بقیه‌ی تست‌های مرورگری و `e2e-all`
- **آخرین Actions:** اجرای دستی `53031889895` روی `work` (`90ba0c4`، `tests=smoke`): `build-test` و `e2e` موفق
- **قدم بعدی:** `docs/TASKS.md` شماره‌ی ۳
