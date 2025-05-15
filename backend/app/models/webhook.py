"""Webhook ORM model — an inbound trigger that can launch a task."""

from __future__ import annotations

import uuid
from datetime import datetime

from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
)
from sqlalchemy.orm import relationship

from app.db.base import Base


class Webhook(Base):
    __tablename__ = "webhooks"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(36), ForeignKey("users.id"))
    name = Column(String)
    target_type = Column(String, default="generic")
    token = Column(String, unique=True, index=True)
    active = Column(Boolean, default=True)
    default_prompt = Column(Text, nullable=True)
    default_target_url = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    last_triggered = Column(DateTime, nullable=True)
    trigger_count = Column(Integer, default=0)

    # Relationships -----------------------------------------------------------
    user = relationship("User", back_populates="webhooks")
