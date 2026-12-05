import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api import admin, articles, chat, directory, feedback, opportunities
from app.core.config import settings
from app.core.security import AttemptLimiter
from app.database.bootstrap import bootstrap_admin

log = logging.getLogger("safen")
PROD = settings.environment == "production"
MAX_BODY = 400_000  # bytes; the largest legitimate request is an admin article
api_limiter = AttemptLimiter(limit=settings.api_rate_limit, window=60)
HEADERS = {"X-Content-Type-Options": "nosniff", "X-Frame-Options": "DENY", "Referrer-Policy": "no-referrer"}
if PROD:
    HEADERS["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"


@asynccontextmanager
async def lifespan(_app):
    bootstrap_admin()
    yield


app = FastAPI(title="SAFEN API", lifespan=lifespan,
              docs_url=None if PROD else "/api/docs", openapi_url=None if PROD else "/api/openapi.json")


@app.middleware("http")
async def guard(request: Request, call_next):
    path = request.url.path
    if path.startswith("/api/"):
        ip = request.client.host if request.client else "?"
        if api_limiter.blocked(ip):
            return JSONResponse({"detail": "Too many requests. Please wait a minute and try again."}, 429, headers=HEADERS)
        api_limiter.add(ip)
        length = request.headers.get("content-length", "")
        if length.isdigit() and int(length) > MAX_BODY:
            return JSONResponse({"detail": "Request too large."}, 413, headers=HEADERS)
    response = await call_next(request)
    response.headers.update(HEADERS)
    if path.startswith(("/api/admin", "/api/chat")):
        response.headers["Cache-Control"] = "no-store"
    return response


@app.exception_handler(Exception)
async def unhandled(request: Request, exc: Exception):
    # Log the type and path only: tracebacks can contain submitted text.
    log.error("Unhandled %s on %s", type(exc).__name__, request.url.path)
    return JSONResponse({"detail": "Something went wrong on our side. Please try again."}, 500, headers=HEADERS)


# Added last so it wraps everything, including the guard's error responses.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in settings.cors_origins.split(",") if o.strip()],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Content-Type", "X-Requested-With"],
)
app.include_router(directory.router)
app.include_router(articles.router)
app.include_router(admin.router)
app.include_router(chat.router)
app.include_router(opportunities.router)
app.include_router(feedback.router)


@app.api_route("/api/health", methods=["GET", "HEAD"])  # uptime monitors usually check with HEAD
def health():
    return {"status": "ok"}
