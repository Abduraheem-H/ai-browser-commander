"""WebSocket connection manager.

Tracks the set of live WebSocket connections per ``task_id`` and keeps a
bounded in-memory history of the events that have been broadcast for each task.
When a new client connects we *replay* the stored history so that a browser
that joins mid-execution (or reconnects) immediately sees everything that has
happened so far instead of an empty screen.

The module exposes a single shared singleton ``manager`` which every other
part of the backend (most importantly ``app.services.task_executor``) imports
and uses to push events to connected clients.
"""

from __future__ import annotations

import asyncio
from typing import Dict, List, Set

from fastapi import WebSocket

# Maximum number of events retained per task. The live task page only needs a
# rolling window to rebuild its UI state, so we cap history to keep memory
# bounded even for very long-running (or stuck) tasks.
MAX_HISTORY = 200


class ConnectionManager:
    """Manage WebSocket connections and per-task event history."""

    def __init__(self) -> None:
        # task_id -> set of live WebSocket connections.
        self._connections: Dict[str, Set[WebSocket]] = {}
        # task_id -> ordered list of broadcast events (capped at MAX_HISTORY).
        self._history: Dict[str, List[dict]] = {}
        # Guards mutation of the dictionaries above from concurrent coroutines.
        self._lock = asyncio.Lock()

    async def connect(self, task_id: str, websocket: WebSocket) -> None:
        """Accept a new connection, register it, and replay stored history."""
        await websocket.accept()

        async with self._lock:
            self._connections.setdefault(task_id, set()).add(websocket)
            # Copy the history under the lock so we can replay it without
            # holding the lock while doing (potentially slow) network sends.
            history = list(self._history.get(task_id, []))

        # Replay every event recorded so far so a late joiner is fully caught up.
        for event in history:
            try:
                await websocket.send_json(event)
            except Exception:
                # The socket died while we were replaying — clean it up and stop.
                await self.disconnect(task_id, websocket)
                return

    async def disconnect(self, task_id: str, websocket: WebSocket) -> None:
        """Remove a connection from the registry (safe to call repeatedly)."""
        async with self._lock:
            conns = self._connections.get(task_id)
            if conns is not None:
                conns.discard(websocket)
                if not conns:
                    # No more listeners for this task; drop the empty set.
                    self._connections.pop(task_id, None)

    async def broadcast(self, task_id: str, message: dict) -> None:
        """Append ``message`` to history and send it to every live socket.

        Dead/closed sockets are detected by a failing ``send_json`` and pruned
        so the registry never accumulates stale connections.
        """
        async with self._lock:
            # Record into the capped history buffer.
            hist = self._history.setdefault(task_id, [])
            hist.append(message)
            if len(hist) > MAX_HISTORY:
                # Trim from the front so we always keep the most recent events.
                del hist[: len(hist) - MAX_HISTORY]

            # Snapshot the current connection set so we can send outside the lock.
            targets = list(self._connections.get(task_id, set()))

        if not targets:
            return

        dead: List[WebSocket] = []
        for ws in targets:
            try:
                await ws.send_json(message)
            except Exception:
                # Connection is gone or errored; mark it for removal.
                dead.append(ws)

        # Prune any connections that failed during this broadcast.
        for ws in dead:
            await self.disconnect(task_id, ws)

    def clear_history(self, task_id: str) -> None:
        """Drop stored history for a task (e.g. before a fresh re-run)."""
        self._history.pop(task_id, None)


# Shared singleton imported across the backend.
manager = ConnectionManager()
