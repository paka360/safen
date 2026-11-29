"""Creates the very first admin from BOOTSTRAP_ADMIN_* settings when no admin exists yet."""
import logging

from sqlalchemy import func, select

from app.core.config import settings
from app.core.security import hash_password
from app.database.session import SessionLocal
from app.models import AdminUser

log = logging.getLogger("safen")


def bootstrap_admin() -> bool:
    email, pw = settings.bootstrap_admin_email.strip().lower(), settings.bootstrap_admin_password
    if not email or not pw:
        return False
    if len(pw) < 12:
        log.error("BOOTSTRAP_ADMIN_PASSWORD is shorter than 12 characters; no account created.")
        return False
    try:
        with SessionLocal() as db:
            if db.scalar(select(func.count(AdminUser.id))):
                return False
            db.add(AdminUser(email=email, password_hash=hash_password(pw), role="admin"))
            db.commit()
        log.warning("First admin account created. Remove the BOOTSTRAP_ADMIN_* settings now.")
        return True
    except Exception as e:  # type only: never log details
        log.error("Bootstrap admin failed: %s", type(e).__name__)
        return False
