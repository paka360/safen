import pytest
from fastapi.testclient import TestClient

from app.api import chat as chat_mod
from app.core.config import settings
from app.database import seed
from app.database.session import SessionLocal
from app.main import app
from app.models import Article, Organisation
from app.services.knowledge import reindex_article

c = TestClient(app)


class Fake:
    def __init__(self, text="Keep a diary of incidents [1]."):
        self.text, self.calls = text, []

    def generate(self, system, messages):
        self.calls.append((system, messages))
        return self.text


@pytest.fixture(autouse=True)
def setup(monkeypatch):
    monkeypatch.setattr(settings, "show_unreviewed", False)
    chat_mod.chat_limiter.hits.clear()
    chat_mod._daily.update(day="", n=0)
    yield
    app.dependency_overrides.clear()


@pytest.fixture(scope="module", autouse=True)
def article():
    seed.run()
    with SessionLocal() as db:
        db.query(Article).filter(Article.slug.like("test-quokka%")).delete()
        a = Article(slug="test-quokka-diary", kind="safety", title="Keeping a quokka diary", status="draft",
                    body="A quokka diary is a private record of incidents. Write the date, time, place and what happened. "
                         "Keep the quokka diary somewhere safe. A quokka diary can help when you report to the police.")
        db.add(a); db.flush(); reindex_article(db, a); db.commit()
    yield
    with SessionLocal() as db:
        db.query(Article).filter(Article.slug.like("test-quokka%")).delete()
        db.commit()


def publish(status):
    with SessionLocal() as db:
        db.query(Article).filter_by(slug="test-quokka-diary").one().status = status
        db.commit()


def ask(msg, fake=None, **kw):
    f = fake or Fake()
    app.dependency_overrides[chat_mod.provider] = lambda: f
    return c.post("/api/chat", json={"message": msg, **kw}), f


def test_drafts_are_never_used():
    publish("draft")
    r, f = ask("How do I keep a quokka diary?")
    assert r.json()["grounded"] is False and f.calls == []  # refuses without calling the model


def test_published_content_answers_with_sources():
    publish("published")
    r, f = ask("How do I keep a quokka diary?")
    d = r.json()
    assert d["grounded"] and d["sources"][0]["slug"] == "test-quokka-diary"
    system, msgs = f.calls[0]
    assert "quokka" in system and msgs[-1]["role"] == "user" and "ONLY from the numbered CONTEXT" in system


def test_off_topic_gets_no_model_call():
    publish("published")
    r, f = ask("what is the best pizza in accra")
    assert r.json()["grounded"] is False and f.calls == []


def test_emergency_block_is_independent_of_model():
    publish("published")
    r, _ = ask("he is hitting me right now", fake=Fake(""))
    d = r.json()
    assert d["emergency"] and "danger" in d["emergency"]["message"]
    r, _ = ask("hello how are you")
    assert r.json()["emergency"] is None


def test_emergency_uses_only_verified_numbers():
    with SessionLocal() as db:
        o = db.query(Organisation).filter_by(slug="ghana-police-service").one()
        o.review_status = "verified"
        for x in o.contacts:
            x.review_status = "verified"
        db.commit()
    try:
        r, _ = ask("someone is going to kill me")
        vals = [n["value"] for n in r.json()["emergency"]["numbers"]]
        assert "112" in vals and "191" in vals
    finally:
        with SessionLocal() as db:
            o = db.query(Organisation).filter_by(slug="ghana-police-service").one()
            o.review_status = "unreviewed"
            for x in o.contacts:
                x.review_status = "unreviewed"
            db.commit()
    r, _ = ask("someone is going to kill me")
    assert r.json()["emergency"]["numbers"] == []


def test_model_failure_is_graceful():
    publish("published")
    r, _ = ask("How do I keep a quokka diary?", fake=Fake(""))
    assert r.status_code == 200 and "could not answer" in r.json()["answer"]


def test_validation_and_limits(monkeypatch):
    assert c.post("/api/chat", json={"message": "x" * 1001}).status_code == 422
    assert c.post("/api/chat", json={"message": "hi", "history": [{"role": "system", "content": "x"}]}).status_code == 422
    monkeypatch.setattr(chat_mod.chat_limiter, "limit", 2)
    codes = [ask("hello")[0].status_code for _ in range(3)]
    assert codes == [200, 200, 429]


def test_not_configured_returns_503():
    app.dependency_overrides[chat_mod.provider] = lambda: None
    assert c.post("/api/chat", json={"message": "hi"}).status_code == 503


def test_preview_mode_lets_assistant_use_drafts(monkeypatch):
    publish("draft")
    monkeypatch.setattr(settings, "preview_as_reviewed", True)
    r, f = ask("How do I keep a quokka diary?")
    assert r.json()["grounded"] is True and f.calls
    monkeypatch.setattr(settings, "preview_as_reviewed", False)
    r, f = ask("How do I keep a quokka diary?")
    assert r.json()["grounded"] is False


def test_model_error_names_status_and_google_message(monkeypatch):
    import httpx
    from app.services import llm

    class R:
        def raise_for_status(self):
            raise httpx.HTTPStatusError("x", request=httpx.Request("POST", "http://x"),
                                        response=httpx.Response(404, json={"error": {"message": "models/foo is not found"}}))
    monkeypatch.setattr(llm.httpx, "post", lambda *a, **k: R())
    with pytest.raises(llm.LLMError) as e:
        llm.GeminiProvider().generate("s", [{"role": "user", "content": "private text"}])
    assert "404" in str(e.value) and "not found" in str(e.value) and "private text" not in str(e.value)


def test_truncated_flag_and_token_settings(monkeypatch):
    from app.services import llm
    seen = {}

    class R:
        def raise_for_status(self): pass
        def json(self): return {"candidates": [{"finishReason": "MAX_TOKENS", "content": {"parts": [{"text": "Half an ans"}]}}]}

    def fake_post(url, json=None, **k):
        seen.update(json["generationConfig"]); return R()
    monkeypatch.setattr(llm.httpx, "post", fake_post)
    monkeypatch.setattr(settings, "gemini_max_tokens", 3000)
    monkeypatch.setattr(settings, "gemini_thinking_level", "")
    p = llm.GeminiProvider()
    assert p.generate("s", [{"role": "user", "content": "hi"}]) == "Half an ans" and p.truncated is True
    assert seen["maxOutputTokens"] == 3000 and "thinkingConfig" not in seen
    monkeypatch.setattr(settings, "gemini_thinking_level", "low")
    p.generate("s", [{"role": "user", "content": "hi"}])
    assert seen["thinkingConfig"] == {"thinkingLevel": "low"}


def test_truncated_reaches_the_response():
    publish("published")
    f = Fake("Keep a diary [1]."); f.truncated = True
    r, _ = ask("How do I keep a quokka diary?", fake=f)
    assert r.json()["truncated"] is True
