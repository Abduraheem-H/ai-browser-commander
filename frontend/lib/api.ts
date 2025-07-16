/**
 * lib/api.ts — typed REST client for the AI Browser Commander backend.
 *
 * - All REST routes live under `${API_BASE}/api`.
 * - WebSocket routes live under `${WS_BASE}/ws`.
 * - The bearer token is read on-demand from the zustand auth store so requests
 *   always carry the latest credentials without prop-drilling.
 *
 * Field names mirror the backend snake_case schemas exactly.
 */

import { useAuthStore } from "@/stores/auth-store";
import type {
  Agent,
  ApiKey,
  ApiKeyCreated,
  DashboardStats,
  Task,
  TaskResult,
  TaskStep,
  TokenResponse,
  Template,
  Webhook,
} from "@/types";

/**
 * Settings payload returned by the backend `/settings` endpoint.
 * Mirrors backend `SettingsOut` (not part of the shared `@/types` surface,
 * so it is defined locally and exported for hooks/components to reuse).
 */
export interface AppSettings {
  browser_provider: string;
  theme: string;
  notify_email: boolean;
  app_name: string;
}

export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
export const WS_BASE =
  process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:8000";

/** Full websocket URL for streaming a task's live execution events. */
export function wsUrl(taskId: string): string {
  return `${WS_BASE}/ws/tasks/${taskId}`;
}

/* ------------------------------------------------------------------ */
/* Core request helper                                                 */
/* ------------------------------------------------------------------ */

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

type RequestInitJSON = Omit<RequestInit, "body"> & { body?: unknown };

/**
 * Low-level request helper. Prefixes the API base + `/api`, attaches the bearer
 * token from the auth store, serialises JSON bodies, and throws an `ApiError`
 * with a parsed message on non-2xx responses. Handles empty / 204 responses.
 */
