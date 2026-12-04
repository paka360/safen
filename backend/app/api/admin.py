from datetime import date, datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.api.deps import COOKIE, csrf, current_admin, require_reviewer
from app.core.config import settings
from app.core.security import (TOKEN_HOURS, check_password, ip_limiter, login_limiter, make_token)
from app.database.session import get_db
from app.models import AdminUser, Article, Contact, Organisation, ServiceCategory
from app.models.tables import Feedback, Opportunity
from app.schemas.admin import ArticleIn, LoginIn, OpportunityIn, OrgIn
from app.services.knowledge import reindex_article
from app.services.text import slugify

router = APIRouter(prefix="/api/admin", dependencies=[Depends(csrf)])
protected = APIRouter(dependencies=[Depends(current_admin)])


def unique_slug(db: Session, model, base: str) -> str:
    slug, n = base, 2
    while db.scalar(select(model).where(model.slug == slug)):
        slug, n = f"{base}-{n}", n + 1
    return slug


@router.post("/login")
def login(body: LoginIn, request: Request, response: Response, db: Session = Depends(get_db)):
    ip = request.client.host if request.client else "?"
    key = f"{ip}:{body.email.lower()}"
    if login_limiter.blocked(key) or ip_limiter.blocked(ip):
        raise HTTPException(429, "Too many attempts. Try again later.")
    user = db.scalar(select(AdminUser).where(AdminUser.email == body.email.lower()))
    if not check_password(user.password_hash if user else None, body.password) or not user.is_active:
        login_limiter.add(key); ip_limiter.add(ip)
        raise HTTPException(401, "Wrong email or password")
    login_limiter.clear(key)
    user.last_login_at = datetime.now(timezone.utc)
    db.commit()
    response.set_cookie(COOKIE, make_token(user.id, user.role), httponly=True, secure=settings.cookie_secure,
                        samesite=settings.cookie_samesite, max_age=TOKEN_HOURS * 3600, path="/")
    return {"email": user.email, "role": user.role}


@router.post("/logout")
def logout(response: Response):
    response.delete_cookie(COOKIE, path="/")
    return {"ok": True}


@protected.get("/me")
def me(user: AdminUser = Depends(current_admin)):
    return {"email": user.email, "role": user.role}


# ---------- organisations ----------
def org_admin(o: Organisation) -> dict:
    return {"id": o.id, "slug": o.slug, "name": o.name, "category_slug": o.category.slug if o.category else None,
            "description": o.description, "services": o.services, "address": o.address, "region": o.region,
            "website": o.website, "hours": o.hours, "latitude": o.latitude, "longitude": o.longitude,
            "is_active": o.is_active, "review_status": o.review_status, "verified_at": o.verified_at,
            "verified_by": o.verified_by,
            "contacts": [{"type": c.type, "value": c.value, "label": c.label, "is_emergency": c.is_emergency} for c in o.contacts]}


def load_org(db: Session, org_id: int) -> Organisation:
    o = db.scalar(select(Organisation).where(Organisation.id == org_id)
                  .options(selectinload(Organisation.contacts), selectinload(Organisation.category)))
    if not o:
        raise HTTPException(404, "Organisation not found")
    return o


def apply_org(db: Session, o: Organisation, body: OrgIn):
    cat = None
    if body.category_slug:
        cat = db.scalar(select(ServiceCategory).where(ServiceCategory.slug == body.category_slug))
        if not cat:
            raise HTTPException(422, "Unknown category")
    for k in ("name", "description", "services", "address", "region", "website", "hours", "latitude", "longitude", "is_active"):
        setattr(o, k, getattr(body, k))
    o.category_id = cat.id if cat else None
    o.contacts.clear()
    db.flush()
    for c in body.contacts:
        o.contacts.append(Contact(**c.model_dump()))
    # Any edit removes verification: a reviewer must check the new details again.
    o.review_status, o.verified_at, o.verified_by = "unreviewed", None, None


