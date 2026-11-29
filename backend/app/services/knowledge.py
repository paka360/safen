"""Search over reviewed content only. Chunks are built from articles; retrieval joins back to the
article so unpublishing hides it from the assistant immediately, even before any reindex."""
import re

from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session, selectinload

from app.core.config import settings
from app.models import Article, ChatbotKnowledge, Organisation

CHUNK_CHARS = 900
MIN_RANK = 0.2  # tune against the reviewer test questions


def chunk_article(a: Article) -> list[str]:
    paras = [p.strip() for p in (a.body or "").split("\n\n") if p.strip()]
    chunks, cur = [], ""
    for p in paras:
        if cur and len(cur) + len(p) > CHUNK_CHARS:
            chunks.append(cur)
            cur = ""
        cur = f"{cur}\n\n{p}".strip()
    if cur:
        chunks.append(cur)
    return [f"{a.title}\n\n{c}" for c in chunks]


def reindex_article(db: Session, a: Article):
    for old in db.scalars(select(ChatbotKnowledge).where(ChatbotKnowledge.article_id == a.id)).all():
        db.delete(old)
    db.flush()
    for text in chunk_article(a):
        db.add(ChatbotKnowledge(article_id=a.id, topic=a.category, chunk_text=text, keywords=a.summary))


def reindex_all(db: Session) -> int:
    arts = db.scalars(select(Article)).all()
    for a in arts:
        reindex_article(db, a)
    db.commit()
    return len(arts)


def or_query(text: str) -> str | None:
    words = list(dict.fromkeys(re.findall(r"[a-z]{3,}", text.lower())))[:15]
    return " | ".join(words) or None


def retrieve(db: Session, text: str, limit: int = 5) -> list[dict]:
    qs = or_query(text)
    if not qs:
        return []
    tsq = func.to_tsquery("english", qs)
    rank = func.ts_rank_cd(ChatbotKnowledge.search_vector, tsq).label("rank")
    rows = db.execute(
        select(ChatbotKnowledge, Article, rank).join(Article, Article.id == ChatbotKnowledge.article_id)
        .where(or_(Article.status == "published", settings.preview_as_reviewed), ChatbotKnowledge.search_vector.op("@@")(tsq))
        .order_by(rank.desc()).limit(limit * 3)).all()
    out, per_article = [], {}
    for chunk, art, r in rows:
        if r < MIN_RANK or per_article.get(art.id, 0) >= 2:
            continue
        per_article[art.id] = per_article.get(art.id, 0) + 1
        out.append({"kind": art.kind, "slug": art.slug, "title": art.title, "text": chunk.chunk_text,
                    "last_reviewed_at": art.last_reviewed_at, "rank": float(r)})
        if len(out) == limit:
            break
    return out


def retrieve_orgs(db: Session, text: str, limit: int = 3) -> list[dict]:
    """Verified organisations only, with verified contacts only."""
    qs = or_query(text)
    if not qs:
        return []
    tsq = func.to_tsquery("english", qs)
    rank = func.ts_rank_cd(Organisation.search_vector, tsq).label("rank")
    rows = db.execute(select(Organisation, rank).where(
        or_(Organisation.review_status == "verified", settings.preview_as_reviewed), Organisation.is_active.is_(True),
        Organisation.search_vector.op("@@")(tsq)).options(selectinload(Organisation.contacts))
        .order_by(rank.desc()).limit(limit)).all()
    out = []
    for o, r in rows:
        if r < MIN_RANK:
            continue
        contacts = [f"{c.label or c.type}: {c.value}" for c in o.contacts if c.review_status == "verified" or settings.preview_as_reviewed]
        txt = f"{o.name}. {o.description or ''} Services: {o.services or 'not listed'}. " \
              f"Address: {o.address or 'not listed'}. Hours: {o.hours or 'not listed'}. Contacts: {'; '.join(contacts) or 'none verified'}."
        out.append({"kind": "organisation", "slug": o.slug, "title": o.name, "text": txt,
                    "last_reviewed_at": o.verified_at, "rank": float(r)})
    return out
