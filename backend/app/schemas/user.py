"""Pydantic schemas for User auth and profile.

NOTE: We intentionally use plain ``str`` for email fields instead of
``pydantic.EmailStr`` to avoid the optional ``email-validator`` dependency.
"""
from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, ConfigDict


class UserOut(BaseModel):
    """Public representation of a user (safe to return in API responses)."""

    model_config = ConfigDict(from_attributes=True)

    id: str
    email: str
    full_name: str
    plan: str
    avatar_url: str | None = None
    is_active: bool
    browser_provider: str
    theme: str
    notify_email: bool
    created_at: datetime


class RegisterIn(BaseModel):
    """Payload for registering a new account."""

    email: str
    password: str
    full_name: str


class LoginIn(BaseModel):
    """Payload for logging in with email + password."""

    email: str
    password: str


class Token(BaseModel):
    """Auth token bundle returned by /register and /login."""

    access_token: str
    token_type: str = "bearer"
    user: UserOut
