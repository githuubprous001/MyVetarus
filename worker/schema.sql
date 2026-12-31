-- D1 schema برای Worker وِت (پیوست ج + جدول‌های کمکی ضد سوءاستفاده)
-- اجرا: wrangler d1 execute vet-db --file=worker/schema.sql   (idempotent)
CREATE TABLE IF NOT EXISTS users (
  id                TEXT PRIMARY KEY,
  token_hash        TEXT UNIQUE NOT NULL,
  label             TEXT,
  plan              TEXT NOT NULL DEFAULT 'beta',
  university        TEXT,
  daily_req_limit   INTEGER NOT NULL DEFAULT 60,
  daily_token_limit INTEGER NOT NULL DEFAULT 50000,
  disabled          INTEGER NOT NULL DEFAULT 0,
  created_at        INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS usage_daily (
  user_id           TEXT NOT NULL,
  day               TEXT NOT NULL,
  requests          INTEGER NOT NULL DEFAULT 0,
  prompt_tokens     INTEGER NOT NULL DEFAULT 0,
  completion_tokens INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, day)
);

CREATE TABLE IF NOT EXISTS reports (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id       TEXT,
  content_type  TEXT NOT NULL,
  content_id    TEXT NOT NULL,
  content_rev   INTEGER,
  kind          TEXT NOT NULL,
  message       TEXT NOT NULL,
  app_version   TEXT,
  status        TEXT NOT NULL DEFAULT 'open',
  created_at    INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_reports_content ON reports(content_type, content_id);
CREATE INDEX IF NOT EXISTS idx_reports_user_day ON reports(user_id, created_at);

-- «سه گزارش مستقل برای یک چکیده → نیازمند بازبینی» (نه «اشتباه است»)
CREATE VIEW IF NOT EXISTS reports_needs_review AS
  SELECT content_type, content_id, COUNT(DISTINCT user_id) AS reporters, COUNT(*) AS reports, MAX(created_at) AS last_at
  FROM reports WHERE status = 'open' AND user_id IS NOT NULL
  GROUP BY content_type, content_id HAVING COUNT(DISTINCT user_id) >= 3;

-- نرخ لحظه‌ای (۳۰ درخواست/دقیقه/توکن) و سقف گزارش روزانه؛ کلید = user:<id> | ip:<hash>
CREATE TABLE IF NOT EXISTS rate_window (
  key    TEXT NOT NULL,
  bucket TEXT NOT NULL,           -- 'm:<minute>' | 'd:<YYYY-MM-DD>'
  n      INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (key, bucket)
);

-- سقف سراسری ماهانه (kill switch خودکار)
CREATE TABLE IF NOT EXISTS usage_monthly (
  month  TEXT PRIMARY KEY,        -- YYYY-MM
  requests INTEGER NOT NULL DEFAULT 0,
  tokens   INTEGER NOT NULL DEFAULT 0
);

-- ۱.۱
CREATE TABLE IF NOT EXISTS votes (
  user_id     TEXT NOT NULL,
  fact_id     TEXT NOT NULL,
  content_rev INTEGER,
  q_syllabus  TEXT, q_taught TEXT, q_exam TEXT, importance TEXT,
  university  TEXT,
  stale       INTEGER NOT NULL DEFAULT 0,
  updated_at  INTEGER NOT NULL,
  PRIMARY KEY (user_id, fact_id)
);

-- بتا (اختیاری؛ فقط اگر EVENTS_ENABLED=true) — بدون متن چت
CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT, type TEXT NOT NULL, payload TEXT, created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_events_type_day ON events(type, created_at);

-- مورد ۲۷: حذف کاربر همه‌ی ردیف‌های او را در همه‌ی جدول‌ها پاک می‌کند (usage_monthly فقط جمع کل و بی‌نام است)
CREATE TRIGGER IF NOT EXISTS users_delete_all AFTER DELETE ON users BEGIN
  DELETE FROM usage_daily WHERE user_id = OLD.id;
  DELETE FROM reports WHERE user_id = OLD.id;
  DELETE FROM votes WHERE user_id = OLD.id;
  DELETE FROM events WHERE user_id = OLD.id;
  DELETE FROM rate_window WHERE key IN ('user:' || OLD.id, 'rep:' || OLD.id);
END;
