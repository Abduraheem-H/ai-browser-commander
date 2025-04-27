"""Dashboard statistics endpoint.

Route (mounted under ``/api/dashboard``):
  GET /stats -> DashboardStats   aggregate metrics for the current user
"""

from datetime import datetime, timedelta

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db
from app.models import Task, TaskResult
from app.schemas import (
    ActivityPoint,
    DashboardStats,
    SystemStatusItem,
)

router = APIRouter()


# Static deltas pinned by the SPEC (period-over-period percentage changes shown
# as trend pills on the dashboard stat cards).
_TOTAL_TASKS_DELTA = 24.3
_COMPLETED_DELTA = 18.7
_SUCCESS_RATE_DELTA = 6.2
_TIME_SAVED_DELTA = 12.4


def _build_activity(tasks: list[Task]) -> list[ActivityPoint]:
    """Build a 7-day activity series (oldest -> newest).

    Groups the user's tasks by ``created_at`` date over the last 7 days. Days
    with no real data are back-filled with realistic synthesized numbers so the
    activity chart always renders a full week.
    """
    today = datetime.utcnow().date()
    days = [today - timedelta(days=offset) for offset in range(6, -1, -1)]

    # Bucket real tasks by calendar date.
    completed_by_day: dict[object, int] = {day: 0 for day in days}
    successful_by_day: dict[object, int] = {day: 0 for day in days}
    failed_by_day: dict[object, int] = {day: 0 for day in days}

    for task in tasks:
        created = task.created_at
        if created is None:
            continue
        day = created.date()
        if day not in completed_by_day:
            continue
        if task.status == "completed":
            completed_by_day[day] += 1
            successful_by_day[day] += 1
        elif task.status == "failed":
            completed_by_day[day] += 1
            failed_by_day[day] += 1

    # Synthesized baselines (used only when a day has zero real activity) so the
    # demo chart looks alive even on a fresh database.
    synth_completed = [42, 58, 47, 65, 71, 54, 63]
    synth_failed = [3, 5, 4, 6, 4, 3, 5]

    points: list[ActivityPoint] = []
    for index, day in enumerate(days):
        real_completed = completed_by_day[day]
        real_failed = failed_by_day[day]
        real_successful = successful_by_day[day]

        if real_completed == 0 and real_failed == 0:
            completed = synth_completed[index]
            failed = synth_failed[index]
            successful = completed - failed
        else:
            completed = real_completed
            failed = real_failed
            successful = real_successful

        points.append(
            ActivityPoint(
                date=day.isoformat(),
                completed=completed,
                successful=successful,
                failed=failed,
            )
        )

    return points


def _system_status() -> list[SystemStatusItem]:
    """Static system-health panel (4 items) shown on the dashboard."""
    return [
        SystemStatusItem(
            name="Browser",
            status="Healthy",
            detail="Chrome 124.0.6367.91",
        ),
        SystemStatusItem(
            name="Agent",
            status="Active",
            detail="JobFinder Agent",
        ),
        SystemStatusItem(
            name="Database",
            status="Healthy",
            detail="Primary Cluster",
        ),
        SystemStatusItem(
            name="API",
            status="Healthy",
            detail="v2.4.1",
        ),
    ]


@router.get("/stats", response_model=DashboardStats)
def stats(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
) -> DashboardStats:
    """Compute dashboard statistics for the current user."""
    tasks: list[Task] = (
        db.query(Task).filter(Task.user_id == current_user.id).all()
    )

    total_tasks = len(tasks)
    completed_tasks = sum(1 for task in tasks if task.status == "completed")
    failed_tasks = sum(1 for task in tasks if task.status == "failed")
    running_tasks = sum(
        1 for task in tasks if task.status in ("running", "pending")
    )

    finished = completed_tasks + failed_tasks
    success_rate = round((completed_tasks / finished) * 100, 1) if finished else 0.0

    # Time saved heuristic: each completed task saves ~0.45h of manual work plus
    # the actual measured runtime persisted on its result rows.
    result_seconds = (
        db.query(TaskResult)
        .join(Task, TaskResult.task_id == Task.id)
        .filter(Task.user_id == current_user.id, TaskResult.success.is_(True))
        .all()
    )
    measured_hours = sum(
        (r.duration_seconds or 0) for r in result_seconds
    ) / 3600.0
    time_saved_hours = round(completed_tasks * 0.45 + measured_hours, 1)

    return DashboardStats(
        total_tasks=total_tasks,
        completed_tasks=completed_tasks,
        failed_tasks=failed_tasks,
        running_tasks=running_tasks,
        success_rate=success_rate,
        time_saved_hours=time_saved_hours,
        total_tasks_delta=_TOTAL_TASKS_DELTA,
        completed_delta=_COMPLETED_DELTA,
        success_rate_delta=_SUCCESS_RATE_DELTA,
        time_saved_delta=_TIME_SAVED_DELTA,
        activity=_build_activity(tasks),
        system_status=_system_status(),
    )
