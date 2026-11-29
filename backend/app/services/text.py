import re


def slugify(t: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", t.lower().replace("’", "")).strip("-")[:100] or "item"
