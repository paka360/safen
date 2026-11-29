from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = "postgresql+psycopg2://safeher:safeher@localhost:5432/safeher"
    cors_origins: str = "http://localhost:5173"
    jwt_secret: str = "change-me"
    gemini_api_key: str = ""
    # Dev/staging only: show contact details a reviewer has not verified yet.
    show_unreviewed: bool = False
    gemini_model: str = "gemini-2.5-flash"  # check Google's current model names
    gemini_max_tokens: int = 4096  # reply limit; thinking models spend some of it on thinking
    gemini_thinking_level: str = ""  # optional ("low" can shorten thinking on Gemini 3 models); empty = model default
    api_rate_limit: int = 300  # requests per IP per minute across /api
    bootstrap_admin_email: str = ""  # first-run only: creates the first admin if none exists
    bootstrap_admin_password: str = ""
    chat_rate_limit: int = 20  # messages per IP per 10 minutes
    chat_daily_limit: int = 3000  # total messages per day, caps the bill
    # Dev only: shows drafts and unreviewed data as if reviewed, to judge the design. Refused in production.
    preview_as_reviewed: bool = False
    environment: str = "development"  # set to "production" when deployed
    cookie_secure: bool = False  # True in production (HTTPS)
    cookie_samesite: str = "lax"  # "none" if frontend and API are on different sites

    @field_validator("database_url")
    @classmethod
    def use_psycopg2(cls, v: str) -> str:
        """Hosts (Neon, Render, Heroku-style) hand out plain postgres:// or postgresql:// addresses.
        SQLAlchemy 2.1 would pick a different driver from the one we install, so name psycopg2 explicitly."""
        for prefix in ("postgres://", "postgresql://"):
            if v.startswith(prefix):
                return "postgresql+psycopg2://" + v[len(prefix):]
        return v


settings = Settings()


def check_production(s: Settings) -> None:
    """Refuse to start in production with settings that would expose drafts or weaken logins."""
    if s.environment != "production":
        return
    problems = []
    if s.preview_as_reviewed:
        problems.append("PREVIEW_AS_REVIEWED must be off")
    if s.show_unreviewed:
        problems.append("SHOW_UNREVIEWED must be off")
    if len(s.jwt_secret) < 32 or s.jwt_secret == "change-me":
        problems.append("JWT_SECRET must be at least 32 random characters")
    if not s.cookie_secure:
        problems.append("COOKIE_SECURE must be true")
    if problems:
        raise RuntimeError("Unsafe production settings: " + "; ".join(problems))


check_production(settings)
