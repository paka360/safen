import os
import subprocess
import sys

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

import app.main as main
from app.core.config import settings
from app.database import bootstrap, import_legal, seed
from app.database.session import SessionLocal
from app.models import AdminUser, Article, Organisation

client = TestClient(main.app)
GOOD = {"ENVIRONMENT": "production", "JWT_SECRET": "x" * 40, "COOKIE_SECURE": "true"}


def run_prod(**env):
    e = {**os.environ, **GOOD, **env}
    return subprocess.run([sys.executable, "-c", "import app.main as m; print(m.app.docs_url, m.app.openapi_url)"],
                          capture_output=True, text=True, env=e, cwd=os.path.dirname(os.path.dirname(__file__)))


@pytest.fixture(autouse=True)
def reset():
    main.api_limiter.hits.clear()
    yield
    main.api_limiter.hits.clear()


def test_security_headers_on_every_response():
    r = client.get("/api/health")
    assert r.headers["x-content-type-options"] == "nosniff" and r.headers["x-frame-options"] == "DENY"
    assert r.headers["referrer-policy"] == "no-referrer"


def test_admin_and_chat_are_not_cached():
    assert client.get("/api/admin/me").headers["cache-control"] == "no-store"
    assert client.post("/api/chat", json={"message": "hi"}).headers["cache-control"] == "no-store"


def test_oversized_request_is_refused():
    r = client.post("/api/chat", content=b"x" * 450_000, headers={"content-type": "application/json"})
    assert r.status_code == 413


def test_global_rate_limit(monkeypatch):
    monkeypatch.setattr(main.api_limiter, "limit", 3)
    codes = [client.get("/api/health").status_code for _ in range(4)]
    assert codes == [200, 200, 200, 429]


def test_unexpected_errors_do_not_leak(monkeypatch):
    from app.api import directory
    monkeypatch.setattr(directory, "search_orgs", lambda *a, **k: (_ for _ in ()).throw(RuntimeError("secret detail")))
    r = TestClient(main.app, raise_server_exceptions=False).get("/api/organisations")
    assert r.status_code == 500 and "secret" not in r.text and "went wrong" in r.json()["detail"]


def test_production_refuses_unsafe_settings():
    for bad in ({"SHOW_UNREVIEWED": "true"}, {"PREVIEW_AS_REVIEWED": "true"}, {"JWT_SECRET": "change-me"}, {"COOKIE_SECURE": "false"}):
        r = run_prod(**bad)
        assert r.returncode != 0 and "Unsafe production settings" in r.stderr, bad


def test_production_hides_api_docs():
    r = run_prod()
    assert r.returncode == 0 and r.stdout.strip() == "None None", r.stderr


def test_bootstrap_creates_first_admin_only_once(monkeypatch):
    eng = create_engine("sqlite://", poolclass=StaticPool, connect_args={"check_same_thread": False})
    AdminUser.__table__.create(eng)
    monkeypatch.setattr(bootstrap, "SessionLocal", sessionmaker(bind=eng))
    monkeypatch.setattr(settings, "bootstrap_admin_email", "First@Example.org")
    monkeypatch.setattr(settings, "bootstrap_admin_password", "a-long-enough-password")
    assert bootstrap.bootstrap_admin() is True
    assert bootstrap.bootstrap_admin() is False  # an admin exists now
    with sessionmaker(bind=eng)() as db:
        u = db.query(AdminUser).one()
        assert u.email == "first@example.org" and u.role == "admin" and u.password_hash != "a-long-enough-password"
    monkeypatch.setattr(settings, "bootstrap_admin_password", "short")
    assert bootstrap.bootstrap_admin() is False


def test_seed_and_import_never_overwrite_edits():
    seed.run(); import_legal.run()
    with SessionLocal() as db:
        db.query(Organisation).filter_by(slug="fida-ghana").one().name = "Edited name"
        db.query(Article).filter_by(slug="childrens-act-1998-act-560").one().body = "EDITED BODY"
        db.commit()
    try:
        seed.run(); import_legal.run()
        with SessionLocal() as db:
            assert db.query(Organisation).filter_by(slug="fida-ghana").one().name == "Edited name"
            assert db.query(Article).filter_by(slug="childrens-act-1998-act-560").one().body == "EDITED BODY"
    finally:
        seed.run(refresh=True); import_legal.run(refresh=True)
    with SessionLocal() as db:
        assert db.query(Organisation).filter_by(slug="fida-ghana").one().name == "FIDA Ghana"


def test_plain_postgres_addresses_use_the_installed_driver():
    from app.core.config import Settings
    for given in ("postgresql://u:p@h/db?sslmode=require", "postgres://u:p@h/db"):
        url = Settings(database_url=given).database_url
        assert url.startswith("postgresql+psycopg2://u:p@h/db")
    keep = "postgresql+psycopg2://u:p@h/db"
    assert Settings(database_url=keep).database_url == keep
    assert Settings(database_url="sqlite://").database_url == "sqlite://"
