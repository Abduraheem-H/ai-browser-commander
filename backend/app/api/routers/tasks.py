"""Task management endpoints.

Routes (mounted under ``/api/tasks``):
  GET    ""                 -> list[TaskOut]      list current user's tasks
  POST   ""                 -> TaskOut            create (and optionally run) a task
  GET    /{task_id}         -> TaskOut            fetch one task
  POST   /{task_id}/run     -> TaskOut            (re)start execution
  POST   /{task_id}/stop    -> TaskOut            stop execution
  GET    /{task_id}/steps   -> list[TaskStepOut]  ordered execution steps
  GET    /{task_id}/results -> TaskResultOut      latest extracted result

All endpoints require an authenticated user and verify task ownership.
"""

import uuid
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db
from app.models import Task, TaskResult, TaskStep, User
from app.schemas import TaskCreate, TaskOut, TaskResultOut, TaskStepOut
from app.services import task_executor

router = APIRouter()


def _serialize_task(task: Task, db: Session) -> TaskOut:
    """Convert a Task ORM row into a TaskOut with computed counts.

    ``step_count`` and ``has_result`` are derived from related rows rather than
    stored on the task, so we compute them here for each response.
    """
    step_count = (
        db.query(TaskStep).filter(TaskStep.task_id == task.id).count()
    )
    has_result = (
        db.query(TaskResult).filter(TaskResult.task_id == task.id).first()
        is not None
    )
    out = TaskOut.model_validate(task)
    out.step_count = step_count
    out.has_result = has_result
    return out


def _get_owned_task(task_id: str, db: Session, user: User) -> Task:
    """Load a task by id, enforcing ownership (404 if missing or not owned)."""
    task = db.query(Task).filter(Task.id == task_id).first()
    if task is None or task.user_id != user.id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found.",
        )
    return task


@router.get("", response_model=list[TaskOut])
def list_tasks(
    status_filter: str | None = Query(default=None, alias="status"),
    limit: int = Query(default=50, ge=1, le=500),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[TaskOut]:
    """List the current user's tasks, newest first, optionally by status."""
    query = db.query(Task).filter(Task.user_id == current_user.id)
    if status_filter:
        query = query.filter(Task.status == status_filter)
    tasks = query.order_by(Task.created_at.desc()).limit(limit).all()
    return [_serialize_task(task, db) for task in tasks]


@router.post("", response_model=TaskOut, status_code=status.HTTP_201_CREATED)
def create_task(
    payload: TaskCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> TaskOut:
    """Create a task; if ``auto_run`` is set, kick off execution immediately."""
    task = Task(
        id=str(uuid.uuid4()),
        user_id=current_user.id,
        title=payload.title,
        prompt=payload.prompt,
        target_url=payload.target_url,
        agent_type=payload.agent_type,
        priority=payload.priority,
        max_steps=payload.max_steps,
        output_format=payload.output_format,
        status="pending",
        progress=0,
    )
    db.add(task)
    db.commit()
    db.refresh(task)

    if payload.auto_run:
        task.status = "running"
        task.started_at = datetime.utcnow()
        db.commit()
        db.refresh(task)
        # Hand off to the demo execution engine (background asyncio task that
        # streams steps/logs over the websocket). A real Playwright/OpenClaw run
        # would be scheduled the same way.
        task_executor.start_task(task.id)

    return _serialize_task(task, db)


@router.get("/{task_id}", response_model=TaskOut)
def get_task(
    task_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> TaskOut:
    """Fetch a single task owned by the current user."""
    task = _get_owned_task(task_id, db, current_user)
    return _serialize_task(task, db)


@router.post("/{task_id}/run", response_model=TaskOut)
def run_task(
    task_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> TaskOut:
    """Start (or restart) execution of a task."""
    task = _get_owned_task(task_id, db, current_user)

    task.status = "running"
    task.progress = 0
    task.error_message = None
    task.started_at = datetime.utcnow()
    task.completed_at = None
    db.commit()
    db.refresh(task)

    task_executor.start_task(task.id)
    return _serialize_task(task, db)


@router.post("/{task_id}/stop", response_model=TaskOut)
def stop_task(
    task_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> TaskOut:
    """Stop a running task and mark it stopped."""
    task = _get_owned_task(task_id, db, current_user)

    # Signal the executor to break out of its loop on the next iteration.
    task_executor.stop_task(task.id)

    task.status = "stopped"
    db.commit()
    db.refresh(task)
    return _serialize_task(task, db)


@router.get("/{task_id}/steps", response_model=list[TaskStepOut])
def get_task_steps(
    task_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[TaskStepOut]:
    """Return a task's execution steps ordered by step number."""
    _get_owned_task(task_id, db, current_user)
    steps = (
        db.query(TaskStep)
        .filter(TaskStep.task_id == task_id)
        .order_by(TaskStep.step_number.asc())
        .all()
    )
    return [TaskStepOut.model_validate(step) for step in steps]


@router.get("/{task_id}/results", response_model=TaskResultOut)
def get_task_results(
    task_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> TaskResultOut:
    """Return the latest result for a task (404 if none exist yet)."""
    _get_owned_task(task_id, db, current_user)
    result = (
        db.query(TaskResult)
        .filter(TaskResult.task_id == task_id)
        .order_by(TaskResult.created_at.desc())
        .first()
    )
    if result is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No results for this task yet.",
        )
    return TaskResultOut.model_validate(result)
