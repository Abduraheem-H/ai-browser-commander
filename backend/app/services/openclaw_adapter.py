"""OpenClaw / Browser-Use adapter (placeholder).

This is a wiring stub for plugging a *real* autonomous browser agent
(OpenClaw, Browser Use, or a comparable LLM-driven automation backend) into the
AI Browser Commander execution pipeline. It is deliberately not invoked in demo
mode; ``BROWSER_PROVIDER`` defaults to ``demo`` and the task executor only
reaches for a real agent when explicitly configured.

------------------------------------------------------------------------------
HOW TO WIRE A REAL OPENCLAW / BROWSER-USE AGENT
------------------------------------------------------------------------------
1. Construct the adapter with credentials, e.g.::

       adapter = OpenClawAdapter(api_key=settings.OPENCLAW_API_KEY,
                                 base_url="https://api.openclaw.dev")

2. Implement :meth:`run` to drive the remote/streaming agent. A typical flow:

   a. POST the goal to the agent's "run" endpoint with ``prompt``,
      ``target_url`` and ``max_steps`` and obtain a run/session id.
        POST {base_url}/v1/runs
        body: {"task": prompt, "start_url": target_url, "max_steps": max_steps}

   b. Stream the agent's step events (SSE / websocket / long-poll). For each
      step the remote agent emits (navigate, click, type, extract, screenshot,
      reasoning ...), translate it into our pinned websocket event shapes and
      forward via the connection manager so the live task page updates in real
      time::

          from app.websocket.manager import manager
          await manager.broadcast(task_id, {
              "type": "step",
              "step": {
                  "step_number": n,
                  "title": remote_step.title,
                  "description": remote_step.description,
                  "status": "in_progress",
                  "screenshot_url": remote_step.screenshot_url,
              },
          })
          await manager.broadcast(task_id, {
              "type": "reasoning",
              "message": remote_step.thought,
              "timestamp": iso_now(),
          })
          await manager.broadcast(task_id, {
              "type": "progress",
              "progress": pct, "current_step": title,
              "elapsed": elapsed, "eta": eta,
          })

   c. When the remote run finishes, collect the extracted/structured data and
      return it as ``{"columns": [...], "rows": [...], "summary": str}`` so the
      executor can persist a ``TaskResult`` and broadcast a ``result`` event.

   d. The executor wraps the whole run in try/except, so raising here will be
      reported to the client as ``{"type": "done", "status": "failed", ...}``.

Until that integration is implemented, :meth:`run` raises NotImplementedError
with a clear, actionable message.
"""

from __future__ import annotations

from typing import Optional


class OpenClawAdapter:
    """Adapter placeholder for a real autonomous browser agent."""

    def __init__(
        self,
        api_key: Optional[str] = None,
        base_url: Optional[str] = None,
    ) -> None:
        # Credentials / endpoint for the remote agent. Stored for the eventual
        # real implementation; unused in demo mode.
        self.api_key = api_key
        self.base_url = base_url

    async def run(
        self,
        prompt: str,
        target_url: Optional[str] = None,
        max_steps: int = 25,
    ) -> dict:
        """Drive a real OpenClaw / Browser-Use run for the given goal.

        See the module docstring for the intended implementation. Until a real
        backend is connected this raises with guidance instead of silently
        returning fake data.
        """
        raise NotImplementedError(
            "OpenClawAdapter.run is not implemented. To enable real autonomous "
            "browsing, wire this method to an OpenClaw / Browser-Use backend "
            "(see the module docstring for the step-by-step integration: POST "
            "the goal, stream step events into app.websocket.manager.broadcast, "
            "and return {'columns': [...], 'rows': [...], 'summary': ...}). "
            "Demo mode (BROWSER_PROVIDER=demo) does not use this adapter."
        )
