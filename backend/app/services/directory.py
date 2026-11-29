from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session, selectinload

from app.core.config import settings
from app.models import Organisation, ServiceCategory


def _visible(obj) -> bool:
    """Contact details are public only after a reviewer marks them verified."""
    return settings.show_unreviewed or settings.preview_as_reviewed or obj.review_status == "verified"


def contact_out(c):
    return {"type": c.type, "value": c.value, "label": c.label,
            "is_emergency": c.is_emergency, "reviewed": c.review_status == "verified" or settings.preview_as_reviewed}


def org_out(o: Organisation) -> dict:
    shown = _visible(o)
    contacts = sorted((c for c in o.contacts if _visible(c)), key=lambda c: not c.is_emergency)
    return {
        "slug": o.slug, "name": o.name, "description": o.description, "services": o.services,
        "category": {"slug": o.category.slug, "name": o.category.name} if o.category else None,
        "address": o.address if shown else None, "region": o.region if shown else None,
        "website": o.website if shown else None, "hours": o.hours if shown else None,
        "contacts": [contact_out(c) for c in contacts],
        "reviewed": o.review_status == "verified" or settings.preview_as_reviewed,
        "verified_at": o.verified_at.isoformat() if o.verified_at and shown else None,
    }


def search_orgs(db: Session, q: str | None, category: str | None) -> list[Organisation]:
    stmt = (select(Organisation).where(Organisation.is_active.is_(True))
            .options(selectinload(Organisation.contacts), selectinload(Organisation.category))
            .order_by(Organisation.name))
    if category:
        stmt = stmt.join(ServiceCategory).where(ServiceCategory.slug == category)
    if q and q.strip():
        like = "%" + q.strip().replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_") + "%"
        stmt = stmt.where(or_(Organisation.name.ilike(like, escape="\\"),
                              Organisation.search_vector.op("@@")(func.websearch_to_tsquery("english", q))))
    return list(db.scalars(stmt).all())
