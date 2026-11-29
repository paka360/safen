import time
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import AttemptLimiter
from app.database.session import get_db
from app.services.assistant import answer
from app.services.llm import get_provider

router = APIRouter(prefix="/api")
chat_limiter = AttemptLimiter(limit=settings.chat_rate_limit, window=600)
_daily = {"day": "", "n": 0}


class Turn(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=1500)


class ChatIn(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    message: str = Field(min_length=1, max_length=1000)
    history: list[Turn] = Field(default_factory=list, max_length=6)


def provider():
    return get_provider()


@router.post("/chat")
def chat(body: ChatIn, request: Request, db: Session = Depends(get_db), llm=Depends(provider)):
    if llm is None:
        raise HTTPException(503, "The assistant is not switched on yet.")
    ip = request.client.host if request.client else "?"
    day = time.strftime("%Y-%m-%d")
    if _daily["day"] != day:
        _daily.update(day=day, n=0)
    if chat_limiter.blocked(ip) or _daily["n"] >= settings.chat_daily_limit:
        raise HTTPException(429, "Too many messages. Please wait a few minutes and try again.")
    chat_limiter.add(ip)
    _daily["n"] += 1
    # Nothing from the conversation is stored or logged. History comes from the browser each time.
    return answer(db, body.message, [t.model_dump() for t in body.history], llm)
