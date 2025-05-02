"""Security helpers: password hashing and JWT access tokens.

Python 3.13 removed the stdlib `crypt` module, which `passlib` depends on, so
we hash passwords with `hashlib.pbkdf2_hmac` (pure stdlib) and sign tokens with
PyJWT (pure python). No native build dependencies required.
"""

from __future__ import annotations

import hashlib
import hmac
import os
from datetime import datetime, timedelta, timezone

import jwt

from app.core.config import settings

# Algorithm used for both JWT signing and the PBKDF2 password digest format.
ALGORITHM = settings.ALGORITHM

# PBKDF2 parameters. The stored format embeds the iteration count and salt so
# verification stays correct even if these defaults change in the future.
_PBKDF2_ITERATIONS = 200000
_PBKDF2_PREFIX = "pbkdf2_sha256"


def hash_password(password: str) -> str:
    """Hash a plaintext password.

    Returns a self-describing string of the form:
        pbkdf2_sha256$<iterations>$<salt_hex>$<hash_hex>
    """
    salt = os.urandom(16)
    digest = hashlib.pbkdf2_hmac(
        "sha256", password.encode("utf-8"), salt, _PBKDF2_ITERATIONS
    )
    return f"{_PBKDF2_PREFIX}${_PBKDF2_ITERATIONS}${salt.hex()}${digest.hex()}"


def verify_password(password: str, stored: str) -> bool:
    """Verify a plaintext password against a stored hash.

    Returns False on any parse/format error rather than raising, so callers can
    treat a malformed hash as a failed authentication.
    """
    try:
        prefix, iterations_str, salt_hex, hash_hex = stored.split("$")
        if prefix != _PBKDF2_PREFIX:
            return False
        iterations = int(iterations_str)
        salt = bytes.fromhex(salt_hex)
        expected = bytes.fromhex(hash_hex)
        candidate = hashlib.pbkdf2_hmac(
            "sha256", password.encode("utf-8"), salt, iterations
        )
        return hmac.compare_digest(candidate, expected)
    except (ValueError, AttributeError):
        return False


def create_access_token(
    subject: str, expires_minutes: int | None = None
) -> str:
    """Create a signed JWT access token for the given subject (user id)."""
    minutes = (
        expires_minutes
        if expires_minutes is not None
        else settings.ACCESS_TOKEN_EXPIRE_MINUTES
    )
    now = datetime.now(timezone.utc)
    payload = {
        "sub": subject,
        "exp": now + timedelta(minutes=minutes),
        "iat": now,
    }
    return jwt.encode(payload, settings.SECRET_KEY, algorithm=ALGORITHM)


def decode_token(token: str) -> dict | None:
    """Decode and validate a JWT. Returns the payload dict or None if invalid."""
    try:
        return jwt.decode(token, settings.SECRET_KEY, algorithms=[ALGORITHM])
    except jwt.PyJWTError:
        return None
