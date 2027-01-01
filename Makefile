# ساخت محتوا: md → facts.js + Lint + manifest + precache   (build/lint: node ≥ 18 | eslint: node ≥ 20.19 یا 22.13 | test: node ≥ 22 چون Worker با node:sqlite تست می‌شود | E2E: python3 + playwright)
.PHONY: build test lint e2e vendor release-check release-status ci lessons
build:
	node scripts/build-version.mjs
	node scripts/build-all.mjs
	node scripts/lessons.mjs check all --quiet
	node scripts/content-lock.mjs add
	node scripts/build-manifest.mjs > /dev/null
	node scripts/build-precache.mjs
	node scripts/build-headers.mjs
lint:
	node scripts/lessons.mjs check all --quiet && node scripts/content-lock.mjs check && node scripts/validate-content.mjs && node scripts/check-secrets.mjs
lessons:                             # وضعیت ۲۰ درس JSON (data/lessons/<id>/): node scripts/lessons.mjs check <id> | activate <id>
	node scripts/lessons.mjs status
release-check:                       # شرط‌های ۰.۹: L08 خطا، Readiness Gate
	node scripts/validate-content.mjs --release && node scripts/readiness-gate.mjs
test:
	node scripts/content-lock.mjs check && node tests/content-lock.mjs && node scripts/verify-ui-coverage.mjs && node tests/run.mjs && node tests/parser.mjs && node tests/loader.mjs && node tests/validate.mjs && node tests/view-smoke.mjs && node --no-warnings tests/worker.mjs && node tests/agent.mjs && node tests/tools.mjs && node tests/regress.mjs && node tests/v64.mjs && node tests/lessons-json.mjs && node tests/backup-full.mjs && node tests/ux-phase5.mjs && node scripts/make-index.mjs --check && node scripts/style-check.mjs
vendor:                              # دریافت Dexie از npm (با بررسی integrity) ← بعدش: make build
	node scripts/fetch-vendor.mjs
e2e:
	python3 tests/e2e/smoke.py && python3 tests/e2e/v64.py && python3 tests/e2e/v6544.py && python3 tests/e2e/v6545.py && python3 tests/e2e/v6546.py && python3 tests/e2e/v6547.py && python3 tests/e2e/v6548.py && python3 tests/e2e/v6549.py && python3 tests/e2e/v65410.py && python3 tests/e2e/v65411.py && python3 tests/e2e/v65412.py && python3 tests/e2e/v65413.py && python3 tests/e2e/v65414.py && python3 tests/e2e/v65415.py && python3 tests/e2e/v65416.py && python3 tests/e2e/v65417.py && python3 tests/e2e/v65418.py && python3 tests/e2e/v65419.py && python3 tests/e2e/v65420.py && python3 tests/e2e/v65421.py && python3 tests/e2e/v654522.py && python3 tests/e2e/v65453.py && python3 tests/e2e/v65454.py && python3 tests/e2e/v65457.py && python3 tests/e2e/v65465.py && python3 tests/e2e/v65467.py && python3 tests/e2e/v65469.py && python3 tests/e2e/v65476.py && python3 tests/e2e/v65477.py && python3 tests/e2e/v65479.py && python3 tests/e2e/v65480.py && python3 tests/e2e/v65483.py && python3 tests/e2e/v65484.py && python3 tests/e2e/v6585.py && python3 tests/e2e/v6586.py && python3 tests/e2e/v65485.py && python3 tests/e2e/v65486.py && python3 tests/e2e/v65487.py
release-status:
	node scripts/release-status.mjs --e2e
ci: build lint eslint test
.PHONY: eslint
eslint:                              # متغیر تعریف‌نشده (خطا) و بلااستفاده (هشدار؛ سقف فقط پایین می‌آید) ← اینترنت لازم است (npx)
	npx --yes eslint@10.17.0 -c scripts/eslint.config.mjs --max-warnings 17 .
.PHONY: e2e-all
e2e-all:                            # هر فایل e2e جدا اجرا می‌شود، بعد از شکست ادامه می‌دهد و در پایان FAILها را چاپ می‌کند (فهرست از همین target e2e: خوانده می‌شود) ← make e2e-all E2E_ARGS="--only v6549,v65414"
	python3 tests/e2e/run_all.py $(E2E_ARGS)
.PHONY: index index-check css-find style-check
index:                              # ایندکس‌های خودکار → docs/map/index/ (css-index، css-tokens، facts-view-index، app-index)؛ بعد از هر تغییر CSS/app.js/features/facts-view.js اجرا شود
	node scripts/make-index.mjs
index-check:                        # ایندکس تازه در پوشه‌ی موقت ساخته و با موجود مقایسه می‌شود؛ تفاوت = قرمز (در زنجیره‌ی make test هم هست)
	node scripts/make-index.mjs --check
css-find:                           # فایل و شماره‌خط قاعده‌های یک کلاس، پیشوند یا متغیر ← make css-find CLASS=session-bar | CLASS=fc- | CLASS=--accent
	@node scripts/make-index.mjs css-find "$(CLASS)"
style-check:                        # سه بررسی‌گر ظاهر (مرحله‌ی B): ۱) قواعد styles/** (رنگ خام، !important، var تعریف‌نشده، انتخاب‌گر هم‌نام) ۲) ratchet پنج CSS قدیمی با docs/map/index/style-baseline.json ۳) module-check؛ در زنجیره‌ی make test هم هست
	node scripts/style-check.mjs

.PHONY: lock-approve lock-retire
lock-approve:                       # تأیید صریح اصلاح متن یک شناسه ← make lock-approve ID=PY2-T004 WHY="غلط املایی"
	@node scripts/content-lock.mjs approve "$(ID)" "$(WHY)"
lock-retire:                        # بازنشسته‌کردن شناسه‌ی حذف‌شده ← make lock-retire ID=PY2-004 WHY="تکراری بود"
	@node scripts/content-lock.mjs retire "$(ID)" "$(WHY)"
