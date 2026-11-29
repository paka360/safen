import pytest
from fastapi.testclient import TestClient

from app.core.config import settings
from app.core.security import hash_password, ip_limiter, login_limiter
from app.database import seed
from app.database.session import SessionLocal
from app.main import app
from app.models import AdminUser, Article

H = {"X-Requested-With": "safen"}
PW = "correct-horse-battery"


@pytest.fixture(scope="module", autouse=True)
def users():
    seed.run()
    with SessionLocal() as db:
        db.query(AdminUser).filter(AdminUser.email.like("t-%@test")).delete()
        for role in ("editor", "reviewer"):
            db.add(AdminUser(email=f"t-{role}@test", role=role, password_hash=hash_password(PW)))
        db.commit()
    yield
    with SessionLocal() as db:
        db.query(AdminUser).filter(AdminUser.email.like("t-%@test")).delete()
        db.query(Article).filter(Article.slug.like("test-article%")).delete()
        db.commit()


@pytest.fixture(autouse=True)
def fresh(monkeypatch):
    monkeypatch.setattr(settings, "show_unreviewed", False)
    login_limiter.hits.clear(); ip_limiter.hits.clear()


def login(role):
    c = TestClient(app)
    r = c.post("/api/admin/login", json={"email": f"t-{role}@test", "password": PW}, headers=H)
    assert r.status_code == 200, r.text
    return c


def test_requires_login_and_header():
    c = TestClient(app)
    assert c.get("/api/admin/organisations").status_code == 401
    assert c.post("/api/admin/login", json={"email": "a@b.c", "password": "x"}).status_code == 403  # no header
    assert c.post("/api/admin/login", json={"email": "t-editor@test", "password": "wrong"}, headers=H).status_code == 401
    assert c.post("/api/admin/login", json={"email": "nobody@test", "password": "x"}, headers=H).status_code == 401


def test_login_throttle():
    c = TestClient(app)
    codes = [c.post("/api/admin/login", json={"email": "t-editor@test", "password": "bad"}, headers=H).status_code for _ in range(6)]
    assert codes[:5] == [401] * 5 and codes[5] == 429


def test_cookie_is_httponly():
    c = TestClient(app)
    r = c.post("/api/admin/login", json={"email": "t-editor@test", "password": PW}, headers=H)
    assert "httponly" in r.headers["set-cookie"].lower()


def test_editor_cannot_verify_reviewer_can_and_edit_resets():
    org = login("editor").get("/api/admin/organisations").json()[0]
    assert login("editor").post(f"/api/admin/organisations/{org['id']}/verify", headers=H).status_code == 403
    rev = login("reviewer")
    v = rev.post(f"/api/admin/organisations/{org['id']}/verify", headers=H).json()
    assert v["review_status"] == "verified" and v["verified_by"] == "t-reviewer@test"
    pub = TestClient(app).get(f"/api/organisations/{org['slug']}").json()
    assert pub["reviewed"] is True and len(pub["contacts"]) == len(org["contacts"])
    body = {k: org[k] for k in ("name", "category_slug", "description", "services", "address", "region", "website", "hours", "latitude", "longitude", "is_active", "contacts")}
    body["hours"] = "Mon-Fri 9:00-17:00"
    after = rev.put(f"/api/admin/organisations/{org['id']}", json=body, headers=H).json()
    assert after["review_status"] == "unreviewed"
    assert TestClient(app).get(f"/api/organisations/{org['slug']}").json()["contacts"] == []


def test_validation_rejects_bad_input():
    rev = login("reviewer")
    bad = {"name": "X", "website": "javascript:alert(1)", "contacts": []}
    assert rev.post("/api/admin/organisations", json=bad, headers=H).status_code == 422
    bad = {"name": "X", "contacts": [{"type": "phone", "value": "abc"}]}
    assert rev.post("/api/admin/organisations", json=bad, headers=H).status_code == 422


def test_article_publish_flow():
    ed, rev = login("editor"), login("reviewer")
    a = ed.post("/api/admin/articles", json={"title": "Test article", "kind": "guide", "body": "Hello"}, headers=H).json()
    assert a["status"] == "draft" and TestClient(app).get(f"/api/articles/{a['slug']}").status_code == 404
    assert ed.post(f"/api/admin/articles/{a['id']}/publish", headers=H).status_code == 403
    p = rev.post(f"/api/admin/articles/{a['id']}/publish", headers=H).json()
    assert p["status"] == "published" and p["reviewed_by"] == "t-reviewer@test"
    assert TestClient(app).get(f"/api/articles/{a['slug']}").json()["body"] == "Hello"
    edited = ed.put(f"/api/admin/articles/{a['id']}", json={"title": "Test article", "kind": "guide", "body": "Changed"}, headers=H).json()
    assert edited["status"] == "draft"
    assert TestClient(app).get(f"/api/articles/{a['slug']}").status_code == 404
