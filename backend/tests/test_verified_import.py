import pytest
from fastapi.testclient import TestClient

from app.core.config import settings
from app.database import import_verified
from app.database.session import SessionLocal
from app.main import app
from app.models import Organisation
from app.services.assistant import verified_emergency_numbers
from app.services.knowledge import retrieve

c = TestClient(app)


@pytest.fixture(scope="module", autouse=True)
def imported():
    assert import_verified.run(force=True) is True


@pytest.fixture(autouse=True)
def real_rules(monkeypatch):
    monkeypatch.setattr(settings, "show_unreviewed", False)
    monkeypatch.setattr(settings, "preview_as_reviewed", False)


def test_import_runs_once_and_marks_everything_verified():
    assert import_verified.run() is False  # marker present
    orgs = c.get("/api/organisations").json()
    assert len(orgs) == 21 and all(o["reviewed"] for o in orgs)
    assert "mental-health-authority" not in {o["slug"] for o in orgs}  # blank in the workbook, left out on purpose
    assert sum(len(o["contacts"]) for o in orgs) == 69


def test_public_directory_shows_real_contacts_without_any_dev_switch():
    police = c.get("/api/organisations/ghana-police-service").json()
    assert {"112", "191", "18555"} <= {x["value"] for x in police["contacts"] if x["is_emergency"]}
    ark = c.get("/api/organisations/ark-foundation-ghana").json()
    assert "024 377 7773" in [x["value"] for x in ark["contacts"]] and ark["address"] == "Not listed"
    assert c.get("/api/organisations/dovvsu").json()["verified_at"] == "2026-11-28"


def test_categories_are_the_six_from_the_workbook():
    assert {x["slug"] for x in c.get("/api/categories").json()} == {
        "emergency-and-police", "health-care", "legal-help", "shelter-and-survivor-support",
        "government-and-social-welfare", "online-safety"}


def test_articles_are_published_in_workbook_order_with_paragraphs():
    legal = c.get("/api/articles", params={"kind": "legal"}).json()
    health = c.get("/api/articles", params={"kind": "health"}).json()
    assert len(legal) == 22 and len(health) == 5 and len(c.get("/api/articles", params={"kind": "safety"}).json()) == 11
    assert legal[0]["title"] == "It is not your fault" and legal[-1]["title"] == "About this page (disclaimer)"
    assert legal[0]["last_reviewed_at"] == "2026-11-30"
    body = c.get("/api/articles/cyberbullying-a-proposed-law-not-yet-in-force").json()["body"]
    assert "**Status:** Proposed (not in force)" in body and "\n\n" in body and "**Source:**" in body


def test_danger_box_shows_only_general_police_and_ambulance():
    with SessionLocal() as db:
        values = [n["value"] for n in verified_emergency_numbers(db)]
    assert values == ["112", "191", "193"]  # 18555 is verified but not shown here


def test_assistant_search_finds_the_verified_articles():
    with SessionLocal() as db:
        top = lambda q: [h["title"] for h in retrieve(db, q)]
        assert "Protection from online harm" in top("What should I do if someone is blackmailing me online?")
        assert "Violence in the home" in top("How do I report domestic violence in Ghana?")
        assert "Free legal help" in top("Where can I get legal assistance?")
        assert top("what is the best pizza in accra") == []


def test_later_edits_survive_a_redeploy_but_force_restores():
    with SessionLocal() as db:
        db.query(Organisation).filter_by(slug="chraj").one().hours = "Edited in the admin panel"
        db.commit()
    assert import_verified.run() is False
    assert c.get("/api/organisations/chraj").json()["reviewed"] is True  # untouched by the skipped import
    with SessionLocal() as db:
        assert db.query(Organisation).filter_by(slug="chraj").one().hours == "Edited in the admin panel"
    assert import_verified.run(force=True) is True
    assert c.get("/api/organisations/chraj").json()["hours"] == "Monday to Friday, 8:00 a.m. to 6:00 p.m."


def test_new_legal_wording_reapplies_without_touching_the_directory():
    from app.models import Article, ContentSource
    with SessionLocal() as db:
        db.query(Organisation).filter_by(slug="chraj").one().hours = "Edited in the admin panel"
        db.query(Article).filter_by(slug="free-legal-help").one().body = "Old wording"
        db.query(ContentSource).filter_by(document_type="import-marker", title="plain-language-2026-12-03b").delete()
        db.commit()
    assert import_verified.run() is True  # only the legal part is missing its marker
    with SessionLocal() as db:
        assert db.query(Organisation).filter_by(slug="chraj").one().hours == "Edited in the admin panel"
        assert "Legal Aid Commission" in db.query(Article).filter_by(slug="free-legal-help").one().body
    assert import_verified.run() is False
    import_verified.run(force=True)  # put the directory back for any test that runs after this one
