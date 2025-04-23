"""FastAPI dependencies: DB session and current-user resolution.

These helpers are shared across all routers. Token-based auth uses a bearer
scheme; the JWT subject is the user's id.
"""

from __future__ import annotations

from typing import Iterator, Optional

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.security import decode_token
from app.db.session import SessionLocal
from app.models import User

# auto_error=False so we can return our own 401 (and so get_optional_user works
# for endpoints that may be accessed anonymously).
bearer = HTTPBearer(auto_error=False)


def get_db() -> Iterator[Session]:
    """Yield a database session, ensuring it is closed after the request."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def _user_from_credentials(
    creds: Optional[HTTPAuthorizationCredentials],
    db: Session,
) -> Optional[User]:
    """Resolve the User referenced by a bearer token, or None."""
    if creds is None or not creds.credentials:
        return None
    payload = decode_token(creds.credentials)
    if not payload:
        return None
    user_id = payload.get("sub")
    if not user_id:
        return None
    return db.query(User).filter(User.id == user_id).first()


def get_current_user(
    creds: Optional[HTTPAuthorizationCredentials] = Depends(bearer),
    db: Session = Depends(get_db),
) -> User:
    """Return the authenticated user or raise 401."""
    user = _user_from_credentials(creds, db)
    if user is None or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return user


def get_optional_user(
    creds: Optional[HTTPAuthorizationCredentials] = Depends(bearer),
    db: Session = Depends(get_db),
) -> Optional[User]:
    """Return the authenticated user if a valid token is present, else None.

    Used by endpoints that are publicly accessible but can personalize when a
    caller is logged in.
    """
    return _user_from_credentials(creds, db)
