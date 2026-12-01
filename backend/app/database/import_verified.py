"""Loads the verified directory and articles (content/verified_content.json, made from the reviewed
workbook) as VERIFIED and PUBLISHED content.

Runs once: a marker row records that this version was imported, so redeploying never overwrites later
edits made in the admin panel. Use --force to apply it again (this overwrites those organisations and
articles with the workbook's text).
Run from backend/: python -m app.database.import_verified [--force]"""
import json
import sys
from datetime import date
from pathlib import Path

from sqlalchemy import select

from app.database.session import SessionLocal
from app.models import Article, Contact, ContentSource, Organisation, ServiceCategory
from app.services.knowledge import reindex_article
from app.services.text import slugify

DEFAULT = Path(__file__).resolve().parents[2] / "content" / "verified_content.json"


def run(path: Path = DEFAULT, force: bool = False) -> bool:
    data = json.loads(path.read_text(encoding="utf-8"))
    with SessionLocal() as db:
        marker = db.scalar(select(ContentSource).where(ContentSource.title == data["version"],
                                                       ContentSource.document_type == "import-marker"))
        if marker and not force:
            print(f"{data['version']} already imported; skipping (use --force to apply it again).")
            return False
        org_day, art_day = date.fromisoformat(data["orgs_verified_at"]), date.fromisoformat(data["articles_reviewed_at"])

        cats = {}
        for c in data["categories"]:
            row = db.scalar(select(ServiceCategory).where(ServiceCategory.slug == c["slug"])) or ServiceCategory(slug=c["slug"])
            row.name, row.icon = c["name"], c["icon"]
            db.add(row)
            db.flush()
            cats[c["slug"]] = row

        for d in data["organisations"]:
            o = db.scalar(select(Organisation).where(Organisation.slug == d["slug"])) or Organisation(slug=d["slug"])
            db.add(o)
            for k in ("name", "description", "services", "address", "website", "hours"):
                setattr(o, k, d[k])
            o.region, o.is_active = None, True
            o.category_id = cats[d["category"]].id
            o.review_status, o.verified_at, o.verified_by = "verified", org_day, data["verified_by_orgs"]
            o.contacts.clear()
            db.flush()
            for c in d["contacts"]:
                o.contacts.append(Contact(type=c["type"], value=c["value"], label=c["label"], is_emergency=c["is_emergency"],
                                          review_status="verified", verified_at=org_day))

        for a in data["articles"]:
            slug = slugify(a["title"])
            row = db.scalar(select(Article).where(Article.slug == slug)) or Article(slug=slug)
            db.add(row)
            row.kind, row.category, row.title, row.summary, row.body = a["kind"], a["category"], a["title"], a["summary"], a["body"]
            row.status, row.sort_order = "published", a["sort_order"]
            row.last_reviewed_at, row.reviewed_by = art_day, data["verified_by_articles"]
            db.flush()
            reindex_article(db, row)

        # Drop the earlier starter categories that nothing uses any more.
        keep = set(cats)
        for old in db.scalars(select(ServiceCategory)).all():
            if old.slug not in keep and not db.scalar(select(Organisation.id).where(Organisation.category_id == old.id)):
                db.delete(old)

        if not marker:
            db.add(ContentSource(title=data["version"], document_type="import-marker", publisher="SAFEN", retrieved_at=date.today()))
        db.commit()
    print(f"Imported {len(data['organisations'])} organisations and {len(data['articles'])} articles as verified.")
    return True


if __name__ == "__main__":
    run(force="--force" in sys.argv)
