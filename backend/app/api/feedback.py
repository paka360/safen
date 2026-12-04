from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session

from app.core.security import AttemptLimiter
from app.database.session import get_db
from app.models.tables import Feedback
from app.schemas.admin import FeedbackIn

router = APIRouter(prefix="/api")
# Remembers a visitor only in memory (to slow down spam). Nothing about her is written to the database.
limiter = AttemptLimiter(limit=5, window=3600)
LABELS = {"wrong_number": "Wrong number or detail", "missing": "Something is missing", "idea": "Idea or comment",
          "scam": "Suspicious listing", "suggestion": "Suggested opportunity", "other": "Other"}


@router.post("/feedback", status_code=201)
def send_feedback(body: FeedbackIn, request: Request, db: Session = Depends(get_db)):
    if body.website:  # hidden field that only bots fill in: pretend it worked
        return {"ok": True}
    ip = request.client.host if request.client else "?"
    if limiter.blocked(ip):
        raise HTTPException(429, "You have already sent a few messages. Please try again later.")
    limiter.add(ip)
    db.add(Feedback(message=f"[{LABELS[body.kind]}] {body.message}", page=body.page))
    db.commit()
    return {"ok": True}
