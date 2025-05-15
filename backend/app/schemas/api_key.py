"""Pydantic schemas for API Keys."""
from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, ConfigDict


class ApiKeyCreate(BaseModel):
    """Payload for creating a new API key."""

    name: str
    scopes: list[str] = []


class ApiKeyOut(BaseModel):
    """Public representation of an API key (never includes the plaintext)."""

    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    masked: str
    key_prefix: str
    scopes: list[str]
    created_at: datetime
    last_used: datetime | None = None
    active: bool


class ApiKeyCreatedOut(ApiKeyOut):
    """Returned once on creation: includes the plaintext key (shown once)."""

    key: str