@protected.get("/organisations")
def list_orgs(db: Session = Depends(get_db)):
    rows = db.scalars(select(Organisation).options(selectinload(Organisation.contacts), selectinload(Organisation.category))
                      .order_by(Organisation.name)).all()
    return [org_admin(o) for o in rows]


@protected.get("/organisations/{org_id}")
def get_org(org_id: int, db: Session = Depends(get_db)):
    return org_admin(load_org(db, org_id))


@protected.post("/organisations", status_code=201)
def create_org(body: OrgIn, db: Session = Depends(get_db)):
    o = Organisation(slug=unique_slug(db, Organisation, slugify(body.name)), name=body.name)
    db.add(o)
    apply_org(db, o, body)
    db.commit()
    return org_admin(load_org(db, o.id))


@protected.put("/organisations/{org_id}")
def update_org(org_id: int, body: OrgIn, db: Session = Depends(get_db)):
    o = load_org(db, org_id)
    apply_org(db, o, body)
    db.commit()
    return org_admin(load_org(db, org_id))


@protected.post("/organisations/{org_id}/verify")
def verify_org(org_id: int, user: AdminUser = Depends(require_reviewer), db: Session = Depends(get_db)):
    o = load_org(db, org_id)
    o.review_status, o.verified_at, o.verified_by = "verified", date.today(), user.email
    for c in o.contacts:
        c.review_status, c.verified_at = "verified", date.today()
    db.commit()
    return org_admin(load_org(db, org_id))


@protected.post("/organisations/{org_id}/unverify")
def unverify_org(org_id: int, user: AdminUser = Depends(require_reviewer), db: Session = Depends(get_db)):
    o = load_org(db, org_id)
    o.review_status, o.verified_at, o.verified_by = "unreviewed", None, None
    for c in o.contacts:
        c.review_status, c.verified_at = "unreviewed", None
    db.commit()
    return org_admin(load_org(db, org_id))


# ---------- articles ----------
def art_admin(a: Article, full=False) -> dict:
    d = {"id": a.id, "slug": a.slug, "kind": a.kind, "category": a.category, "title": a.title, "summary": a.summary,
         "status": a.status, "last_reviewed_at": a.last_reviewed_at, "reviewed_by": a.reviewed_by}
    return {**d, "body": a.body} if full else d


def load_article(db: Session, art_id: int) -> Article:
    a = db.get(Article, art_id)
    if not a:
        raise HTTPException(404, "Article not found")
    return a


@protected.get("/articles")
def list_articles(db: Session = Depends(get_db)):
    return [art_admin(a) for a in db.scalars(select(Article).order_by(Article.kind, Article.title)).all()]


@protected.get("/articles/{art_id}")
def get_article(art_id: int, db: Session = Depends(get_db)):
    return art_admin(load_article(db, art_id), full=True)


@protected.post("/articles", status_code=201)
def create_article(body: ArticleIn, db: Session = Depends(get_db)):
    a = Article(slug=unique_slug(db, Article, slugify(body.title)), status="draft", **body.model_dump())
    db.add(a)
    db.flush()
    reindex_article(db, a)
    db.commit()
    return art_admin(a, full=True)


@protected.put("/articles/{art_id}")
def update_article(art_id: int, body: ArticleIn, user: AdminUser = Depends(current_admin), db: Session = Depends(get_db)):
    a = load_article(db, art_id)
    for k, v in body.model_dump().items():
        setattr(a, k, v)
    if a.status == "published" and user.role == "editor":
        a.status = "draft"  # an editor's change to live content needs a reviewer to publish it again
    reindex_article(db, a)
    db.commit()
    return art_admin(a, full=True)


@protected.post("/articles/{art_id}/publish")
def publish_article(art_id: int, user: AdminUser = Depends(require_reviewer), db: Session = Depends(get_db)):
    a = load_article(db, art_id)
    a.status, a.last_reviewed_at, a.reviewed_by = "published", date.today(), user.email
    reindex_article(db, a)
    db.commit()
    return art_admin(a)


