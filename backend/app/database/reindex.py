"""Rebuild assistant search chunks for all articles. Run from backend/: python -m app.database.reindex"""
from app.database.session import SessionLocal
from app.services.knowledge import reindex_all

if __name__ == "__main__":
    with SessionLocal() as db:
        print(f"Indexed {reindex_all(db)} articles.")
