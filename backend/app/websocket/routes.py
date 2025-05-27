"""WebSocket routes.

Defines the ``/ws/tasks/{task_id}`` endpoint that streams live task-execution
events to the frontend. This router is mounted at the application root (NOT
under the ``/api`` prefix) by ``app.main``.
"""

from __future__ import annotations

from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from app.websocket.manager import manager

ws_router = APIRouter()


@ws_router.websocket("/ws/tasks/{task_id}")
async def task_ws(websocket: WebSocket, task_id: str) -> None:
    """Live event stream for a single task.

    On connect, the manager replays any history already recorded for the task
    so the client can rebuild its UI. We then sit in a receive loop purely to
    detect when the client disconnects — the frontend does not need to send us
    anything, but reading is the canonical way to observe a closed socket.
    """
    await manager.connect(task_id, websocket)
    try:
        while True:
            # We don't use inbound messages, but awaiting receive lets us
            # detect a client disconnect (which raises WebSocketDisconnect).
            await websocket.receive_text()
    except WebSocketDisconnect:
        await manager.disconnect(task_id, websocket)
    except Exception:
        # Any other transport error also means the socket is unusable.
        await manager.disconnect(task_id, websocket)
