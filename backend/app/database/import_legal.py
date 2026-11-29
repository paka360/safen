"""Imports the legal section (content/legal_source.md) as DRAFT articles.
Nothing is public until a reviewer publishes it. Parts E and F (editorial rules, checklist)
are internal notes and are not imported. Only creates MISSING articles, so re-running never overwrites reviewers' edits (add --refresh to reset unpublished drafts).
Run from backend/: python -m app.database.import_legal [path] [--refresh]"""
import re
import sys
from pathlib import Path

from sqlalchemy import select

from app.database.session import SessionLocal
from app.models import Article, ContentSource, LegalResource

DEFAULT = Path(__file__).resolve().parents[2] / "content" / "legal_source.md"
PART_KIND = {"A": ("legal", "law"), "B": ("legal", "international"),
             "C": ("safety", "what you can do"), "D": ("guide", "reporting")}


from app.services.text import slugify  # noqa: E402



def summarise(body: str) -> str:
    for para in body.split("\n\n"):
        text = re.sub(r"\*\*|\[|\]\(.*?\)", "", para).strip()
        if text and not text.startswith(("-", "#")):
            return text if len(text) <= 240 else text[:240].rsplit(" ", 1)[0] + "…"
    return ""


def parse(md: str):
    part, sections, cur = None, [], None
    for line in md.splitlines():
        if line.startswith("# "):
            m = re.match(r"# PART ([A-F])", line)
            part = m.group(1) if m else None  # None = intro or sources list
            cur = None
        elif line.startswith("## ") and part in PART_KIND:
            title = re.sub(r"^\d+\.\s*", "", line[3:]).strip()
            if part == "D":
                if not sections or sections[-1][0] != "D":
                    sections.append(["D", "Reporting and getting help", []])
                sections[-1][2].append(f"### {title}")
                cur = sections[-1][2]
            else:
                sections.append([part, title, []])
                cur = sections[-1][2]
        elif cur is not None:
            cur.append(line)
    return [(p, t, "\n".join(b).strip()) for p, t, b in sections]


def sources(md: str):
    tail = md.split("# PRIMARY AND OFFICIAL SOURCES")[-1]
    return re.findall(r"^\d+\.\s+\[(.+?)\]\((.+?)\)", tail, flags=re.M)


def run(path: Path = DEFAULT, refresh: bool = False):
    md = path.read_text(encoding="utf-8")
    with SessionLocal() as db:
        src_rows = []
        for title, url in sources(md):
            s = db.scalar(select(ContentSource).where(ContentSource.url == url))
            if not s:
                s = ContentSource(title=title, url=url, document_type="official source")
                db.add(s)
            src_rows.append(s)
        db.flush()
        n = 0
        for part, title, body in parse(md):
            kind, cat = PART_KIND[part]
            a = db.scalar(select(Article).where(Article.slug == slugify(title)))
            if a and (a.status == "published" or not refresh):
                continue
            if not a:
                a = Article(slug=slugify(title))
                db.add(a)
            a.kind, a.category, a.title, a.body, a.summary, a.status = kind, cat, title, body, summarise(body), "draft"
            db.flush()
            for lr in db.scalars(select(LegalResource).where(LegalResource.article_id == a.id)).all():
                db.delete(lr)
            num = re.search(r"Act \d+", title)
            if part == "A" and num:
                hit = next((s for s in src_rows if re.search(rf"\b{num.group()}\b", s.title)), None)
                db.add(LegalResource(article_id=a.id, act_name=re.sub(r"\s*\(.*", "", title)[:200],
                                     act_number=num.group(), source_id=hit.id if hit else None))
            n += 1
        db.commit()
        if n:
            from app.services.knowledge import reindex_all
            reindex_all(db)
        print(f"Imported {n} draft articles and {len(src_rows)} sources.")


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    run(Path(args[0]) if args else DEFAULT, refresh="--refresh" in sys.argv)
