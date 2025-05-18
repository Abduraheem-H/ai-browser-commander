"""Pydantic schemas for Tasks, their steps and their results."""
from __future__ import annotations

from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict


class TaskCreate(BaseModel):
    """Payload for creating a new automation task."""

    title: str
    prompt: str
    target_url: str | None = None
    agent_type: str = "browser"
    priority: str = "medium"
    max_steps: int = 25
    output_format: str = "json"
    auto_run: bool = True


class TaskOut(BaseModel):
    """Full task representation (mirrors the Task model columns)."""

    model_config = ConfigDict(from_attributes=True)

    id: str
    user_id: str
    title: str
    prompt: str
    target_url: str | None = None
    status: str
    progress: int
    agent_type: str
    priority: str
    max_steps: int
    output_format: str
    error_message: str | None = None
    created_at: datetime
    started_at: datetime | None = None
    completed_at: datetime | None = None
    # Computed/aggregate fields (populated in the router; defaults keep
    # serialization from raw ORM objects safe).
    step_count: int = 0
    has_result: bool = False


class TaskStepOut(BaseModel):
    """A single step in a task's execution timeline."""

    model_config = ConfigDict(from_attributes=True)

    id: str
    task_id: str
    step_number: int
    title: str
    description: str | None = None
    status: str
    screenshot_url: str | None = None
    reasoning: str | None = None
    timestamp: datetime


class TaskResultOut(BaseModel):
    """Structured result produced by a completed task."""

    model_config = ConfigDict(from_attributes=True)

    id: str
    task_id: str
    columns: list[str]
    rows: list[dict[str, Any]]
    summary: str | None = None
    duration_seconds: float
    success: bool
    created_at: datetime
