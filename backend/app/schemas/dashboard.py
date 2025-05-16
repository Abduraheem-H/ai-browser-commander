"""Pydantic schemas for the dashboard stats endpoint."""
from __future__ import annotations

from pydantic import BaseModel


class SystemStatusItem(BaseModel):
    """One row in the System Status panel."""

    name: str
    status: str
    detail: str


class ActivityPoint(BaseModel):
    """A single day in the 7-day task activity series."""

    date: str
    completed: int
    successful: int
    failed: int


class DashboardStats(BaseModel):
    """Aggregated dashboard metrics for the current user."""

    total_tasks: int
    completed_tasks: int
    failed_tasks: int
    running_tasks: int
    success_rate: float
    time_saved_hours: float
    total_tasks_delta: float
    completed_delta: float
    success_rate_delta: float
    time_saved_delta: float
    activity: list[ActivityPoint]
    system_status: list[SystemStatusItem]
