"""Pydantic schemas for Agents."""
from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, ConfigDict


class AgentOut(BaseModel):
    """Public representation of an automation agent (mirrors Agent columns)."""

    model_config = ConfigDict(from_attributes=True)

    id: str
    slug: str
    name: str
    description: str
    icon: str
    category: str
    capabilities: list[str]
    status: str
    tasks_completed: int
    success_rate: float
    avg_runtime: str
    health: str
    created_at: datetime
