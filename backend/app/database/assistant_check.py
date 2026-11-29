"""Shows why the assistant might not answer. Run from backend/: python -m app.database.assistant_check
Never prints your key or any message text."""
from sqlalchemy import func, select

from app.core.config import settings
from app.database.session import SessionLocal
from app.models import Article, ChatbotKnowledge
from app.services.knowledge import retrieve
from app.services.llm import LLMError, get_provider

QS = ["What constitutes sexual harassment?", "How do I report domestic violence in Ghana?",
      "What should I do if someone is blackmailing me online?", "Where can I get legal assistance?"]

with SessionLocal() as db:
    print("Gemini key set:", "yes" if settings.gemini_api_key else "NO (the assistant returns 'not switched on')")
    print("Model name:", settings.gemini_model)
    print("Preview mode (drafts count as content):", settings.preview_as_reviewed)
    total = db.scalar(select(func.count(Article.id)))
    pub = db.scalar(select(func.count(Article.id)).where(Article.status == "published"))
    print(f"Articles: {total} total, {pub} published")
    print("Search chunks:", db.scalar(select(func.count(ChatbotKnowledge.id))), "(0 means run: python -m app.database.reindex)")
    for q in QS:
        hits = retrieve(db, q)
        print(f"- {q!r}: {len(hits)} matching passages", [h["title"][:30] for h in hits[:2]])
    if not total or (not pub and not settings.preview_as_reviewed):
        print("=> Nothing published and preview mode is off: the assistant will say 'I don't have verified information'. Publish articles or set PREVIEW_AS_REVIEWED=true.")
p = get_provider()
if p:
    try:
        print("Live model test:", repr(p.generate("Reply with the single word OK.", [{"role": "user", "content": "hi"}])[:40]))
    except LLMError as e:
        print("Live model test FAILED:", e, "(404 = wrong model name, 400/403 = bad key, 429 = quota)")

if settings.gemini_api_key:
    import httpx
    try:
        r = httpx.get("https://generativelanguage.googleapis.com/v1beta/models?pageSize=100",
                      headers={"x-goog-api-key": settings.gemini_api_key}, timeout=20)
        r.raise_for_status()
        names = [m["name"].removeprefix("models/") for m in r.json().get("models", [])
                 if "generateContent" in m.get("supportedGenerationMethods", []) and "gemini" in m["name"]]
        print("Models your key can use (put one in GEMINI_MODEL):", ", ".join(names[:15]) or "none found")
        if settings.gemini_model not in names:
            print(f"=> '{settings.gemini_model}' is NOT in that list. This is the likely cause of a 404.")
    except Exception as e:
        print("Could not list models:", type(e).__name__, getattr(getattr(e, "response", None), "status_code", ""))
