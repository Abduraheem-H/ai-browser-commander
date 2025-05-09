"""Task ORM model."""

from __future__ import annotations

import uuid
from datetime import datetime

from sqlalchemy import (
    Column,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
)
from sqlalchemy.orm import relationship

from app.db.base import Base


class Task(Base):
    __tablename__ = "tasks"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(36), ForeignKey("users.id"))
    title = Column(String)
    prompt = Column(Text)
    target_url = Column(String, nullable=True)
    status = Column(String, default="pending")
    progress = Column(Integer, default=0)
    agent_type = Column(String, default="browser")
    priority = Column(String, default="medium")
    max_steps = Column(Integer, default=25)
    output_format = Column(String, default="json")
    error_message = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    started_at = Column(DateTime, nullable=True)
    completed_at = Column(DateTime, nullable=True)

    # Relationships -----------------------------------------------------------
    user = relationship("User", back_populates="tasks")
    steps = relationship(
        "TaskStep",
        back_populates="task",
        order_by="TaskStep.step_number",
        cascade="all, delete-orphan",
    )
    results = relationship(
        "TaskResult",
        back_populates="task",
        cascade="all, delete-orphan",
    )
