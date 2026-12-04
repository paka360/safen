from datetime import date, datetime

from sqlalchemy import (Boolean, Computed, Date, DateTime, Float, ForeignKey,
                        Index, Integer, String, Text, func)
from sqlalchemy.dialects.postgresql import JSONB, TSVECTOR
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.session import Base


class TimestampMixin:
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now())


def fts(expr: str) -> Computed:
    """Generated full-text column. 'english' is fixed so the expression is immutable."""
    return Computed(f"to_tsvector('english', {expr})", persisted=True)


class ServiceCategory(Base):
    __tablename__ = "service_categories"
    id: Mapped[int] = mapped_column(primary_key=True)
    slug: Mapped[str] = mapped_column(String(80), unique=True)
    name: Mapped[str] = mapped_column(String(120))
    icon: Mapped[str | None] = mapped_column(String(60))
    organisations: Mapped[list["Organisation"]] = relationship(back_populates="category")


class Organisation(TimestampMixin, Base):
    __tablename__ = "organisations"
    id: Mapped[int] = mapped_column(primary_key=True)
    slug: Mapped[str] = mapped_column(String(160), unique=True)
    name: Mapped[str] = mapped_column(String(200))
    category_id: Mapped[int | None] = mapped_column(ForeignKey("service_categories.id"), index=True)
    description: Mapped[str | None] = mapped_column(Text)
    services: Mapped[str | None] = mapped_column(Text)
    address: Mapped[str | None] = mapped_column(String(300))
    region: Mapped[str | None] = mapped_column(String(80))
    website: Mapped[str | None] = mapped_column(String(300))
    hours: Mapped[str | None] = mapped_column(String(200))
    logo_url: Mapped[str | None] = mapped_column(String(300))
    latitude: Mapped[float | None] = mapped_column(Float)
    longitude: Mapped[float | None] = mapped_column(Float)
    verified_at: Mapped[date | None] = mapped_column(Date)  # null => "Not yet verified"
    verified_by: Mapped[str | None] = mapped_column(String(120))
    review_status: Mapped[str] = mapped_column(String(20), default="unreviewed", server_default="unreviewed")
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, server_default="true")
    search_vector = mapped_column(TSVECTOR, fts(
        "coalesce(name,'') || ' ' || coalesce(description,'') || ' ' || coalesce(services,'')"))
    category: Mapped["ServiceCategory | None"] = relationship(back_populates="organisations")
    contacts: Mapped[list["Contact"]] = relationship(
        back_populates="organisation", cascade="all, delete-orphan")
    __table_args__ = (Index("ix_organisations_search", "search_vector", postgresql_using="gin"),)


class Contact(TimestampMixin, Base):
    __tablename__ = "contacts"
    id: Mapped[int] = mapped_column(primary_key=True)
    organisation_id: Mapped[int] = mapped_column(
        ForeignKey("organisations.id", ondelete="CASCADE"), index=True)
    type: Mapped[str] = mapped_column(String(20))  # phone | email | hotline
    value: Mapped[str] = mapped_column(String(200))
    label: Mapped[str | None] = mapped_column(String(120))
    is_emergency: Mapped[bool] = mapped_column(Boolean, default=False, server_default="false")
    verified_at: Mapped[date | None] = mapped_column(Date)
    review_status: Mapped[str] = mapped_column(String(20), default="unreviewed", server_default="unreviewed")
    organisation: Mapped["Organisation"] = relationship(back_populates="contacts")


class ContentSource(TimestampMixin, Base):
    __tablename__ = "content_sources"
    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str] = mapped_column(String(300))
    publisher: Mapped[str | None] = mapped_column(String(200))
    url: Mapped[str | None] = mapped_column(String(500))
    document_type: Mapped[str | None] = mapped_column(String(60))  # act | guideline | report
    retrieved_at: Mapped[date | None] = mapped_column(Date)
    last_reviewed_at: Mapped[date | None] = mapped_column(Date)
    reviewed_by: Mapped[str | None] = mapped_column(String(120))


class Article(TimestampMixin, Base):
    __tablename__ = "articles"
    id: Mapped[int] = mapped_column(primary_key=True)
    slug: Mapped[str] = mapped_column(String(160), unique=True)
    kind: Mapped[str] = mapped_column(String(20), index=True)  # legal | health | safety | guide
    category: Mapped[str | None] = mapped_column(String(80))
    title: Mapped[str] = mapped_column(String(250))
    summary: Mapped[str | None] = mapped_column(Text)
    body: Mapped[str | None] = mapped_column(Text)  # markdown
    status: Mapped[str] = mapped_column(String(20), default="draft", server_default="draft")
    sort_order: Mapped[int] = mapped_column(Integer, default=100, server_default="100")
    last_reviewed_at: Mapped[date | None] = mapped_column(Date)
    reviewed_by: Mapped[str | None] = mapped_column(String(200))
    search_vector = mapped_column(TSVECTOR, fts(
        "coalesce(title,'') || ' ' || coalesce(summary,'') || ' ' || coalesce(body,'')"))
    __table_args__ = (Index("ix_articles_search", "search_vector", postgresql_using="gin"),)


