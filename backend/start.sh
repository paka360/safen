#!/bin/sh
# Production start: migrate, create missing starter rows (never overwrites edits), then serve.
set -e
alembic upgrade head
python -m app.database.seed
python -m app.database.import_legal
exec uvicorn app.main:app --host 0.0.0.0 --port "${PORT:-8000}" --proxy-headers --forwarded-allow-ips='*'
