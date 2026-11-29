import time
from datetime import datetime, timedelta, timezone

import jwt
from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError

from app.core.config import settings

_hasher = PasswordHasher()
_DUMMY = _hasher.hash("not-a-real-password")  # equalises timing for unknown emails
TOKEN_HOURS = 8


def hash_password(p: str) -> str:
    return _hasher.hash(p)


def check_password(stored: str | None, given: str) -> bool:
    try:
        return _hasher.verify(stored or _DUMMY, given) and stored is not None
    except VerifyMismatchError:
        return False
    except Exception:
        return False


def make_token(user_id: int, role: str) -> str:
    exp = datetime.now(timezone.utc) + timedelta(hours=TOKEN_HOURS)
    return jwt.encode({"sub": str(user_id), "role": role, "exp": exp}, settings.jwt_secret, algorithm="HS256")


def read_token(token: str) -> dict | None:
    try:
        return jwt.decode(token, settings.jwt_secret, algorithms=["HS256"])
    except jwt.PyJWTError:
        return None


class AttemptLimiter:
    """In-memory login throttle (per server process). Fine for one instance."""

    def __init__(self, limit: int, window: int):
        self.limit, self.window, self.hits = limit, window, {}

    def _recent(self, key):
        now = time.time()
        self.hits[key] = [t for t in self.hits.get(key, []) if now - t < self.window]
        return self.hits[key]

    def blocked(self, key) -> bool:
        return len(self._recent(key)) >= self.limit

    def add(self, key):
        self._recent(key).append(time.time())

    def clear(self, key):
        self.hits.pop(key, None)


login_limiter = AttemptLimiter(limit=5, window=15 * 60)
ip_limiter = AttemptLimiter(limit=20, window=15 * 60)
