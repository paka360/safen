import re
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

PHONE = re.compile(r"^[+0-9 ()-]{3,30}$")
EMAIL = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


class Base(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)


class LoginIn(Base):
    email: str = Field(max_length=200)
    password: str = Field(min_length=1, max_length=200)


class ContactIn(Base):
    type: Literal["phone", "email", "hotline"]
    value: str = Field(min_length=3, max_length=200)
    label: str | None = Field(None, max_length=120)
    is_emergency: bool = False

    @model_validator(mode="after")
    def check_value(self):
        ok = EMAIL.match(self.value) if self.type == "email" else PHONE.match(self.value)
        if not ok:
            raise ValueError(f"Invalid {self.type} value")
        return self


class OrgIn(Base):
    name: str = Field(min_length=1, max_length=200)
    category_slug: str | None = Field(None, max_length=80)
    description: str | None = Field(None, max_length=2000)
    services: str | None = Field(None, max_length=2000)
    address: str | None = Field(None, max_length=300)
    region: str | None = Field(None, max_length=80)
    website: str | None = Field(None, max_length=300)
    hours: str | None = Field(None, max_length=200)
    latitude: float | None = Field(None, ge=-90, le=90)
    longitude: float | None = Field(None, ge=-180, le=180)
    is_active: bool = True
    contacts: list[ContactIn] = Field(default_factory=list, max_length=20)

    @field_validator("website")
    @classmethod
    def https_only(cls, v):
        if v and not re.match(r"^https?://", v):
            raise ValueError("Website must start with http:// or https://")
        return v or None


class ArticleIn(Base):
    title: str = Field(min_length=1, max_length=250)
    kind: Literal["legal", "health", "safety", "guide"]
    category: str | None = Field(None, max_length=80)
    summary: str | None = Field(None, max_length=1000)
    body: str | None = Field(None, max_length=100000)
