"""TaskResult ORM model — extracted tabular data + run summary for a task."""

from __future__ import annotations

import uuid
from datetime import datetime

from sqlalchemy import (
    JSON,
    Boolean,
    Column,
    DateTime,
    Float,
    ForeignKey,
    String,
    Text,
)
from sqlalchemy.orm import relationship

from app.db.base import Base


class TaskResult(Base):
    __tablename__ = "task_results"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    task_id = Column(String(36), ForeignKey("tasks.id"))
    columns = Column(JSON, default=list)
    rows = Column(JSON, default=list)
    summary = Column(Text, nullable=True)
    duration_seconds = Column(Float, default=0)
    success = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships -----------------------------------------------------------
    task = relationship("Task", back_populates="results")
