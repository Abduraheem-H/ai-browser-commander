"""Database engine, session factory and initialization helpers.

The engine is built from `settings.DATABASE_URL`. SQLite needs
`check_same_thread=False` so the connection can be shared across FastAPI's
threadpool and the asyncio task executor used for demo automation.
"""

from __future__ import annotations

from contextlib import contextmanager
from typing import Iterator

from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker

from app.core.config import settings
from app.db.base import Base

# SQLite requires a special connect arg to allow cross-thread usage.
_url = settings.DATABASE_URL
_connect_args: dict = (
    {"check_same_thread": False} if _url.startswith("sqlite") else {}
)

engine = create_engine(
    _url,
    pool_pre_ping=True,
    connect_args=_connect_args,
)

SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)


@contextmanager
def get_session() -> Iterator[Session]:
    """Context-manager yielding a session that is always closed.

    Useful in background tasks / scripts where FastAPI's dependency injection
    is not available.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db() -> None:
    """Create all tables.

    Imports the models package so every ORM class registers itself on
    `Base.metadata` before `create_all` runs. Safe to call repeatedly.
    """
    # Import for side effects: registers all model tables on Base.metadata.
    import app.models  # noqa: F401

    Base.metadata.create_all(bind=engine)
