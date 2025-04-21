"""initial schema — users, tasks, task_steps, task_results, agents, templates, webhooks, api_keys

Revision ID: 0001_initial
Revises:
Create Date: 2026-06-15 00:00:00.000000

Creates all 8 application tables, matching the SQLAlchemy models in app.models.
The running app also auto-creates these via Base.metadata.create_all on
startup; this migration exists for parity and explicit, ordered DDL.
"""
from __future__ import annotations

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

# revision identifiers, used by Alembic.
revision: str = "0001_initial"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # ----------------------------------------------------------------- users
    op.create_table(
        "users",
        sa.Column("id", sa.String(length=36), primary_key=True, nullable=False),
        sa.Column("email", sa.String(), nullable=False),
        sa.Column("full_name", sa.String(), nullable=True),
        sa.Column("hashed_password", sa.String(), nullable=True),
        sa.Column("plan", sa.String(), server_default="Pro Plan", nullable=True),
        sa.Column("avatar_url", sa.String(), nullable=True),
        sa.Column(
            "is_active", sa.Boolean(), server_default=sa.true(), nullable=True
        ),
        sa.Column(
            "browser_provider", sa.String(), server_default="demo", nullable=True
        ),
        sa.Column("theme", sa.String(), server_default="dark", nullable=True),
        sa.Column(
            "notify_email", sa.Boolean(), server_default=sa.true(), nullable=True
        ),
        sa.Column("created_at", sa.DateTime(), nullable=True),
    )
    op.create_index("ix_users_email", "users", ["email"], unique=True)

    # ----------------------------------------------------------------- agents
    op.create_table(
        "agents",
        sa.Column("id", sa.String(length=36), primary_key=True, nullable=False),
        sa.Column("slug", sa.String(), nullable=True),
        sa.Column("name", sa.String(), nullable=True),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("icon", sa.String(), nullable=True),
        sa.Column("category", sa.String(), nullable=True),
        sa.Column("capabilities", sa.JSON(), nullable=True),
        sa.Column("status", sa.String(), server_default="active", nullable=True),
        sa.Column(
            "tasks_completed", sa.Integer(), server_default="0", nullable=True
        ),
        sa.Column("success_rate", sa.Float(), server_default="0", nullable=True),
        sa.Column("avg_runtime", sa.String(), server_default="0s", nullable=True),
        sa.Column("health", sa.String(), server_default="Healthy", nullable=True),
        sa.Column("created_at", sa.DateTime(), nullable=True),
    )
    op.create_index("ix_agents_slug", "agents", ["slug"], unique=True)

    # -------------------------------------------------------------- templates
    op.create_table(
        "templates",
        sa.Column("id", sa.String(length=36), primary_key=True, nullable=False),
        sa.Column("slug", sa.String(), nullable=True),
        sa.Column("title", sa.String(), nullable=True),
        sa.Column("category", sa.String(), nullable=True),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("estimated_time", sa.String(), nullable=True),
        sa.Column("difficulty", sa.String(), nullable=True),
        sa.Column("icon", sa.String(), nullable=True),
        sa.Column("tags", sa.JSON(), nullable=True),
        sa.Column("required_inputs", sa.JSON(), nullable=True),
        sa.Column("default_prompt", sa.Text(), nullable=True),
        sa.Column("default_target_url", sa.String(), nullable=True),
        sa.Column("steps_preview", sa.JSON(), nullable=True),
        sa.Column("popular", sa.Boolean(), server_default=sa.false(), nullable=True),
        sa.Column("uses", sa.Integer(), server_default="0", nullable=True),
        sa.Column("success_rate", sa.Float(), server_default="0", nullable=True),
        sa.Column("created_at", sa.DateTime(), nullable=True),
    )
    op.create_index("ix_templates_slug", "templates", ["slug"], unique=True)

    # ----------------------------------------------------------------- tasks
    op.create_table(
        "tasks",
        sa.Column("id", sa.String(length=36), primary_key=True, nullable=False),
        sa.Column("user_id", sa.String(length=36), nullable=True),
        sa.Column("title", sa.String(), nullable=True),
        sa.Column("prompt", sa.Text(), nullable=True),
        sa.Column("target_url", sa.String(), nullable=True),
        sa.Column("status", sa.String(), server_default="pending", nullable=True),
        sa.Column("progress", sa.Integer(), server_default="0", nullable=True),
        sa.Column(
            "agent_type", sa.String(), server_default="browser", nullable=True
        ),
        sa.Column("priority", sa.String(), server_default="medium", nullable=True),
        sa.Column("max_steps", sa.Integer(), server_default="25", nullable=True),
        sa.Column(
            "output_format", sa.String(), server_default="json", nullable=True
        ),
        sa.Column("error_message", sa.Text(), nullable=True),
        sa.Column("created_at", sa.DateTime(), nullable=True),
        sa.Column("started_at", sa.DateTime(), nullable=True),
        sa.Column("completed_at", sa.DateTime(), nullable=True),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"]),
    )

    # ------------------------------------------------------------ task_steps
    op.create_table(
        "task_steps",
        sa.Column("id", sa.String(length=36), primary_key=True, nullable=False),
        sa.Column("task_id", sa.String(length=36), nullable=True),
        sa.Column("step_number", sa.Integer(), nullable=True),
        sa.Column("title", sa.String(), nullable=True),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("status", sa.String(), server_default="pending", nullable=True),
        sa.Column("screenshot_url", sa.String(), nullable=True),
        sa.Column("reasoning", sa.Text(), nullable=True),
        sa.Column("timestamp", sa.DateTime(), nullable=True),
        sa.ForeignKeyConstraint(["task_id"], ["tasks.id"]),
    )

    # ---------------------------------------------------------- task_results
    op.create_table(
        "task_results",
        sa.Column("id", sa.String(length=36), primary_key=True, nullable=False),
        sa.Column("task_id", sa.String(length=36), nullable=True),
        sa.Column("columns", sa.JSON(), nullable=True),
        sa.Column("rows", sa.JSON(), nullable=True),
        sa.Column("summary", sa.Text(), nullable=True),
        sa.Column(
            "duration_seconds", sa.Float(), server_default="0", nullable=True
        ),
        sa.Column("success", sa.Boolean(), server_default=sa.true(), nullable=True),
        sa.Column("created_at", sa.DateTime(), nullable=True),
        sa.ForeignKeyConstraint(["task_id"], ["tasks.id"]),
    )

    # ------------------------------------------------------------- webhooks
    op.create_table(
        "webhooks",
        sa.Column("id", sa.String(length=36), primary_key=True, nullable=False),
        sa.Column("user_id", sa.String(length=36), nullable=True),
        sa.Column("name", sa.String(), nullable=True),
        sa.Column(
            "target_type", sa.String(), server_default="generic", nullable=True
        ),
        sa.Column("token", sa.String(), nullable=True),
        sa.Column("active", sa.Boolean(), server_default=sa.true(), nullable=True),
        sa.Column("default_prompt", sa.Text(), nullable=True),
        sa.Column("default_target_url", sa.String(), nullable=True),
        sa.Column("created_at", sa.DateTime(), nullable=True),
        sa.Column("last_triggered", sa.DateTime(), nullable=True),
        sa.Column(
            "trigger_count", sa.Integer(), server_default="0", nullable=True
        ),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"]),
    )
    op.create_index("ix_webhooks_token", "webhooks", ["token"], unique=True)

    # ------------------------------------------------------------- api_keys
    op.create_table(
        "api_keys",
        sa.Column("id", sa.String(length=36), primary_key=True, nullable=False),
        sa.Column("user_id", sa.String(length=36), nullable=True),
        sa.Column("name", sa.String(), nullable=True),
        sa.Column("key_prefix", sa.String(), nullable=True),
        sa.Column("key_hash", sa.String(), nullable=True),
        sa.Column("masked", sa.String(), nullable=True),
        sa.Column("scopes", sa.JSON(), nullable=True),
        sa.Column("created_at", sa.DateTime(), nullable=True),
        sa.Column("last_used", sa.DateTime(), nullable=True),
        sa.Column("active", sa.Boolean(), server_default=sa.true(), nullable=True),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"]),
    )


def downgrade() -> None:
    # Drop in reverse dependency order (children before parents).
    op.drop_table("api_keys")
    op.drop_index("ix_webhooks_token", table_name="webhooks")
    op.drop_table("webhooks")
    op.drop_table("task_results")
    op.drop_table("task_steps")
    op.drop_table("tasks")
    op.drop_index("ix_templates_slug", table_name="templates")
    op.drop_table("templates")
    op.drop_index("ix_agents_slug", table_name="agents")
    op.drop_table("agents")
    op.drop_index("ix_users_email", table_name="users")
    op.drop_table("users")
