#!/bin/bash
set -euo pipefail

# Reads DATABASE_URL from whichever env file exists on this server (never
# committed to git) so no credentials ever live in this script itself.
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ENV_FILE="$SCRIPT_DIR/.env.production"
[ -f "$ENV_FILE" ] || ENV_FILE="$SCRIPT_DIR/.env"

if [ ! -f "$ENV_FILE" ]; then
  echo "No .env.production or .env file found next to this script." >&2
  exit 1
fi

DATABASE_URL=$(grep -E '^DATABASE_URL=' "$ENV_FILE" | head -1 | cut -d= -f2- | tr -d '"')

if [ -z "${BACKUP_S3_BUCKET:-}" ]; then
  echo "Set BACKUP_S3_BUCKET before running this script." >&2
  exit 1
fi

TIMESTAMP=$(date +%Y-%m-%d_%H-%M-%S)
FILENAME="eatsurely-${TIMESTAMP}.sql.gz"
TMP_PATH="/tmp/${FILENAME}"

pg_dump "$DATABASE_URL" | gzip > "$TMP_PATH"

aws s3 cp "$TMP_PATH" "s3://${BACKUP_S3_BUCKET}/backups/${FILENAME}"

rm -f "$TMP_PATH"

echo "$(date): backup ${FILENAME} uploaded successfully"
