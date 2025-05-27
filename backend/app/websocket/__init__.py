"""WebSocket package for AI Browser Commander.

Exposes the connection manager singleton and the websocket router used to
stream live task-execution events to the frontend.
"""

from app.websocket.manager import ConnectionManager, manager
from app.websocket.routes import ws_router

__all__ = ["ConnectionManager", "manager", "ws_router"]
