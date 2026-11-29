import pytest
from fastapi.testclient import TestClient

from app.core.config import settings
from app.database import seed
from app.database.session import SessionLocal
from app.main import app
from app.models import Contact, Organisation

client = TestClient(app)


@pytest.fixture(scope="module", autouse=True)
def seeded():
    seed.run()


def get(path, **kw):
    return client.get(path, **kw)


def test_hides_unreviewed_by_default(monkeypatch):
    monkeypatch.setattr(settings, "show_unreviewed", False)
    org = get("/api/organisations/dovvsu").json()
    assert org["contacts"] == [] and org["address"] is None and org["reviewed"] is False


def test_dev_flag_shows_unreviewed_tagged(monkeypatch):
    monkeypatch.setattr(settings, "show_unreviewed", True)
    org = get("/api/organisations/dovvsu").json()
    assert org["contacts"][0]["value"] == "055 100 0900" and org["contacts"][0]["reviewed"] is False


def test_verified_contacts_become_public(monkeypatch):
    monkeypatch.setattr(settings, "show_unreviewed", False)
    with SessionLocal() as db:
        o = db.query(Organisation).filter_by(slug="chraj").one()
        o.review_status = "verified"
        for c in o.contacts:
            c.review_status = "verified"
        db.commit()
    try:
        org = get("/api/organisations/chraj").json()
        assert org["reviewed"] and len(org["contacts"]) == 2
    finally:
        with SessionLocal() as db:
            o = db.query(Organisation).filter_by(slug="chraj").one()
            o.review_status = "unreviewed"
            for c in o.contacts:
                c.review_status = "unreviewed"
            db.commit()


def test_search_and_filter():
    assert len(get("/api/categories").json()) == 6
    names = [o["name"] for o in get("/api/organisations", params={"q": "police"}).json()]
    assert any("Police" in n for n in names) and not any("FIDA" in n for n in names)
    legal = get("/api/organisations", params={"category": "legal-aid"}).json()
    assert {o["slug"] for o in legal} == {"legal-aid-commission", "fida-ghana"}
    assert get("/api/organisations", params={"q": "100%_"}).json() == []


def test_not_found_and_validation():
    assert get("/api/organisations/nope").status_code == 404
    assert get("/api/articles", params={"kind": "bogus"}).status_code == 422
    assert get("/api/organisations", params={"q": "x" * 101}).status_code == 422


def test_articles_empty_until_published():
    assert get("/api/articles").json() == []
    assert get("/api/articles/anything").status_code == 404


def test_legal_import_creates_hidden_drafts(monkeypatch):
    from app.database import import_legal
    import_legal.run()
    monkeypatch.setattr(settings, "show_unreviewed", False)
    assert get("/api/articles").json() == []  # drafts are never public
    monkeypatch.setattr(settings, "show_unreviewed", True)
    arts = get("/api/articles", params={"kind": "legal"}).json()
    assert len(arts) >= 20 and all(a["status"] == "draft" for a in arts)
    one = get("/api/articles/childrens-act-1998-act-560").json()
    assert "Act 560" in one["title"] and one["body"]
    assert get("/api/articles", params={"kind": "guide"}).json()[0]["title"] == "Reporting and getting help"


def test_preview_mode_shows_drafts_as_reviewed(monkeypatch):
    monkeypatch.setattr(settings, "show_unreviewed", False)
    monkeypatch.setattr(settings, "preview_as_reviewed", True)
    arts = get("/api/articles", params={"kind": "legal"}).json()
    assert len(arts) >= 20 and all(a["status"] == "published" for a in arts)
    assert get("/api/organisations/dovvsu").json()["reviewed"] is True
    monkeypatch.setattr(settings, "preview_as_reviewed", False)
    assert get("/api/articles").json() == []  # real rules untouched
