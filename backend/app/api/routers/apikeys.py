"""API key endpoints.

Routes (mounted under ``/api/apikeys``):
  GET    ""          -> list[ApiKeyOut]      list current user's keys (masked)
  POST   ""          -> ApiKeyCreatedOut     create a key (plaintext shown once)
  DELETE /{key_id}   -> {"ok": True}         revoke a key
"""

import hashlib
import secrets
import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db
from app.models import ApiKey, User
from app.schemas import ApiKeyCreate, ApiKeyCreatedOut, ApiKeyOut

router = APIRouter()

# All generated keys carry this human-readable prefix.
_KEY_PREFIX = "abc_"


def _hash_key(plaintext: str) -> str:
    """Return the SHA-256 hex digest of a plaintext key (what we store)."""
    return hashlib.sha256(plaintext.encode("utf-8")).hexdigest()


@router.get("", response_model=list[ApiKeyOut])
def list_api_keys(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[ApiKeyOut]:
    """List the current user's API keys (masked; plaintext is never stored)."""
    keys = (
        db.query(ApiKey)
        .filter(ApiKey.user_id == current_user.id)
        .order_by(ApiKey.created_at.desc())
        .all()
    )
    return [ApiKeyOut.model_validate(key) for key in keys]


@router.post("", response_model=ApiKeyCreatedOut, status_code=status.HTTP_201_CREATED)
def create_api_key(
    payload: ApiKeyCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> ApiKeyCreatedOut:
    """Create an API key, returning the plaintext value exactly once."""
    plaintext = _KEY_PREFIX + secrets.token_urlsafe(32)
    last4 = plaintext[-4:]
    masked = f"{_KEY_PREFIX}xxxx...{last4}"
    key_prefix = plaintext[:6]  # e.g. "abc_" + first two chars of the token

    api_key = ApiKey(
        id=str(uuid.uuid4()),
        user_id=current_user.id,
        name=payload.name,
        key_prefix=key_prefix,
        key_hash=_hash_key(plaintext),
        masked=masked,
        scopes=payload.scopes or [],
        active=True,
    )
    db.add(api_key)
    db.commit()
    db.refresh(api_key)

    # ApiKeyCreatedOut extends ApiKeyOut with the one-time plaintext ``key``
    # (a required field absent from the ORM row), so build it explicitly.
    return ApiKeyCreatedOut(
        id=api_key.id,
        name=api_key.name,
        masked=api_key.masked,
        key_prefix=api_key.key_prefix,
        scopes=api_key.scopes or [],
        created_at=api_key.created_at,
        last_used=api_key.last_used,
        active=api_key.active,
        key=plaintext,
    )


@router.delete("/{key_id}")
def delete_api_key(
    key_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> dict:
    """Revoke (delete) an API key owned by the current user."""
    api_key = (
        db.query(ApiKey)
        .filter(ApiKey.id == key_id, ApiKey.user_id == current_user.id)
        .first()
    )
    if api_key is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="API key not found.",
        )
    db.delete(api_key)
    db.commit()
    return {"ok": True}
