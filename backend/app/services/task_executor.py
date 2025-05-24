"""Demo automation engine.

``task_executor`` simulates an autonomous browser-automation run for a task. It
walks a fixed pipeline of steps, persisting ``TaskStep`` rows and a final
``TaskResult`` to the database while broadcasting live events over the websocket
connection manager so the frontend's live-task page animates believably.

Everything here is deterministic (no ``random``) so runs are reproducible and
the UI is consistent. The places where a *real* Playwright / OpenClaw /
Browser-Use run would replace the simulation are clearly marked.

Public API:
    start_task(task_id)  -> schedule async execution
    stop_task(task_id)   -> request graceful cancellation

Websocket event shapes (pinned — the frontend depends on these exactly):
    {"type": "status",    "status": str, "task": {...}}
    {"type": "step",      "step": {step_number,title,description,status,screenshot_url,reasoning,timestamp,...}}
    {"type": "reasoning", "message": str, "timestamp": iso}
    {"type": "log",       "level": "info", "message": str, "timestamp": iso}
    {"type": "progress",  "progress": int, "current_step": str, "elapsed": float, "eta": float}
    {"type": "result",    "result": {...}}
    {"type": "done",      "status": "completed"|"stopped"|"failed", "task"?: {...}, "error"?: str}
"""

from __future__ import annotations

import asyncio
import uuid
from datetime import datetime
from typing import Dict, List, Optional, Tuple

from app.core.config import settings
from app.db.session import SessionLocal
from app.models import Task, TaskResult, TaskStep
from app.services.browser_agent import BrowserAgent
from app.websocket.manager import manager

# --------------------------------------------------------------------------- #
# Module-level run registry
# --------------------------------------------------------------------------- #
# task_id -> the handle running _run for that task (asyncio.Task or Future).
_running: Dict[str, object] = {}
# task_id -> stop flag. We use a plain bool dict (checked each loop iteration)
# which works regardless of which event loop set it.
_stop_flags: Dict[str, bool] = {}
# The main FastAPI/uvicorn event loop, captured at startup via set_main_loop().
# Sync routes run in a threadpool worker (no running loop of their own), so we
# schedule the coroutine onto this captured loop with run_coroutine_threadsafe.
_main_loop: Optional[asyncio.AbstractEventLoop] = None


def set_main_loop(loop: asyncio.AbstractEventLoop) -> None:
    """Record the application's primary event loop (called on startup).

    This lets ``start_task`` schedule background runs from synchronous request
    handlers, which execute in a threadpool where no event loop is running.
    """
    global _main_loop
    _main_loop = loop


# --------------------------------------------------------------------------- #
# Demo pipeline definition
# --------------------------------------------------------------------------- #
# Each tuple: (title, description, reasoning line shown in the live feed).
# The final "Completed" step has no work — it marks the run as finished.
_PIPELINE: List[Tuple[str, str, str]] = [
    ("Planning", "Analyzing task requirements",
     "Breaking the goal into concrete browser actions and an extraction plan."),
    ("Opening Browser", "Launching browser and navigating",
     "Spinning up a headless browser session and preparing a clean context."),
    ("Navigating", "Loading target page",
     "Resolving the target URL and waiting for the page to finish loading."),
    ("Searching", "Searching for matching results",
     "Applying filters and locating elements that match the requested criteria."),
    ("Extracting Data", "Extracting structured data",
     "Reading the matched elements and normalizing them into structured rows."),
    ("Validating", "Validating extracted data",
     "Checking the extracted records for completeness and obvious errors."),
    ("Saving Results", "Persisting to database",
     "Writing the validated dataset to storage and preparing the export."),
    ("Completed", "Task finished", "All steps completed successfully."),
]


def _iso_now() -> str:
    """Current UTC time as an ISO-8601 string (matches DateTime serialization)."""
    return datetime.utcnow().isoformat()


def _step_sleep(index: int) -> float:
    """Deterministic per-step delay between 1.0s and 1.8s (no randomness)."""
    return 1.0 + (index % 4) * 0.2


def _task_payload(task: Task) -> dict:
    """Serialize the fields of a Task the frontend needs for live updates."""
    return {
        "id": task.id,
        "title": task.title,
        "status": task.status,
        "progress": task.progress,
        "agent_type": task.agent_type,
        "priority": task.priority,
        "target_url": task.target_url,
        "error_message": task.error_message,
        "created_at": task.created_at.isoformat() if task.created_at else None,
        "started_at": task.started_at.isoformat() if task.started_at else None,
        "completed_at": task.completed_at.isoformat() if task.completed_at else None,
    }


def _step_payload(step: TaskStep) -> dict:
    """Serialize a TaskStep into the pinned websocket step shape."""
    return {
        "id": step.id,
        "task_id": step.task_id,
        "step_number": step.step_number,
        "title": step.title,
        "description": step.description,
        "status": step.status,
        "screenshot_url": step.screenshot_url,
        "reasoning": step.reasoning,
        "timestamp": step.timestamp.isoformat() if step.timestamp else _iso_now(),
    }


