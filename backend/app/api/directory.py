from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.database.session import get_db
from app.models import Organisation, ServiceCategory
from app.services.directory import org_out, search_orgs

router = APIRouter(prefix="/api")


@router.get("/categories")
def categories(db: Session = Depends(get_db)):
    rows = db.scalars(select(ServiceCategory).order_by(ServiceCategory.name)).all()
    return [{"id": c.id, "slug": c.slug, "name": c.name, "icon": c.icon} for c in rows]


@router.get("/organisations")
def organisations(q: str | None = Query(None, max_length=100),
                  category: str | None = Query(None, max_length=80),
                  db: Session = Depends(get_db)):
    return [org_out(o) for o in search_orgs(db, q, category)]


@router.get("/organisations/{slug}")
def organisation(slug: str, db: Session = Depends(get_db)):
    o = db.scalar(select(Organisation).where(Organisation.slug == slug, Organisation.is_active.is_(True))
                  .options(selectinload(Organisation.contacts), selectinload(Organisation.category)))
    if not o:
        raise HTTPException(404, "Organisation not found")
    return org_out(o)