async function request<T>(path: string, init: RequestInitJSON = {}): Promise<T> {
  const token = useAuthStore.getState().token;

  const headers: Record<string, string> = {
    Accept: "application/json",
    ...(init.headers as Record<string, string> | undefined),
  };

  let body: BodyInit | undefined;
  if (init.body !== undefined && init.body !== null) {
    if (
      typeof init.body === "string" ||
      init.body instanceof FormData ||
      init.body instanceof Blob ||
      init.body instanceof ArrayBuffer ||
      init.body instanceof URLSearchParams
    ) {
      body = init.body as BodyInit;
    } else {
      headers["Content-Type"] = "application/json";
      body = JSON.stringify(init.body);
    }
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}/api${path}`, {
    ...init,
    headers,
    body,
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (data && typeof data === "object") {
        // FastAPI returns { detail: "..." } or { detail: [{msg}] }
        const detail = (data as { detail?: unknown }).detail;
        if (typeof detail === "string") {
          message = detail;
        } else if (Array.isArray(detail) && detail.length > 0) {
          const first = detail[0] as { msg?: string };
          message = first?.msg || message;
        } else if (typeof (data as { message?: string }).message === "string") {
          message = (data as { message: string }).message;
        }
      }
    } catch {
      // body was not JSON — keep the default message
    }
    throw new ApiError(message, res.status);
  }

  // 204 No Content or empty body
  if (res.status === 204) {
    return undefined as T;
  }
  const text = await res.text();
  if (!text) {
    return undefined as T;
  }
  return JSON.parse(text) as T;
}

function qs(params?: Record<string, string | number | boolean | undefined | null>): string {
  if (!params) return "";
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      search.set(key, String(value));
    }
  }
  const str = search.toString();
  return str ? `?${str}` : "";
}

/* ------------------------------------------------------------------ */
/* Payload types (request bodies)                                      */
/* ------------------------------------------------------------------ */

export interface TaskCreatePayload {
  title: string;
  prompt: string;
  target_url?: string | null;
  agent_type?: string;
  priority?: string;
  max_steps?: number;
  output_format?: string;
  auto_run?: boolean;
}

export interface WebhookCreatePayload {
  name: string;
  target_type?: string;
  default_prompt?: string | null;
  default_target_url?: string | null;
}

export interface WebhookRunPayload {
  prompt: string;
  target_url?: string | null;
  title?: string | null;
}

export interface ApiKeyCreatePayload {
  name: string;
  scopes?: string[];
}

export interface SettingsUpdatePayload {
  browser_provider?: string | null;
  theme?: string | null;
  notify_email?: boolean | null;
}

export interface TaskListParams {
  status?: string;
  limit?: number;
}

export interface WebhookRunResponse {
  task_id: string;
  status: string;
  ws_url: string;
}

/* ------------------------------------------------------------------ */
/* Namespaced API surface (mirrors backend routes)                     */
/* ------------------------------------------------------------------ */

export const api = {
  auth: {
    login(email: string, password: string) {
      return request<TokenResponse>("/auth/login", {
        method: "POST",
        body: { email, password },
      });
    },
    register(email: string, password: string, full_name: string) {
      return request<TokenResponse>("/auth/register", {
        method: "POST",
        body: { email, password, full_name },
      });
    },
    me() {
      return request<TokenResponse["user"]>("/auth/me");
    },
  },

  dashboard: {
    stats() {
      return request<DashboardStats>("/dashboard/stats");
    },
  },

  tasks: {
    list(params?: TaskListParams) {
      return request<Task[]>(`/tasks${qs(params as Record<string, string | number>)}`);
    },
    get(id: string) {
      return request<Task>(`/tasks/${id}`);
    },
    create(payload: TaskCreatePayload) {
      return request<Task>("/tasks", { method: "POST", body: payload });
    },
    run(id: string) {
      return request<Task>(`/tasks/${id}/run`, { method: "POST" });
    },
    stop(id: string) {
      return request<Task>(`/tasks/${id}/stop`, { method: "POST" });
    },
    steps(id: string) {
      return request<TaskStep[]>(`/tasks/${id}/steps`);
    },
    results(id: string) {
      return request<TaskResult>(`/tasks/${id}/results`);
    },
  },

  agents: {
    list() {
      return request<Agent[]>("/agents");
    },
    get(slug: string) {
      return request<Agent>(`/agents/${slug}`);
    },
  },

  templates: {
    list(category?: string) {
      return request<Template[]>(`/templates${qs({ category })}`);
    },
    get(slug: string) {
      return request<Template>(`/templates/${slug}`);
    },
    createTask(slug: string, inputs: Record<string, unknown> = {}, auto_run = true) {
      return request<Task>(`/templates/${slug}/create-task`, {
        method: "POST",
        body: { inputs, auto_run },
      });
    },
  },

  webhooks: {
    list() {
      return request<Webhook[]>("/webhooks");
    },
    create(payload: WebhookCreatePayload) {
      return request<Webhook>("/webhooks", { method: "POST", body: payload });
    },
    remove(id: string) {
      return request<{ ok: boolean }>(`/webhooks/${id}`, { method: "DELETE" });
    },
    runTask(payload: WebhookRunPayload, token?: string) {
      return request<WebhookRunResponse>(`/webhooks/run-task${qs({ token })}`, {
        method: "POST",
        body: payload,
      });
    },
  },

  apikeys: {
    list() {
      return request<ApiKey[]>("/apikeys");
    },
    create(payload: ApiKeyCreatePayload) {
      return request<ApiKeyCreated>("/apikeys", { method: "POST", body: payload });
    },
    remove(id: string) {
      return request<{ ok: boolean }>(`/apikeys/${id}`, { method: "DELETE" });
    },
  },

  settings: {
    get() {
      return request<AppSettings>("/settings");
    },
    update(payload: SettingsUpdatePayload) {
      return request<AppSettings>("/settings", { method: "PUT", body: payload });
    },
  },
};

export type Api = typeof api;
