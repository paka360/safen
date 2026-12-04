from datetime import date, timedelta

import pytest
from fastapi.testclient import TestClient

from app.core.config import settings
from app.database.session import SessionLocal
from app.main import app
from app.models.tables import Feedback, Opportunity

c = TestClient(app)


@pytest.fixture(autouse=True)
def clean(monkeypatch):
    monkeypatch.setattr(settings, "show_unreviewed", False)
    monkeypatch.setattr(settings, "preview_as_reviewed", False)
    with SessionLocal() as db:
        db.query(Opportunity).delete()
        db.query(Feedback).delete()
        db.commit()


def add(slug, **kw):
    base = dict(slug=slug, title=slug, organiser="Test body", category="training", review_status="verified", is_active=True)
    with SessionLocal() as db:
        db.add(Opportunity(**{**base, **kw}))
        db.commit()


def test_only_verified_and_current_opportunities_show():
    add("verified-open", deadline=date.today() + timedelta(days=10))
    add("verified-no-deadline")
    add("not-checked", review_status="unreviewed")
    add("expired", deadline=date.today() - timedelta(days=1))
    add("switched-off", is_active=False)
    slugs = [o["slug"] for o in c.get("/api/opportunities").json()]
    assert slugs == ["verified-open", "verified-no-deadline"]  # soonest deadline first, no deadline last


def test_category_filter():
    add("a", category="internship")
    add("b", category="grant")
    assert [o["slug"] for o in c.get("/api/opportunities", params={"category": "internship"}).json()] == ["a"]
    assert c.get("/api/opportunities", params={"category": "nonsense"}).status_code == 422


def test_feedback_is_stored_without_anything_about_the_sender():
    r = c.post("/api/feedback", json={"kind": "wrong_number", "message": "The DOVVSU number does not connect", "page": "DOVVSU"})
    assert r.status_code == 201
    with SessionLocal() as db:
        row = db.query(Feedback).one()
        assert row.message.startswith("[Wrong number or detail]") and row.page == "DOVVSU"
        assert {col.name for col in Feedback.__table__.columns} == {"id", "message", "page", "created_at"}


def test_feedback_rejects_short_messages_and_ignores_bots():
    assert c.post("/api/feedback", json={"kind": "idea", "message": "hi"}).status_code == 422
    assert c.post("/api/feedback", json={"kind": "idea", "message": "buy cheap things now", "website": "http://spam"}).status_code == 201
    with SessionLocal() as db:
        assert db.query(Feedback).count() == 0  # the bot's message was dropped


def test_new_fields_and_scam_reports():
    add("full", how_to_apply="Email careers@example.org", no_fee_confirmed=True)
    o = c.get("/api/opportunities").json()[0]
    assert o["how_to_apply"] == "Email careers@example.org" and o["no_fee_confirmed"] is True
    assert c.post("/api/feedback", json={"kind": "scam", "message": "Asked me to pay a fee", "page": "Full"}).status_code == 201
    with SessionLocal() as db:
        assert db.query(Feedback).one().message.startswith("[Suspicious listing]")
