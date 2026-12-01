from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.database.session import get_db
from app.models import Article

router = APIRouter(prefix="/api")


def _brief(a: Article) -> dict:
    return {"slug": a.slug, "kind": a.kind, "category": a.category, "title": a.title,
            "summary": a.summary, "status": "published" if settings.preview_as_reviewed else a.status, "last_reviewed_at": a.last_reviewed_at.isoformat() if a.last_reviewed_at else None}


@router.get("/articles")
def articles(kind: str | None = Query(None, pattern="^(legal|health|safety|guide)$"),
             q: str | None = Query(None, max_length=100), db: Session = Depends(get_db)):
    stmt = select(Article).order_by(Article.sort_order, Article.title)
    if not (settings.show_unreviewed or settings.preview_as_reviewed):  # dev flag also shows drafts
        stmt = stmt.where(Article.status == "published")
    if kind:
        stmt = stmt.where(Article.kind == kind)
    if q and q.strip():
        stmt = stmt.where(Article.search_vector.op("@@")(func.websearch_to_tsquery("english", q)))
    return [_brief(a) for a in db.scalars(stmt).all()]


@router.get("/articles/{slug}")
def article(slug: str, db: Session = Depends(get_db)):
    stmt = select(Article).where(Article.slug == slug)
    if not (settings.show_unreviewed or settings.preview_as_reviewed):
        stmt = stmt.where(Article.status == "published")
    a = db.scalar(stmt)
    if not a:
        raise HTTPException(404, "Article not found")
    return {**_brief(a), "body": a.body}
