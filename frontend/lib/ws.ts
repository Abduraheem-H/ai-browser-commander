/**
 * lib/ws.ts — thin WebSocket wrapper for streaming live task-execution events.
 *
 * The backend broadcasts a stream of `WSMessage` events (status, step,
 * reasoning, log, progress, result, done) on `${WS_BASE}/ws/tasks/{taskId}`.
 * This helper opens the socket, parses JSON frames into `WSMessage`, and routes
 * them to the supplied handlers. It returns a `{ close }` handle so callers can
 * tear the connection down on unmount.
 */

import { wsUrl } from "@/lib/api";
import type { WSMessage } from "@/types";

export interface TaskSocketHandlers {
  onMessage: (message: WSMessage) => void;
  onOpen?: () => void;
  onClose?: (event?: CloseEvent) => void;
  onError?: (event?: Event) => void;
}

export interface TaskSocketHandle {
  close: () => void;
}

/**
 * Connect to a task's live event stream.
 *
 * Returns a handle whose `close()` method detaches all listeners and closes the
 * socket exactly once (safe to call multiple times). If the runtime has no
 * `WebSocket` (e.g. SSR), the call is a no-op and `onError` is invoked async.
 */
export function connectTaskSocket(
  taskId: string,
  handlers: TaskSocketHandlers
): TaskSocketHandle {
  // Guard against SSR / environments without WebSocket support.
  if (typeof WebSocket === "undefined") {
    // Defer so callers can still register their fallback synchronously.
    setTimeout(() => handlers.onError?.(), 0);
    return { close: () => {} };
  }

  let closed = false;
  let socket: WebSocket | null = null;

  try {
    socket = new WebSocket(wsUrl(taskId));
  } catch (err) {
    setTimeout(() => handlers.onError?.(err as unknown as Event), 0);
    return { close: () => {} };
  }

  socket.onopen = () => {
    if (closed) return;
    handlers.onOpen?.();
  };

  socket.onmessage = (event: MessageEvent) => {
    if (closed) return;
    try {
      const data = JSON.parse(event.data) as WSMessage;
      handlers.onMessage(data);
    } catch {
      // Ignore malformed frames rather than tearing down the stream.
    }
  };

  socket.onerror = (event: Event) => {
    if (closed) return;
    handlers.onError?.(event);
  };

  socket.onclose = (event: CloseEvent) => {
    if (closed) return;
    handlers.onClose?.(event);
  };

  return {
    close: () => {
      if (closed) return;
      closed = true;
      if (socket) {
        // Detach handlers first so close/abort does not re-fire callbacks.
        socket.onopen = null;
        socket.onmessage = null;
        socket.onerror = null;
        socket.onclose = null;
        const state = socket.readyState;
        if (state === WebSocket.OPEN || state === WebSocket.CONNECTING) {
          try {
            socket.close();
          } catch {
            // already closing
          }
        }
        socket = null;
      }
    },
  };
}
