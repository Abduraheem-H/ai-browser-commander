"""Pydantic schemas for Templates."""
from __future__ import annotations

from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict


class TemplateOut(BaseModel):
    """Public representation of a task template (mirrors Template columns)."""

    model_config = ConfigDict(from_attributes=True)

    id: str
    slug: str
    title: str
    category: str
    description: str
    estimated_time: str
    difficulty: str
    icon: str
    tags: list[str]
    required_inputs: list[dict[str, Any]]
    default_prompt: str
    default_target_url: str | None = None
    steps_preview: list[str]
    popular: bool
    uses: int
    success_rate: float
    created_at: datetime


class TemplateCreateTaskIn(BaseModel):
    """Payload for instantiating a task from a template."""

    inputs: dict[str, Any] = {}
    auto_run: bool = True
