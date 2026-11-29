from fastapi import Depends, HTTPException, Request
from sqlalchemy.orm import Session

from app.core.security import read_token
from app.database.session import get_db
from app.models import AdminUser

COOKIE = "safen_admin"


def csrf(request: Request):
    """Browsers cannot add this header cross-site without our CORS allow-list permitting it."""
    if request.method not in ("GET", "HEAD", "OPTIONS") and request.headers.get("x-requested-with") != "safen":
        raise HTTPException(403, "Missing request header")


def current_admin(request: Request, db: Session = Depends(get_db)) -> AdminUser:
    data = read_token(request.cookies.get(COOKIE, ""))
    user = db.get(AdminUser, int(data["sub"])) if data else None
    if not user or not user.is_active:
        raise HTTPException(401, "Not signed in")
    return user


def require_reviewer(user: AdminUser = Depends(current_admin)) -> AdminUser:
    if user.role not in ("reviewer", "admin"):
        raise HTTPException(403, "Only a reviewer can do this")
    return user
