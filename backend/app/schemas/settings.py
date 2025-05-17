"""Pydantic schemas for user-facing settings."""
from __future__ import annotations

from pydantic import BaseModel


class SettingsOut(BaseModel):
    """Current settings for the authenticated user."""

    browser_provider: str
    theme: str
    notify_email: bool
    app_name: str


class SettingsUpdate(BaseModel):
    """Partial update of user settings (only provided fields are applied)."""

    browser_provider: str | None = None
    theme: str | None = None
    notify_email: bool | None = None
