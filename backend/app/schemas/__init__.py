"""Pydantic schemas for the AI Browser Commander API.

Re-exports every schema class so callers can do e.g.::

    from app.schemas import UserOut, TaskCreate, DashboardStats
"""
from __future__ import annotations

from app.schemas.agent import AgentOut
from app.schemas.api_key import ApiKeyCreate, ApiKeyCreatedOut, ApiKeyOut
from app.schemas.dashboard import ActivityPoint, DashboardStats, SystemStatusItem
from app.schemas.settings import SettingsOut, SettingsUpdate
from app.schemas.task import TaskCreate, TaskOut, TaskResultOut, TaskStepOut
from app.schemas.template import TemplateCreateTaskIn, TemplateOut
from app.schemas.user import LoginIn, RegisterIn, Token, UserOut
from app.schemas.webhook import WebhookCreate, WebhookOut, WebhookRunIn

__all__ = [
    # user
    "UserOut",
    "RegisterIn",
    "LoginIn",
    "Token",
    # task
    "TaskCreate",
    "TaskOut",
    "TaskStepOut",
    "TaskResultOut",
    # agent
    "AgentOut",
    # template
    "TemplateOut",
    "TemplateCreateTaskIn",
    # webhook
    "WebhookCreate",
    "WebhookOut",
    "WebhookRunIn",
    # api key
    "ApiKeyCreate",
    "ApiKeyOut",
    "ApiKeyCreatedOut",
    # dashboard
    "SystemStatusItem",
    "ActivityPoint",
    "DashboardStats",
    # settings
    "SettingsOut",
    "SettingsUpdate",
]