# --------------------------------------------------------------------------- #
# Public control API
# --------------------------------------------------------------------------- #
def start_task(task_id: str) -> None:
    """Schedule asynchronous execution of ``task_id``.

    Designed to be called from within a FastAPI async route (so a running event
    loop exists). Falls back gracefully if no loop is running.
    """
    # Clear any stale stop flag and prior history so a re-run starts fresh.
    _stop_flags[task_id] = False
    manager.clear_history(task_id)

    try:
        loop = asyncio.get_running_loop()
    except RuntimeError:
        loop = None

    if loop is not None:
        # Normal path: we're already inside the FastAPI event loop (async route
        # or startup) — schedule the run directly on it.
        _running[task_id] = loop.create_task(_run(task_id))
        return

    if _main_loop is not None:
        # Called from a synchronous route (threadpool worker, no running loop):
        # hand the coroutine to the captured main loop in a thread-safe way so
        # it actually executes and its websocket broadcasts reach connected
        # clients (which live on that same loop).
        _running[task_id] = asyncio.run_coroutine_threadsafe(_run(task_id), _main_loop)
        return

    # Last-resort fallback (e.g. invoked from a standalone script with no app
    # loop): run the coroutine to completion on a dedicated daemon thread.
    import threading

    def _runner() -> None:
        new_loop = asyncio.new_event_loop()
        asyncio.set_event_loop(new_loop)
        try:
            new_loop.run_until_complete(_run(task_id))
        finally:
            new_loop.close()

    thread = threading.Thread(target=_runner, daemon=True)
    _running[task_id] = thread
    thread.start()


def stop_task(task_id: str) -> None:
    """Request graceful cancellation of a running task.

    Sets a stop flag the run loop checks each iteration. The run marks the task
    ``stopped`` and broadcasts a ``done`` event before returning.
    """
    _stop_flags[task_id] = True


def _is_stopped(task_id: str) -> bool:
    return _stop_flags.get(task_id, False)


