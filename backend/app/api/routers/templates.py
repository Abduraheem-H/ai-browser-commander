"""Template catalog endpoints.

Routes (mounted under ``/api/templates``):
  GET  ""                   -> list[TemplateOut]  list templates (optional category)
  GET  /{slug}              -> TemplateOut        fetch one template
  POST /{slug}/create-task  -> TaskOut            instantiate a task from a template
"""

import uuid
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db
from app.models import Task, Template, User
from app.schemas import TaskOut, TemplateCreateTaskIn, TemplateOut
from app.services import task_executor

router = APIRouter()


def _render_prompt(template: Template, inputs: dict) -> str:
    """Merge user-provided inputs into the template's default prompt.

    Supports ``{name}`` placeholders matching a template's ``required_inputs``.
    Any input keys that don't appear as placeholders are appended as context
    lines so nothing the user supplied is silently dropped.
    """
    prompt = template.default_prompt or ""
    used_keys: set[str] = set()

    for key, value in (inputs or {}).items():
        placeholder = "{" + str(key) + "}"
        if placeholder in prompt:
            prompt = prompt.replace(placeholder, str(value))
            used_keys.add(key)

    extras = {
        key: value
        for key, value in (inputs or {}).items()
        if key not in used_keys and value not in (None, "")
    }
    if extras:
        extra_lines = "\n".join(f"- {key}: {value}" for key, value in extras.items())
        prompt = f"{prompt}\n\nAdditional context:\n{extra_lines}".strip()

    return prompt


def _serialize_task(task: Task) -> TaskOut:
    """Convert a freshly created Task into a TaskOut (no steps/results yet)."""
    out = TaskOut.model_validate(task)
    out.step_count = 0
    out.has_result = False
    return out


@router.get("", response_model=list[TemplateOut])
def list_templates(
    category: str | None = Query(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[TemplateOut]:
    """List templates, optionally filtered by category (most-used first)."""
    query = db.query(Template)
    if category and category.lower() not in ("all", ""):
        query = query.filter(Template.category == category)
    templates = query.order_by(Template.uses.desc()).all()
    return [TemplateOut.model_validate(template) for template in templates]


@router.get("/{slug}", response_model=TemplateOut)
def get_template(
    slug: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> TemplateOut:
    """Fetch a single template by slug."""
    template = db.query(Template).filter(Template.slug == slug).first()
    if template is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Template not found.",
        )
    return TemplateOut.model_validate(template)


@router.post(
    "/{slug}/create-task",
    response_model=TaskOut,
    status_code=status.HTTP_201_CREATED,
)
def create_task_from_template(
    slug: str,
    payload: TemplateCreateTaskIn,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> TaskOut:
    """Build a task from a template's defaults merged with provided inputs."""
    template = db.query(Template).filter(Template.slug == slug).first()
    if template is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Template not found.",
        )

    inputs = payload.inputs or {}
    prompt = _render_prompt(template, inputs)
    target_url = inputs.get("target_url") or template.default_target_url

    task = Task(
        id=str(uuid.uuid4()),
        user_id=current_user.id,
        title=template.title,
        prompt=prompt,
        target_url=target_url,
        agent_type="browser",
        priority="medium",
        max_steps=25,
        output_format="json",
        status="pending",
        progress=0,
    )
    db.add(task)

    # Bump the template's usage counter for nicer demo analytics.
    template.uses = (template.uses or 0) + 1

    db.commit()
    db.refresh(task)

    if payload.auto_run:
        task.status = "running"
        task.started_at = datetime.utcnow()
        db.commit()
        db.refresh(task)
        task_executor.start_task(task.id)

    return _serialize_task(task)
