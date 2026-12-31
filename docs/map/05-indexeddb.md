# docs/map/05-indexeddb — IndexedDB
> جزئیات MAP.md (بخش‌های قدیمی: ۵؛ خط‌های 602–619 از MAP.md پیش از اسلیم). فهرست: [MAP.md](../MAP.md)

## ۵) IndexedDB ✅ (`core/db.js`)

**`VetLearningDB`** (Dexie، نسخه‌ی طرح **۷**):

| نسخه | تغییر |
|---|---|
| ۳ | `states, sessions, answers, sessionProgress, activity` |
| ۴ | افزودن `mastery` + `upgrade()` که از `states` مقدار اولیه می‌سازد |
| ۵ | افزودن `factMastery, factStates, outbox, meta` |
| ۶ | ایندکس `termId` روی `states, answers, mastery` (افزودنی) |
| ۷ | افزودن `studied, openedInList, sessionStudy` (مدل مطالعه‌ی یکتا) |

**`VetAIDB`**: `settings` (کلید `key, value`) و `chat` (`++id, role, content, timestamp, tool_calls, tool_name, tool_call_id`)، نسخه‌ی ۲.

مهاجرت‌ها: `upgrade` نسخه‌ی ۴ (در `db.js`)؛ `migrateTermKeysOnce` (`core/term-keys.js`؛ کلید ردیف `subId::termId` به‌جای `subId::termEn`)؛ `migrateStudyModelOnce` و `reconcileOnLayoutChange` (`core/migrate-v7.js`)؛ `runTermMigration` (`app.js`). `localStorage`: کلیدهای ثابتِ یافت‌شده `vet-theme`، `vet-study-mode`، `vet-sidebar-collapsed` (`app.js` و چند ماژول `features/`؛ پشتیبان آن‌ها: `BACKUP_LOCAL_KEYS` در `core/backup.js`) ✅. `sessionStorage`: `vet-db-reload` (`core/db.js`). قالب پشتیبان: `core/backup.js`، `BACKUP_VERSION = 6`.

---

**ایمنی آپدیت (V6.5.4.54، انتهای `core/db.js`):** `versionchange` ← بستن اتصال و یک بار reload (محافظ حلقه: `sessionStorage['vet-db-reload']`)؛ `VersionError` ← پوشش `#dbAlert` با پیام فارسی، بدون پاک‌کردن داده. قانون نسخه در `CLAUDE.md`.