# --------------------------------------------------------------------------- #
# The simulated run
# --------------------------------------------------------------------------- #
async def _run(task_id: str) -> None:
    """Execute the demo pipeline for ``task_id``.

    Opens a fresh DB session, walks the pipeline, persists steps + a result, and
    broadcasts websocket events throughout. Wrapped in try/except so any failure
    is reported to the client as a ``failed`` done event.
    """
    db = SessionLocal()
    start_ts = datetime.utcnow()

    try:
        task: Optional[Task] = db.query(Task).filter(Task.id == task_id).first()
        if task is None:
            await manager.broadcast(
                task_id,
                {"type": "done", "status": "failed", "error": "Task not found"},
            )
            return

        # --- Mark running ---------------------------------------------------
        task.status = "running"
        task.started_at = start_ts
        task.progress = 0
        task.error_message = None
        db.commit()
        db.refresh(task)

        await manager.broadcast(
            task_id,
            {"type": "status", "status": "running", "task": _task_payload(task)},
        )
        await manager.broadcast(
            task_id,
            {
                "type": "log",
                "level": "info",
                "message": f"Starting task: {task.title}",
                "timestamp": _iso_now(),
            },
        )

        agent = BrowserAgent(provider=settings.BROWSER_PROVIDER)
        total = len(_PIPELINE)
        extracted: Optional[dict] = None

        # Iterate every step except the final "Completed" marker.
        for i in range(total - 1):
            title, description, reasoning = _PIPELINE[i]

            # --- Honor stop requests before doing work for this step --------
            if _is_stopped(task_id):
                await _finish_stopped(db, task, task_id)
                return

            # --- Create the step in 'in_progress' state and broadcast -------
            step = TaskStep(
                id=str(uuid.uuid4()),
                task_id=task_id,
                step_number=i + 1,
                title=title,
                description=description,
                status="in_progress",
                reasoning=reasoning,
                timestamp=datetime.utcnow(),
            )
            db.add(step)
            db.commit()
            db.refresh(step)

            await manager.broadcast(task_id, {"type": "step", "step": _step_payload(step)})
            await manager.broadcast(
                task_id,
                {"type": "reasoning", "message": reasoning, "timestamp": _iso_now()},
            )
            await manager.broadcast(
                task_id,
                {
                    "type": "log",
                    "level": "info",
                    "message": f"{title}: {description}",
                    "timestamp": _iso_now(),
                },
            )

            # ============================================================== #
            # REAL-RUN INTEGRATION POINT
            # In a live run, the work below would be performed by Playwright /
            # OpenClaw / Browser-Use. Each pipeline step maps to real actions:
            #   Opening Browser -> launch browser/context
            #   Navigating      -> page.goto(target_url)
            #   Searching       -> apply filters / locate elements
            #   Extracting Data -> agent.extract(...)  (already wired below)
            #   Saving Results  -> persist + export
            # Here we just simulate latency with a deterministic sleep.
            # ============================================================== #
            await asyncio.sleep(_step_sleep(i))

            # Perform the actual (mock or real) data extraction at the right step.
            if title == "Extracting Data":
                extracted = await agent.extract(
                    prompt=task.prompt,
                    agent_type=task.agent_type,
                    target_url=task.target_url,
                )
                await manager.broadcast(
                    task_id,
                    {
                        "type": "log",
                        "level": "info",
                        "message": f"Extracted {len(extracted.get('rows', []))} records.",
                        "timestamp": _iso_now(),
                    },
                )

            # Persist a TaskResult during the "Saving Results" step.
            if title == "Saving Results":
                if extracted is None:
                    # Safety net: extraction step should have populated this.
                    extracted = await agent.extract(
                        prompt=task.prompt,
                        agent_type=task.agent_type,
                        target_url=task.target_url,
                    )
                duration = (datetime.utcnow() - start_ts).total_seconds()
                result = TaskResult(
                    id=str(uuid.uuid4()),
                    task_id=task_id,
                    columns=extracted.get("columns", []),
                    rows=extracted.get("rows", []),
                    summary=(
                        f"Extracted {len(extracted.get('rows', []))} records "
                        f"for '{task.title}'."
                    ),
                    duration_seconds=round(duration, 2),
                    success=True,
                )
                db.add(result)
                db.commit()
                db.refresh(result)

                await manager.broadcast(
                    task_id,
                    {
                        "type": "result",
                        "result": {
                            "id": result.id,
                            "task_id": result.task_id,
                            "columns": result.columns,
                            "rows": result.rows,
                            "summary": result.summary,
                            "duration_seconds": result.duration_seconds,
                            "success": result.success,
                            "created_at": result.created_at.isoformat()
                            if result.created_at
                            else _iso_now(),
                        },
                    },
                )

            # --- Update progress and broadcast ------------------------------
            progress = int((i + 1) / total * 100)
            task.progress = progress
            db.commit()

            elapsed = (datetime.utcnow() - start_ts).total_seconds()
            # Estimate remaining time from remaining steps * average step delay.
            remaining_steps = (total - 1) - (i + 1)
            eta = round(remaining_steps * 1.3, 1)
            await manager.broadcast(
                task_id,
                {
                    "type": "progress",
                    "progress": progress,
                    "current_step": title,
                    "elapsed": round(elapsed, 1),
                    "eta": eta,
                },
            )

            # --- Mark the step completed and re-broadcast -------------------
            step.status = "completed"
            step.timestamp = datetime.utcnow()
            db.commit()
            db.refresh(step)
            await manager.broadcast(task_id, {"type": "step", "step": _step_payload(step)})

            # Re-check the stop flag after the step's work.
            if _is_stopped(task_id):
                await _finish_stopped(db, task, task_id)
                return

        # --- Final "Completed" marker step -------------------------------------
        final_title, final_desc, final_reason = _PIPELINE[-1]
        final_step = TaskStep(
            id=str(uuid.uuid4()),
            task_id=task_id,
            step_number=total,
            title=final_title,
            description=final_desc,
            status="completed",
            reasoning=final_reason,
            timestamp=datetime.utcnow(),
        )
        db.add(final_step)

        task.status = "completed"
        task.progress = 100
        task.completed_at = datetime.utcnow()
        db.commit()
        db.refresh(task)
        db.refresh(final_step)

        await manager.broadcast(task_id, {"type": "step", "step": _step_payload(final_step)})
        await manager.broadcast(
            task_id,
            {
                "type": "log",
                "level": "info",
                "message": "Task completed successfully.",
                "timestamp": _iso_now(),
            },
        )
        await manager.broadcast(
            task_id,
            {"type": "done", "status": "completed", "task": _task_payload(task)},
        )

    except Exception as exc:  # noqa: BLE001 - report any failure to the client
        try:
            task = db.query(Task).filter(Task.id == task_id).first()
            if task is not None:
                task.status = "failed"
                task.error_message = str(exc)
                task.completed_at = datetime.utcnow()
                db.commit()
        except Exception:
            db.rollback()
        await manager.broadcast(
            task_id,
            {"type": "done", "status": "failed", "error": str(exc)},
        )
    finally:
        # Cleanup the run registry and DB session.
        _running.pop(task_id, None)
        _stop_flags.pop(task_id, None)
        db.close()


async def _finish_stopped(db, task: Task, task_id: str) -> None:
    """Mark a task as stopped and broadcast the terminal ``done`` event."""
    task.status = "stopped"
    task.completed_at = datetime.utcnow()
    db.commit()
    db.refresh(task)
    await manager.broadcast(
        task_id,
        {
            "type": "log",
            "level": "info",
            "message": "Task stopped by user.",
            "timestamp": _iso_now(),
        },
    )
    await manager.broadcast(
        task_id,
        {"type": "done", "status": "stopped", "task": _task_payload(task)},
    )
