"""FastAPI application entrypoint.

Wires up CORS, static file serving, the REST API router (under `/api`) and the
WebSocket router (mounted at the root). On startup the database is initialized
and, when `AUTO_SEED` is enabled, demo data is seeded so the app is immediately
usable.

The `app` object is importable as `from app.main import app` (used by uvicorn
and tests).

NOTE: heavy/optional dependencies such as Playwright are imported lazily inside
the services that need them — never at module import time here — so the app
starts cleanly even when the browser drivers are not installed.
"""

from __future__ import annotations

import asyncio
import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.api.router import api_router
from app.core.config import settings
from app.db.session import init_db
from app.seed import seed
from app.services import task_executor
from app.websocket.routes import ws_router

# --- Static files directory -------------------------------------------------
# Lives at backend/app/static. Created on import so the mount never fails on a
# fresh checkout. The demo Playwright runner writes screenshots under shots/.
_STATIC_DIR = os.path.join(os.path.dirname(__file__), "static")
os.makedirs(_STATIC_DIR, exist_ok=True)

app = FastAPI(title=settings.APP_NAME)

# --- CORS -------------------------------------------------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Static mount -----------------------------------------------------------
app.mount("/static", StaticFiles(directory=_STATIC_DIR), name="static")

# --- Routers ----------------------------------------------------------------
app.include_router(api_router, prefix="/api")
app.include_router(ws_router)


@app.get("/")
def root() -> dict:
    """Service metadata / liveness root."""
    return {"name": settings.APP_NAME, "version": "2.4.1", "docs": "/docs"}


@app.get("/api/health")
def health() -> dict:
    """Simple health check."""
    return {"status": "ok"}


@app.on_event("startup")
async def on_startup() -> None:
    """Capture the event loop, create tables and seed demo data on boot."""
    # Capture the running loop so synchronous routes (which execute in a
    # threadpool) can schedule background task runs onto it.
    task_executor.set_main_loop(asyncio.get_running_loop())
    init_db()
    if settings.AUTO_SEED:
        seed()
