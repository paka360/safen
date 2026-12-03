"""Loads the verified directory and articles (content/verified_content.json, made from the reviewed
workbook) as VERIFIED and PUBLISHED content.

Runs once per part: marker rows record what was imported, so redeploying never overwrites later edits made
in the admin panel. There are two parts with their own marker: the directory (categories, organisations and
health articles, "version") and the legal and safety articles ("legal_version"). Changing only the wording of the legal
articles means bumping "legal_version", which re-applies the legal and safety articles and leaves the directory alone.
Use --force to apply both again (this overwrites them with the file's text).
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


def _marker(db, title):
    return db.scalar(select(ContentSource).where(ContentSource.title == title, ContentSource.document_type == "import-marker"))


def run(path: Path = DEFAULT, force: bool = False) -> bool:
    data = json.loads(path.read_text(encoding="utf-8"))
    legal_version = data.get("legal_version", data["version"])
    with SessionLocal() as db:
        base_marker, legal_marker = _marker(db, data["version"]), _marker(db, legal_version)
        do_base, do_legal = force or not base_marker, force or not legal_marker
        if not (do_base or do_legal):
            print(f"{data['version']} and {legal_version} already imported; skipping (use --force to apply them again).")
            return False
        org_day, art_day = date.fromisoformat(data["orgs_verified_at"]), date.fromisoformat(data["articles_reviewed_at"])

        cats = {}
        for c in data["categories"]:  # always read, so organisations can find their category
            row = db.scalar(select(ServiceCategory).where(ServiceCategory.slug == c["slug"])) or ServiceCategory(slug=c["slug"])
            row.name, row.icon = c["name"], c["icon"]
            db.add(row)
            db.flush()
            cats[c["slug"]] = row

        for d in (data["organisations"] if do_base else []):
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
            in_legal_part = a["kind"] in ("legal", "safety")  # the part that "legal_version" controls
            if (in_legal_part and not do_legal) or (not in_legal_part and not do_base):
                continue
            slug = slugify(a["title"])
            row = db.scalar(select(Article).where(Article.slug == slug)) or Article(slug=slug)
            db.add(row)
            row.kind, row.category, row.title, row.summary, row.body = a["kind"], a["category"], a["title"], a["summary"], a["body"]
            row.status, row.sort_order = "published", a["sort_order"]
            row.last_reviewed_at, row.reviewed_by = art_day, data["verified_by_articles"]
            db.flush()
            reindex_article(db, row)

        # Drop the earlier starter categories that nothing uses any more.
        if do_base:
            keep = set(cats)
            for old in db.scalars(select(ServiceCategory)).all():
                if old.slug not in keep and not db.scalar(select(Organisation.id).where(Organisation.category_id == old.id)):
                    db.delete(old)

        for flag, title, existing in ((do_base, data["version"], base_marker), (do_legal, legal_version, legal_marker)):
            if flag and not existing:
                db.add(ContentSource(title=title, document_type="import-marker", publisher="SAFEN", retrieved_at=date.today()))
        db.commit()
    print(f"Imported: directory and health articles {'yes' if do_base else 'skipped'}, legal articles {'yes' if do_legal else 'skipped'}.")
    return True


if __name__ == "__main__":
    run(force="--force" in sys.argv)
