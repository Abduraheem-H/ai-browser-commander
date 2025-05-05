"""Declarative base for all SQLAlchemy ORM models.

Models import `Base` from here. Alembic also imports this module's
`Base.metadata` as its migration target.
"""

from sqlalchemy.orm import declarative_base

Base = declarative_base()
