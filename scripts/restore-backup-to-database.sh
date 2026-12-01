#!/usr/bin/env bash
# Restore backup.sql into the database pointed to by DATABASE_URL.
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
BACKUP_FILE="${BACKUP_FILE:-$ROOT_DIR/backup.sql}"

if [[ ! -f "$BACKUP_FILE" ]]; then
  echo "Missing backup file: $BACKUP_FILE" >&2
  exit 1
fi

if [[ -z "${DATABASE_URL:-}" ]]; then
  echo "Set DATABASE_URL to the target Postgres connection string (Preview Neon branch)." >&2
  exit 1
fi

if ! command -v psql >/dev/null 2>&1; then
  echo "Install the PostgreSQL client (psql 16+ recommended), e.g. brew install libpq" >&2
  exit 1
fi

echo "Restoring $BACKUP_FILE (destructive: drops existing objects in the target database)."
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f "$BACKUP_FILE"

echo "Sanity checks:"
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -c "SELECT COUNT(*) AS profile_count FROM profile_profile;"
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -c "SELECT app, name FROM django_migrations ORDER BY id DESC LIMIT 5;"