import logging
import os

import httpx
from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Request
from sqlalchemy.orm import Session

from app.core.security import AttemptLimiter
from app.database.session import get_db
from app.models.tables import Feedback
from app.schemas.admin import FeedbackIn

router = APIRouter(prefix="/api")
# Remembers a visitor only in memory (to slow down spam). Nothing about her is written to the database.
limiter = AttemptLimiter(limit=5, window=3600)
log = logging.getLogger("safen")
LABELS = {"wrong_number": "Wrong number or detail", "missing": "Something is missing", "idea": "Idea or comment",
          "scam": "Suspicious listing", "suggestion": "Suggested opportunity", "other": "Other"}


def copy_to_sheet(label: str, message: str, page: str | None) -> None:
    """Optional: also append the message to a Google Sheet (set FEEDBACK_SHEET_URL). A failure never affects the visitor."""
    url = os.environ.get("FEEDBACK_SHEET_URL")
    if not url:
        return
    try:
        httpx.post(url, json={"token": os.environ.get("FEEDBACK_SHEET_TOKEN", ""), "type": label, "message": message, "page": page or ""},
                   timeout=10, follow_redirects=True)
    except Exception as e:  # log the type only, never the message
        log.warning("Copy of feedback to the sheet failed: %s", type(e).__name__)


@router.post("/feedback", status_code=201)
def send_feedback(body: FeedbackIn, request: Request, background: BackgroundTasks, db: Session = Depends(get_db)):
    if body.website:  # hidden field that only bots fill in: pretend it worked
        return {"ok": True}
    ip = request.client.host if request.client else "?"
    if limiter.blocked(ip):
        raise HTTPException(429, "You have already sent a few messages. Please try again later.")
    limiter.add(ip)
    db.add(Feedback(message=f"[{LABELS[body.kind]}] {body.message}", page=body.page))
    db.commit()
    background.add_task(copy_to_sheet, LABELS[body.kind], body.message, body.page)
    return {"ok": True}
