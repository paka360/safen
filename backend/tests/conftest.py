import os

import psycopg2
from dotenv import dotenv_values
from sqlalchemy.engine import make_url

# A long secret keeps the signing library quiet; production enforces this length itself.
os.environ.setdefault("JWT_SECRET", "test-only-secret-" + "x" * 32)


def _test_url() -> str:
    explicit = os.environ.get("TEST_DATABASE_URL")
    dev = os.environ.get("DATABASE_URL") or dotenv_values(".env").get("DATABASE_URL") or \
        "postgresql+psycopg2://safeher:safeher@localhost:5432/safeher"
    u = make_url(dev.replace("postgres://", "postgresql://", 1)).set(drivername="postgresql+psycopg2")
    return explicit or u.set(database=f"{u.database}_test").render_as_string(hide_password=False)


url = make_url(_test_url())
admin = psycopg2.connect(dbname="postgres", user=url.username, password=url.password, host=url.host, port=url.port)
admin.autocommit = True
with admin.cursor() as cur:
    cur.execute("select 1 from pg_database where datname = %s", (url.database,))
    if not cur.fetchone():
        cur.execute(f'create database "{url.database}"')
admin.close()
os.environ["DATABASE_URL"] = url.render_as_string(hide_password=False)  # must be set before the app is imported

from app.database.session import Base, engine  # noqa: E402
import app.models  # noqa: E402,F401

Base.metadata.drop_all(engine)
Base.metadata.create_all(engine)