@protected.post("/articles/{art_id}/unpublish")
def unpublish_article(art_id: int, user: AdminUser = Depends(require_reviewer), db: Session = Depends(get_db)):
    a = load_article(db, art_id)
    a.status = "draft"
    db.commit()
    return art_admin(a)


# ---------- opportunities ----------
def opp_admin(o: Opportunity) -> dict:
    return {"id": o.id, "slug": o.slug, "title": o.title, "organiser": o.organiser, "category": o.category,
            "summary": o.summary, "who_can_apply": o.who_can_apply, "apply_url": o.apply_url,
            "how_to_apply": o.how_to_apply, "no_fee_confirmed": o.no_fee_confirmed, "location": o.location,
            "deadline": o.deadline, "is_active": o.is_active, "review_status": o.review_status,
            "verified_at": o.verified_at, "verified_by": o.verified_by}


def load_opp(db: Session, opp_id: int) -> Opportunity:
    o = db.get(Opportunity, opp_id)
    if not o:
        raise HTTPException(404, "Opportunity not found")
    return o


@protected.get("/opportunities")
def list_opps(db: Session = Depends(get_db)):
    return [opp_admin(o) for o in db.scalars(select(Opportunity).order_by(Opportunity.deadline.asc().nulls_last(), Opportunity.title)).all()]


@protected.get("/opportunities/{opp_id}")
def get_opp(opp_id: int, db: Session = Depends(get_db)):
    return opp_admin(load_opp(db, opp_id))


@protected.post("/opportunities", status_code=201)
def create_opp(body: OpportunityIn, db: Session = Depends(get_db)):
    o = Opportunity(slug=unique_slug(db, Opportunity, slugify(body.title)), review_status="unreviewed", **body.model_dump())
    db.add(o)
    db.commit()
    return opp_admin(o)


@protected.put("/opportunities/{opp_id}")
def update_opp(opp_id: int, body: OpportunityIn, db: Session = Depends(get_db)):
    o = load_opp(db, opp_id)
    for k, v in body.model_dump().items():
        setattr(o, k, v)
    o.review_status, o.verified_at, o.verified_by = "unreviewed", None, None  # any edit needs checking again
    db.commit()
    return opp_admin(o)


@protected.post("/opportunities/{opp_id}/verify")
def verify_opp(opp_id: int, user: AdminUser = Depends(require_reviewer), db: Session = Depends(get_db)):
    o = load_opp(db, opp_id)
    o.review_status, o.verified_at, o.verified_by = "verified", date.today(), user.email
    db.commit()
    return opp_admin(o)


@protected.post("/opportunities/{opp_id}/unverify")
def unverify_opp(opp_id: int, user: AdminUser = Depends(require_reviewer), db: Session = Depends(get_db)):
    o = load_opp(db, opp_id)
    o.review_status, o.verified_at, o.verified_by = "unreviewed", None, None
    db.commit()
    return opp_admin(o)


@protected.delete("/opportunities/{opp_id}")
def delete_opp(opp_id: int, user: AdminUser = Depends(require_reviewer), db: Session = Depends(get_db)):
    db.delete(load_opp(db, opp_id))
    db.commit()
    return {"ok": True}


# ---------- feedback ----------
@protected.get("/feedback")
def list_feedback(db: Session = Depends(get_db)):
    rows = db.scalars(select(Feedback).order_by(Feedback.created_at.desc()).limit(300)).all()
    return [{"id": f.id, "message": f.message, "page": f.page, "created_at": f.created_at} for f in rows]


@protected.delete("/feedback/{fb_id}")
def delete_feedback(fb_id: int, db: Session = Depends(get_db)):
    f = db.get(Feedback, fb_id)
    if not f:
        raise HTTPException(404, "Message not found")
    db.delete(f)
    db.commit()
    return {"ok": True}


router.include_router(protected)
