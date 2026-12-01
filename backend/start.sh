#!/bin/sh
# Production start: migrate, load the verified content ONCE (never overwrites later edits), then serve.
set -e
alembic upgrade head
python -m app.database.import_verified
exec uvicorn app.main:app --host 0.0.0.0 --port "${PORT:-8000}" --proxy-headers --forwarded-allow-ips='*'
