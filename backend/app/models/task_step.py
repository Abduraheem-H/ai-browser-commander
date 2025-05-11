"""TaskStep ORM model — one row per step of a task's execution timeline."""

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


class TaskStep(Base):
    __tablename__ = "task_steps"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    task_id = Column(String(36), ForeignKey("tasks.id"))
    step_number = Column(Integer)
    title = Column(String)
    description = Column(Text, nullable=True)
    status = Column(String, default="pending")
    screenshot_url = Column(String, nullable=True)
    reasoning = Column(Text, nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow)

    # Relationships -----------------------------------------------------------
    task = relationship("Task", back_populates="steps")
