from datetime import date

from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.database.session import get_db
from app.models.tables import Opportunity

router = APIRouter(prefix="/api")


@router.get("/opportunities")
def opportunities(category: str | None = Query(None, pattern="^(scholarship|job|internship|grant|training|mentorship|business|volunteer|other)$"),
                  db: Session = Depends(get_db)):
    """Only verified, active listings whose deadline has not passed (unless a dev-only flag is on)."""
    stmt = select(Opportunity).order_by(Opportunity.deadline.asc().nulls_last(), Opportunity.title)
    if not (settings.show_unreviewed or settings.preview_as_reviewed):
        stmt = stmt.where(Opportunity.review_status == "verified", Opportunity.is_active.is_(True))
    stmt = stmt.where((Opportunity.deadline.is_(None)) | (Opportunity.deadline >= date.today()))
    if category:
        stmt = stmt.where(Opportunity.category == category)
    return [{"slug": o.slug, "title": o.title, "organiser": o.organiser, "category": o.category, "summary": o.summary,
             "who_can_apply": o.who_can_apply, "apply_url": o.apply_url, "how_to_apply": o.how_to_apply,
             "no_fee_confirmed": o.no_fee_confirmed, "location": o.location,
             "deadline": o.deadline.isoformat() if o.deadline else None,
             "verified_at": o.verified_at.isoformat() if o.verified_at else None}
            for o in db.scalars(stmt).all()]
