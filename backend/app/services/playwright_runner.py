"""Playwright runner (optional real-browser integration).

This module is intentionally NOT imported at any module top level that runs on
startup. Playwright is a heavy optional dependency and its browsers may not be
installed in every environment, so we import it lazily *inside* the function and
degrade gracefully if it is missing.

To enable real browser runs:
    1. ``pip install playwright`` (already in requirements.txt)
    2. ``playwright install chromium``
    3. Set ``BROWSER_PROVIDER=playwright`` in the environment / .env

``BrowserAgent`` calls :func:`run_playwright_demo` when the configured provider
is ``playwright``.
"""

from __future__ import annotations

import os
import uuid

# Directory where screenshots captured during a Playwright run are written.
# Mounted by the app at ``/static`` so the frontend can display them via
# ``screenshot_url``.
_STATIC_SHOTS_DIR = os.path.join(
    os.path.dirname(os.path.dirname(__file__)), "static", "shots"
)


async def run_playwright_demo(url: str) -> dict:
    """Open ``url`` in headless Chromium, capture the title and a screenshot.

    Returns a dict shaped like::

        {"title": str, "url": str, "screenshot_url": "/static/shots/<uuid>.png"}

    If Playwright (or its browser binaries) is not installed, returns a helpful
    dict describing how to enable it instead of raising — callers can surface
    this message to the user without crashing the demo experience.
    """
    # --- Lazy import so a missing/optional dependency never breaks startup. ---
    try:
        from playwright.async_api import async_playwright  # noqa: WPS433
    except ImportError:
        return {
            "title": "Playwright not installed",
            "url": url,
            "screenshot_url": None,
            "error": (
                "Playwright is not installed. Run `pip install playwright` and "
                "`playwright install chromium`, then set BROWSER_PROVIDER=playwright."
            ),
        }

    # Ensure the screenshot output directory exists.
    os.makedirs(_STATIC_SHOTS_DIR, exist_ok=True)

    shot_name = f"{uuid.uuid4().hex}.png"
    shot_path = os.path.join(_STATIC_SHOTS_DIR, shot_name)
    screenshot_url = f"/static/shots/{shot_name}"

    try:
        async with async_playwright() as p:
            # Launch headless Chromium. In a real integration you might keep a
            # persistent browser/context pool here for performance.
            browser = await p.chromium.launch(headless=True)
            try:
                page = await browser.new_page()
                # Navigate and wait for the network to settle.
                await page.goto(url, wait_until="networkidle", timeout=30_000)
                title = await page.title()
                # Capture a full-page screenshot for the live browser view.
                await page.screenshot(path=shot_path, full_page=True)
            finally:
                await browser.close()
    except Exception as exc:  # noqa: BLE001 - surface any runtime failure
        return {
            "title": "Playwright run failed",
            "url": url,
            "screenshot_url": None,
            "error": str(exc),
        }

    return {
        "title": title,
        "url": url,
        "screenshot_url": screenshot_url,
    }
