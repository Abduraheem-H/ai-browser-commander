"use client";

/**
 * hooks/use-tasks.ts — task queries + mutations.
 *
 * Lists, single task, steps, and results all fall back to seed-matching mock
 * data on error so the UI is always populated. Create/run/stop mutations
 * gracefully synthesize a mock task when the backend is offline so the New Task
 * flow still navigates to a (simulated) live page.
 */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api, type TaskCreatePayload, type TaskListParams } from "@/lib/api";
import { mockResult, mockSteps, mockTasks } from "@/lib/mock";
import type { Priority, Task, TaskResult, TaskStep } from "@/types";

/* ------------------------------------------------------------------ */
/* Queries                                                             */
/* ------------------------------------------------------------------ */

function filterTasks(tasks: Task[], params?: TaskListParams): Task[] {
  let result = tasks;
  if (params?.status) {
    result = result.filter((t) => t.status === params.status);
  }
  if (params?.limit) {
    result = result.slice(0, params.limit);
  }
  return result;
}

export function useTasks(params?: TaskListParams) {
  const key = ["tasks", params?.status ?? "all", params?.limit ?? 50];
  return useQuery<Task[]>({
    queryKey: key,
    queryFn: async () => {
      try {
        return await api.tasks.list(params);
      } catch {
        return filterTasks(mockTasks, params);
      }
    },
    placeholderData: filterTasks(mockTasks, params),
    // Running tasks change quickly — refresh the list periodically.
    refetchInterval: params?.status === "running" ? 5000 : false,
  });
}

export function useTask(id: string | undefined) {
  return useQuery<Task | null>({
    queryKey: ["tasks", "single", id],
    enabled: !!id,
    queryFn: async () => {
      try {
        return await api.tasks.get(id as string);
      } catch {
        return mockTasks.find((t) => t.id === id) ?? null;
      }
    },
  });
}

export function useTaskSteps(id: string | undefined) {
  return useQuery<TaskStep[]>({
    queryKey: ["tasks", "steps", id],
    enabled: !!id,
    queryFn: async () => {
      try {
        return await api.tasks.steps(id as string);
      } catch {
        return mockSteps(id as string);
      }
    },
  });
}

export function useTaskResults(id: string | undefined) {
  return useQuery<TaskResult | null>({
    queryKey: ["tasks", "results", id],
    enabled: !!id,
    queryFn: async () => {
      try {
        return await api.tasks.results(id as string);
      } catch {
        const task = mockTasks.find((t) => t.id === id);
        return task ? mockResult(task) : null;
      }
    },
  });
}

/* ------------------------------------------------------------------ */
/* Mutations                                                           */
/* ------------------------------------------------------------------ */

/** Build a believable local task when the backend is unavailable. */
function synthesizeTask(payload: TaskCreatePayload): Task {
  const now = new Date().toISOString();
  const autoRun = payload.auto_run !== false;
  return {
    id: `local-${Math.random().toString(36).slice(2, 10)}-${Date.now().toString(36)}`,
    user_id: mockTasks[0]?.user_id ?? "local-user",
    title: payload.title,
    prompt: payload.prompt,
    target_url: payload.target_url ?? null,
    status: autoRun ? "running" : "pending",
    progress: 0,
    agent_type: payload.agent_type ?? "browser",
    priority: (payload.priority ?? "medium") as Priority,
    max_steps: payload.max_steps ?? 25,
    output_format: payload.output_format ?? "json",
    error_message: null,
    created_at: now,
    started_at: autoRun ? now : null,
    completed_at: null,
    step_count: 0,
    has_result: false,
  };
}

export function useCreateTask() {
  const qc = useQueryClient();
  return useMutation<Task, Error, TaskCreatePayload>({
    mutationFn: async (payload) => {
      try {
        return await api.tasks.create(payload);
      } catch {
        // Offline fallback so the New Task flow can still proceed to the
        // (simulated) live execution page.
        return synthesizeTask(payload);
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tasks"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useRunTask() {
  const qc = useQueryClient();
  return useMutation<Task | null, Error, string>({
    mutationFn: async (id) => {
      try {
        return await api.tasks.run(id);
      } catch {
        return mockTasks.find((t) => t.id === id) ?? null;
      }
    },
    onSuccess: (_data, id) => {
      qc.invalidateQueries({ queryKey: ["tasks"] });
      qc.invalidateQueries({ queryKey: ["tasks", "single", id] });
    },
  });
}

export function useStopTask() {
  const qc = useQueryClient();
  return useMutation<Task | null, Error, string>({
    mutationFn: async (id) => {
      try {
        return await api.tasks.stop(id);
      } catch {
        const task = mockTasks.find((t) => t.id === id);
        return task ? { ...task, status: "stopped" } : null;
      }
    },
    onSuccess: (_data, id) => {
      qc.invalidateQueries({ queryKey: ["tasks"] });
      qc.invalidateQueries({ queryKey: ["tasks", "single", id] });
    },
  });
}
