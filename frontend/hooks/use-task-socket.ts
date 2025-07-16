"use client";

/**
 * hooks/use-task-socket.ts — the live-execution brain for the Task page.
 *
 * Connects to the backend websocket for a task and reduces the streamed
 * `WSMessage` events into a flat, render-ready UI state (steps, reasoning,
 * logs, progress, status, current step, elapsed, eta, result, connected).
 *
 * Resilience: if the socket fails to OPEN within ~2.5s, or errors, the hook
 * transparently falls back to `simulateExecution(mockTask)` which drives the
 * SAME event sequence on a timer. Everything is cleaned up on unmount.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { connectTaskSocket, type TaskSocketHandle } from "@/lib/ws";
import { mockTasks, simulateExecution } from "@/lib/mock";
import type { Task, TaskResult, TaskStatus, TaskStep, WSMessage } from "@/types";

export interface ReasoningEntry {
  message: string;
  timestamp: string;
}

export interface LogEntry {
  level: string;
  message: string;
  timestamp: string;
}

export interface TaskSocketState {
  steps: TaskStep[];
  reasoning: ReasoningEntry[];
  logs: LogEntry[];
  progress: number;
  status: TaskStatus;
  currentStep: string;
  elapsed: number;
  eta: number;
  result: TaskResult | null;
  connected: boolean;
}

export interface UseTaskSocketOptions {
  /** Optional seed task used for the simulation fallback (defaults to a mock). */
  task?: Task | null;
  /** Whether to actually connect. Defaults to true. */
  enabled?: boolean;
  /** Ms to wait for the socket to OPEN before falling back to simulation. */
  fallbackTimeoutMs?: number;
}

const TERMINAL_STATUSES: TaskStatus[] = ["completed", "failed", "stopped"];

function initialState(task?: Task | null): TaskSocketState {
  return {
    steps: [],
    reasoning: [],
    logs: [],
    progress: task?.progress ?? 0,
    status: (task?.status as TaskStatus) ?? "pending",
    currentStep: "",
    elapsed: 0,
    eta: 0,
    result: null,
    connected: false,
  };
}

/** Upsert a step by step_number (later events with the same number win). */
function upsertStep(steps: TaskStep[], step: TaskStep): TaskStep[] {
  const idx = steps.findIndex((s) => s.step_number === step.step_number);
  if (idx === -1) {
    return [...steps, step].sort((a, b) => a.step_number - b.step_number);
  }
  const next = steps.slice();
  next[idx] = { ...next[idx], ...step };
  return next;
}

