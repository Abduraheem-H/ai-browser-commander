"""API routers package.

Each module here exposes a ``router`` (an ``APIRouter``) that is aggregated by
``app.api.router.api_router`` and mounted under the ``/api`` prefix in
``app.main``.
"""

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

__all__ = [
    "agents",
    "apikeys",
    "auth",
    "dashboard",
    "settings",
    "tasks",
    "templates",
    "webhooks",
]
