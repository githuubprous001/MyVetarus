# HANDOFF — وضعیت فعلی کار
فقط وضعیت فعلی؛ قانون‌ها در `AGENTS.md`.

- **شمارنده‌ی تسک‌ها:** تسک ۳، ۱، ۲ کامل ← V6.5.4.82؛ شمارنده صفر
- **شاخه:** `work`؛ `main` فقط fast-forward تا همین commit
- **SHA آخرین commit قدم:** `243209c` + commit نسخه
- **تسک و قدم جاری:** انتشار V6.5.4.82: `smoke` روی Actions، سپس fast-forward `main`
- **فایل‌های تغییرکرده:** `features/facts-view.js`، `app.js`، `tests/e2e/smoke.py`، `tests/e2e/v64.py`
- **تست‌های اجراشده:** `make build`، `make index`، `make test`؛ `smoke,v64` روی Actions
- **آخرین Actions:** `53057332084` سبز (`243209c`)
- **قدم بعدی:** تسک ۸
- **دیده‌شده (اصلاح نشده):** `min-width: 5.4ch` در `.gf-grow` با فونت ۱۵px حدود ۴۳px است و به‌تنهایی جای ۴ رقم ۲۸٫۸px نیست (کادر با متن پهن می‌شود)