class LegalResource(Base):
    __tablename__ = "legal_resources"
    id: Mapped[int] = mapped_column(primary_key=True)
    article_id: Mapped[int] = mapped_column(ForeignKey("articles.id", ondelete="CASCADE"), index=True)
    source_id: Mapped[int | None] = mapped_column(ForeignKey("content_sources.id"))
    act_name: Mapped[str] = mapped_column(String(200))
    act_number: Mapped[str | None] = mapped_column(String(40))
    section_refs: Mapped[str | None] = mapped_column(Text)


class HealthResource(Base):
    __tablename__ = "health_resources"
    id: Mapped[int] = mapped_column(primary_key=True)
    article_id: Mapped[int] = mapped_column(ForeignKey("articles.id", ondelete="CASCADE"), index=True)
    source_id: Mapped[int | None] = mapped_column(ForeignKey("content_sources.id"))
    symptoms: Mapped[str | None] = mapped_column(Text)
    when_to_seek_care: Mapped[str | None] = mapped_column(Text)
    facility_notes: Mapped[str | None] = mapped_column(Text)


class ChatbotKnowledge(TimestampMixin, Base):
    __tablename__ = "chatbot_knowledge"
    id: Mapped[int] = mapped_column(primary_key=True)
    source_id: Mapped[int | None] = mapped_column(ForeignKey("content_sources.id"), index=True)
    article_id: Mapped[int | None] = mapped_column(ForeignKey("articles.id", ondelete="CASCADE"), index=True)
    topic: Mapped[str | None] = mapped_column(String(80))
    chunk_text: Mapped[str] = mapped_column(Text)
    keywords: Mapped[str | None] = mapped_column(Text)  # plain-language phrasings
    search_vector = mapped_column(TSVECTOR, fts(
        "coalesce(chunk_text,'') || ' ' || coalesce(keywords,'')"))
    __table_args__ = (Index("ix_knowledge_search", "search_vector", postgresql_using="gin"),)


class AdminUser(Base):
    __tablename__ = "admin_users"
    id: Mapped[int] = mapped_column(primary_key=True)
    email: Mapped[str] = mapped_column(String(200), unique=True)
    password_hash: Mapped[str] = mapped_column(String(300))
    role: Mapped[str] = mapped_column(String(20), default="editor", server_default="editor")
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, server_default="true")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    last_login_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))


class Feedback(Base):
    """Anonymous: no IP, no email, no user link."""
    __tablename__ = "feedback"
    id: Mapped[int] = mapped_column(primary_key=True)
    message: Mapped[str] = mapped_column(Text)
    page: Mapped[str | None] = mapped_column(String(120))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class Opportunity(TimestampMixin, Base):
    """An opportunity for women (scholarship, training, funding, job). Shown only once a reviewer has verified it."""
    __tablename__ = "opportunities"
    id: Mapped[int] = mapped_column(primary_key=True)
    slug: Mapped[str] = mapped_column(String(160), unique=True)
    title: Mapped[str] = mapped_column(String(250))
    organiser: Mapped[str] = mapped_column(String(200))
    category: Mapped[str] = mapped_column(String(30), index=True)  # scholarship | job | internship | grant | training | mentorship | business | volunteer | other
    summary: Mapped[str | None] = mapped_column(Text)
    who_can_apply: Mapped[str | None] = mapped_column(Text)
    apply_url: Mapped[str | None] = mapped_column(String(500))  # the organiser's own page
    how_to_apply: Mapped[str | None] = mapped_column(Text)  # e.g. "Email careers@... with the subject ..."
    no_fee_confirmed: Mapped[bool] = mapped_column(Boolean, default=False, server_default="false")
    location: Mapped[str | None] = mapped_column(String(80))
    deadline: Mapped[date | None] = mapped_column(Date)  # null => no deadline listed
    verified_at: Mapped[date | None] = mapped_column(Date)
    verified_by: Mapped[str | None] = mapped_column(String(120))
    review_status: Mapped[str] = mapped_column(String(20), default="unreviewed", server_default="unreviewed")
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, server_default="true")
