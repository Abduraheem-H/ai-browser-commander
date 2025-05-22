"""Service layer for AI Browser Commander.

Exposes the demo automation engine (``task_executor``), the browser agent
abstraction, and the optional real-browser adapters. Nothing here imports
Playwright at module top level — it is loaded lazily only when actually needed.
"""

from app.services import task_executor
from app.services.browser_agent import BrowserAgent
from app.services.openclaw_adapter import OpenClawAdapter

__all__ = ["task_executor", "BrowserAgent", "OpenClawAdapter"]
