"""Template ORM model — a reusable task template."""

from __future__ import annotations

import uuid
from datetime import datetime

from sqlalchemy import (
    JSON,
    Boolean,
    Column,
    DateTime,
    Float,
    Integer,
    String,
    Text,
)

from app.db.base import Base


class Template(Base):
    __tablename__ = "templates"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    slug = Column(String, unique=True, index=True)
    title = Column(String)
    category = Column(String)
    description = Column(Text)
    estimated_time = Column(String)
    difficulty = Column(String)
    icon = Column(String)
    tags = Column(JSON, default=list)
    required_inputs = Column(JSON, default=list)
    default_prompt = Column(Text)
    default_target_url = Column(String, nullable=True)
    steps_preview = Column(JSON, default=list)
    popular = Column(Boolean, default=False)
    uses = Column(Integer, default=0)
    success_rate = Column(Float, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)
