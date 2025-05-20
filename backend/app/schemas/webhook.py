"""Pydantic schemas for Webhooks (inbound task triggers)."""
from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, ConfigDict


class WebhookCreate(BaseModel):
    """Payload for creating a new webhook."""

    name: str
    target_type: str = "generic"
    default_prompt: str | None = None
    default_target_url: str | None = None


class WebhookOut(BaseModel):
    """Public representation of a webhook.

    ``trigger_url`` is the full public URL clients POST to in order to fire
    this webhook (built in the router from the stored token).
    """

    model_config = ConfigDict(from_attributes=True)

    id: str
    user_id: str
    name: str
    target_type: str
    token: str
    active: bool
    default_prompt: str | None = None
    default_target_url: str | None = None
    created_at: datetime
    last_triggered: datetime | None = None
    trigger_count: int
    # Full public trigger URL, e.g.
    # http://localhost:8000/api/webhooks/run-task?token=<token>
    trigger_url: str


class WebhookRunIn(BaseModel):
    """Payload accepted by the public /webhooks/run-task endpoint."""

    prompt: str
    target_url: str | None = None
    title: str | None = None
