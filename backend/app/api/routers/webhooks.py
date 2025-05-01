"""Webhook endpoints.

Routes (mounted under ``/api/webhooks``):
  GET    ""               -> list[WebhookOut]   list current user's webhooks
  POST   ""               -> WebhookOut         create a webhook (random token)
  DELETE /{webhook_id}     -> {"ok": True}      delete a webhook
  POST   /run-task         -> {task_id,...}     PUBLIC trigger (token via query)
"""

import secrets
import uuid
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db
from app.core.config import settings
from app.models import Task, User, Webhook
from app.schemas import WebhookCreate, WebhookOut, WebhookRunIn
from app.services import task_executor

router = APIRouter()


def _trigger_url(token: str) -> str:
    """Build the full public trigger URL for a webhook token."""
    return f"http://localhost:8000/api/webhooks/run-task?token={token}"


def _serialize_webhook(webhook: Webhook) -> WebhookOut:
    """Convert a Webhook ORM row into a WebhookOut with its trigger URL.

    ``trigger_url`` is a computed (required) field that doesn't exist on the ORM
    row, so we build the schema explicitly rather than via ``model_validate`` to
    avoid a missing-field validation error.
    """
    return WebhookOut(
        id=webhook.id,
        user_id=webhook.user_id,
        name=webhook.name,
        target_type=webhook.target_type,
        token=webhook.token,
        active=webhook.active,
        default_prompt=webhook.default_prompt,
        default_target_url=webhook.default_target_url,
        created_at=webhook.created_at,
        last_triggered=webhook.last_triggered,
        trigger_count=webhook.trigger_count,
        trigger_url=_trigger_url(webhook.token),
    )


@router.get("", response_model=list[WebhookOut])
def list_webhooks(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[WebhookOut]:
    """List the current user's webhooks (newest first)."""
    webhooks = (
        db.query(Webhook)
        .filter(Webhook.user_id == current_user.id)
        .order_by(Webhook.created_at.desc())
        .all()
    )
    return [_serialize_webhook(webhook) for webhook in webhooks]


@router.post("", response_model=WebhookOut, status_code=status.HTTP_201_CREATED)
def create_webhook(
    payload: WebhookCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> WebhookOut:
    """Create a webhook with a random URL-safe token."""
    webhook = Webhook(
        id=str(uuid.uuid4()),
        user_id=current_user.id,
        name=payload.name,
        target_type=payload.target_type,
        token=secrets.token_urlsafe(24),
        active=True,
        default_prompt=payload.default_prompt,
        default_target_url=payload.default_target_url,
    )
    db.add(webhook)
    db.commit()
    db.refresh(webhook)
    return _serialize_webhook(webhook)


@router.delete("/{webhook_id}")
def delete_webhook(
    webhook_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> dict:
    """Delete a webhook owned by the current user."""
    webhook = (
        db.query(Webhook)
        .filter(Webhook.id == webhook_id, Webhook.user_id == current_user.id)
        .first()
    )
    if webhook is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Webhook not found.",
        )
    db.delete(webhook)
    db.commit()
    return {"ok": True}


@router.post("/run-task")
def run_task_via_webhook(
    payload: WebhookRunIn,
    token: str | None = Query(default=None),
    db: Session = Depends(get_db),
) -> dict:
    """PUBLIC endpoint: trigger a task via webhook.

    If a valid, active ``token`` is supplied the task is attributed to that
    webhook's owner and the webhook's trigger counters are bumped. Otherwise
    the task is attributed to the demo user so external integrations work even
    without a token (e.g. quick curl tests from the docs).
    """
    owner: User | None = None
    webhook: Webhook | None = None

    if token:
        webhook = (
            db.query(Webhook)
            .filter(Webhook.token == token, Webhook.active.is_(True))
            .first()
        )
        if webhook is not None:
            owner = (
                db.query(User).filter(User.id == webhook.user_id).first()
            )

    # Fall back to the demo user for token-less or unrecognized triggers.
    if owner is None:
        owner = (
            db.query(User)
            .filter(User.email == settings.DEMO_EMAIL.strip().lower())
            .first()
        )
    if owner is None:
        # As a last resort attribute to the first available user.
        owner = db.query(User).order_by(User.created_at.asc()).first()
    if owner is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="No user available to attribute the task to.",
        )

    # Resolve prompt/target/title, layering webhook defaults under the body.
    prompt = payload.prompt or (webhook.default_prompt if webhook else None)
    if not prompt:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="A prompt is required to run a task.",
        )
    target_url = payload.target_url or (
        webhook.default_target_url if webhook else None
    )
    title = payload.title or (webhook.name if webhook else None) or "Webhook task"

    task = Task(
        id=str(uuid.uuid4()),
        user_id=owner.id,
        title=title,
        prompt=prompt,
        target_url=target_url,
        agent_type="browser",
        priority="medium",
        max_steps=25,
        output_format="json",
        status="running",
        progress=0,
        started_at=datetime.utcnow(),
    )
    db.add(task)

    if webhook is not None:
        webhook.trigger_count = (webhook.trigger_count or 0) + 1
        webhook.last_triggered = datetime.utcnow()

    db.commit()
    db.refresh(task)

    task_executor.start_task(task.id)

    return {
        "task_id": task.id,
        "status": task.status,
        "ws_url": f"ws://localhost:8000/ws/tasks/{task.id}",
    }
