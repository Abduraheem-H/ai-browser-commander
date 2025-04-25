"""Agent catalog endpoints.

Routes (mounted under ``/api/agents``):
  GET ""        -> list[AgentOut]  list all agents
  GET /{slug}   -> AgentOut        fetch one agent by slug

Agents are global (not per-user), but we still require an authenticated user
so the catalog is only visible to signed-in operators.
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db
from app.models import Agent
from app.schemas import AgentOut

router = APIRouter()


@router.get("", response_model=list[AgentOut])
def list_agents(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
) -> list[AgentOut]:
    """List all registered agents (ordered by tasks completed, descending)."""
    agents = db.query(Agent).order_by(Agent.tasks_completed.desc()).all()
    return [AgentOut.model_validate(agent) for agent in agents]


@router.get("/{slug}", response_model=AgentOut)
def get_agent(
    slug: str,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
) -> AgentOut:
    """Fetch a single agent by its slug."""
    agent = db.query(Agent).filter(Agent.slug == slug).first()
    if agent is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Agent not found.",
        )
    return AgentOut.model_validate(agent)
