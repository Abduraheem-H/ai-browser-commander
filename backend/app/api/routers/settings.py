"""User settings endpoints.

Routes (mounted under ``/api/settings``):
  GET ""  -> SettingsOut     read the current user's settings
  PUT ""  -> SettingsOut     apply a partial settings update
"""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db
from app.core.config import settings as app_settings
from app.models import User
from app.schemas import SettingsOut, SettingsUpdate

router = APIRouter()


def _serialize_settings(user: User) -> SettingsOut:
    """Build a SettingsOut from the user row plus the app name."""
    return SettingsOut(
        browser_provider=user.browser_provider,
        theme=user.theme,
        notify_email=user.notify_email,
        app_name=app_settings.APP_NAME,
    )


@router.get("", response_model=SettingsOut)
def get_settings(
    current_user: User = Depends(get_current_user),
) -> SettingsOut:
    """Return the current user's settings."""
    return _serialize_settings(current_user)


@router.put("", response_model=SettingsOut)
def update_settings(
    payload: SettingsUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> SettingsOut:
    """Apply a partial update to the current user's settings."""
    if payload.browser_provider is not None:
        current_user.browser_provider = payload.browser_provider
    if payload.theme is not None:
        current_user.theme = payload.theme
    if payload.notify_email is not None:
        current_user.notify_email = payload.notify_email

    db.commit()
    db.refresh(current_user)
    return _serialize_settings(current_user)