export function useTaskSocket(
  taskId: string | undefined,
  opts: UseTaskSocketOptions = {}
) {
  const { task, enabled = true, fallbackTimeoutMs = 2500 } = opts;

  const [state, setState] = useState<TaskSocketState>(() => initialState(task));

  // Refs for cleanup + guarding against late callbacks after unmount/fallback.
  const socketRef = useRef<TaskSocketHandle | null>(null);
  const fallbackCleanupRef = useRef<(() => void) | null>(null);
  const fallbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const openedRef = useRef(false);
  const usingFallbackRef = useRef(false);
  const mountedRef = useRef(true);

  // The task used to drive the simulation fallback.
  const simTask = useMemo<Task>(() => {
    if (task) return task;
    const found = taskId ? mockTasks.find((t) => t.id === taskId) : undefined;
    return (
      found ?? {
        id: taskId ?? "demo-task",
        user_id: "local-user",
        title: "Live Task",
        prompt: "Run the demo automation pipeline and extract structured data.",
        target_url: "https://www.linkedin.com/jobs",
        status: "running",
        progress: 0,
        agent_type: "browser",
        priority: "medium",
        max_steps: 25,
        output_format: "json",
        error_message: null,
        created_at: new Date().toISOString(),
        started_at: new Date().toISOString(),
        completed_at: null,
        step_count: 0,
        has_result: false,
      }
    );
  }, [task, taskId]);

  /** Reduce a single WSMessage into the flat UI state. */
  const reduce = useCallback((message: WSMessage) => {
    if (!mountedRef.current) return;
    setState((prev) => {
      switch (message.type) {
        case "status":
          return { ...prev, status: message.status as TaskStatus };

        case "step": {
          const step = message.step as TaskStep;
          const steps = upsertStep(prev.steps, step);
          return {
            ...prev,
            steps,
            currentStep:
              step.status === "in_progress" ? step.title : prev.currentStep,
          };
        }

        case "reasoning":
          return {
            ...prev,
            reasoning: [
              ...prev.reasoning,
              { message: message.message, timestamp: message.timestamp },
            ].slice(-100),
          };

        case "log":
          return {
            ...prev,
            logs: [
              ...prev.logs,
              {
                level: message.level ?? "info",
                message: message.message,
                timestamp: message.timestamp,
              },
            ].slice(-200),
          };

        case "progress":
          return {
            ...prev,
            progress: message.progress,
            currentStep: message.current_step ?? prev.currentStep,
            elapsed: message.elapsed ?? prev.elapsed,
            eta: message.eta ?? prev.eta,
          };

        case "result":
          return { ...prev, result: message.result as TaskResult };

        case "done": {
          const status = (message.status as TaskStatus) ?? "completed";
          return {
            ...prev,
            status,
            progress: status === "completed" ? 100 : prev.progress,
            currentStep: status === "completed" ? "Completed" : prev.currentStep,
            eta: 0,
          };
        }

        default:
          return prev;
      }
    });
  }, []);

  /** Start the timer-based simulation fallback. */
  const startFallback = useCallback(() => {
    if (usingFallbackRef.current || !mountedRef.current) return;
    usingFallbackRef.current = true;

    // Tear down any half-open socket.
    if (socketRef.current) {
      socketRef.current.close();
      socketRef.current = null;
    }

    setState((prev) => ({ ...prev, connected: false, status: "running" }));
    fallbackCleanupRef.current = simulateExecution(simTask, {
      onMessage: reduce,
    });
  }, [reduce, simTask]);

  useEffect(() => {
    mountedRef.current = true;

    if (!enabled || !taskId) {
      return () => {
        mountedRef.current = false;
      };
    }

    // Reset state for a fresh task.
    setState(initialState(task));
    openedRef.current = false;
    usingFallbackRef.current = false;

    // If the task is already in a terminal state, no live stream is needed.
    const seedStatus = (task?.status as TaskStatus) ?? "pending";
    if (TERMINAL_STATUSES.includes(seedStatus)) {
      return () => {
        mountedRef.current = false;
      };
    }

    // Arm the fallback timer — if the socket has not opened in time, simulate.
    fallbackTimerRef.current = setTimeout(() => {
      if (!openedRef.current) {
        startFallback();
      }
    }, fallbackTimeoutMs);

    // Attempt the real websocket.
    socketRef.current = connectTaskSocket(taskId, {
      onOpen: () => {
        openedRef.current = true;
        if (fallbackTimerRef.current) {
          clearTimeout(fallbackTimerRef.current);
          fallbackTimerRef.current = null;
        }
        if (mountedRef.current) {
          setState((prev) => ({ ...prev, connected: true }));
        }
      },
      onMessage: (message) => {
        if (usingFallbackRef.current) return; // ignore late socket frames
        reduce(message);
      },
      onError: () => {
        // Socket errored before/while opening — fall back.
        if (!openedRef.current) {
          startFallback();
        }
      },
      onClose: () => {
        if (mountedRef.current) {
          setState((prev) => ({ ...prev, connected: false }));
        }
        // If it never opened, fall back to the simulation.
        if (!openedRef.current) {
          startFallback();
        }
      },
    });

    return () => {
      mountedRef.current = false;
      if (fallbackTimerRef.current) {
        clearTimeout(fallbackTimerRef.current);
        fallbackTimerRef.current = null;
      }
      if (socketRef.current) {
        socketRef.current.close();
        socketRef.current = null;
      }
      if (fallbackCleanupRef.current) {
        fallbackCleanupRef.current();
        fallbackCleanupRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [taskId, enabled, fallbackTimeoutMs]);

  return state;
}
