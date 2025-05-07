"""Agent ORM model — a globally available automation agent definition."""

from __future__ import annotations

import uuid
from datetime import datetime

from sqlalchemy import (
    JSON,
    Column,
    DateTime,
    Float,
    Integer,
    String,
    Text,
)

from app.db.base import Base


class Agent(Base):
    __tablename__ = "agents"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    slug = Column(String, unique=True, index=True)
    name = Column(String)
    description = Column(Text)
    icon = Column(String)
    category = Column(String)
    capabilities = Column(JSON, default=list)
    status = Column(String, default="active")
    tasks_completed = Column(Integer, default=0)
    success_rate = Column(Float, default=0)
    avg_runtime = Column(String, default="0s")
    health = Column(String, default="Healthy")
    created_at = Column(DateTime, default=datetime.utcnow)
