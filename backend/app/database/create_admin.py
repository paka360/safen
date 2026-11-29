"""Create or reset an admin account. Run from backend/:
python -m app.database.create_admin you@example.com reviewer
Roles: editor (edits, cannot publish/verify), reviewer (can verify and publish), admin (same as reviewer)."""
import getpass
import sys

from sqlalchemy import select

from app.core.security import hash_password
from app.database.session import SessionLocal
from app.models import AdminUser

if __name__ == "__main__":
    if len(sys.argv) != 3 or sys.argv[2] not in ("editor", "reviewer", "admin"):
        sys.exit("Usage: python -m app.database.create_admin EMAIL editor|reviewer|admin")
    email, role = sys.argv[1].lower(), sys.argv[2]
    pw = getpass.getpass("Password (min 12 characters): ")
    if len(pw) < 12 or pw != getpass.getpass("Repeat password: "):
        sys.exit("Passwords must match and be at least 12 characters.")
    with SessionLocal() as db:
        u = db.scalar(select(AdminUser).where(AdminUser.email == email)) or AdminUser(email=email)
        u.password_hash, u.role, u.is_active = hash_password(pw), role, True
        db.add(u)
        db.commit()
    print(f"Saved {role} account for {email}.")
