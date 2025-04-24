"""Aggregate API router.

Collects every feature router and exposes a single ``api_router`` that
``app.main`` mounts at the ``/api`` prefix. The websocket router lives
separately (``app.websocket.routes.ws_router``) and is mounted at the root.
"""

from fastapi import APIRouter

from app.api.routers import (
    agents,
    apikeys,
    auth,
    dashboard,
    settings,
    tasks,
    templates,
    webhooks,
)

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(dashboard.router, prefix="/dashboard", tags=["dashboard"])
api_router.include_router(tasks.router, prefix="/tasks", tags=["tasks"])
api_router.include_router(agents.router, prefix="/agents", tags=["agents"])
api_router.include_router(templates.router, prefix="/templates", tags=["templates"])
api_router.include_router(webhooks.router, prefix="/webhooks", tags=["webhooks"])
api_router.include_router(apikeys.router, prefix="/apikeys", tags=["apikeys"])
api_router.include_router(settings.router, prefix="/settings", tags=["settings"])

__all__ = ["api_router"]
