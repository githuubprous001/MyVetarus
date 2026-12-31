#!/usr/bin/env bash
# پشتیبان دوره‌ای D1 (فاز ۹). تست‌نشده روی حساب واقعی. اجرا از ریشه‌ی پروژه: bash scripts/backup-d1.sh
set -euo pipefail
OUT="${BACKUP_DIR:-backups}"; mkdir -p "$OUT"
F="$OUT/vet-db-$(date +%F).sql"
( cd worker && npx wrangler d1 export vet-db --remote --output "../$F" )
echo "✓ $F ($(wc -c < "$F") بایت) — در جایی خارج از مخزن هم نگه دار"
find "$OUT" -name 'vet-db-*.sql' -mtime +60 -print -delete | sed 's/^/حذف قدیمی: /'
