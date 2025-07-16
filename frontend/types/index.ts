// ---------------------------------------------------------------------------
// AI Browser Commander — shared TypeScript types.
// These mirror the backend Pydantic schemas EXACTLY (snake_case field names).
// Every other frontend slice imports from "@/types".
// ---------------------------------------------------------------------------

export type TaskStatus = "pending" | "running" | "completed" | "failed" | "stopped";
export type Priority = "low" | "medium" | "high";
export type StepStatus = "pending" | "in_progress" | "completed" | "failed";

export interface User {
  id: string;
  email: string;
  full_name: string;
  plan: string;
  avatar_url: string | null;
  is_active: boolean;
  browser_provider: string;
  theme: string;
  notify_email: boolean;
  created_at: string;
}

export interface Task {
  id: string;
  user_id: string;
  title: string;
  prompt: string;
  target_url: string | null;
  status: TaskStatus;
  progress: number;
  agent_type: string;
  priority: Priority;
  max_steps: number;
  output_format: string;
  error_message: string | null;
  created_at: string;
  started_at: string | null;
  completed_at: string | null;
  step_count?: number;
  has_result?: boolean;
}

export interface TaskStep {
  id: string;
  task_id: string;
  step_number: number;
  title: string;
  description: string | null;
  status: StepStatus;
  screenshot_url: string | null;
  reasoning: string | null;
  timestamp: string;
}

export interface TaskResult {
  id: string;
  task_id: string;
  columns: string[];
  rows: Record<string, any>[];
  summary: string | null;
  duration_seconds: number;
  success: boolean;
  created_at: string;
}

export interface Agent {
  id: string;
  slug: string;
  name: string;
  description: string;
  icon: string;
  category: string;
  capabilities: string[];
  status: string;
  tasks_completed: number;
  success_rate: number;
  avg_runtime: string;
  health: string;
  created_at: string;
}

export interface TemplateInput {
  name: string;
  label: string;
  type: string;
  placeholder?: string;
}

export interface Template {
  id: string;
  slug: string;
  title: string;
  category: string;
  description: string;
  estimated_time: string;
  difficulty: string;
  icon: string;
  tags: string[];
  required_inputs: TemplateInput[];
  default_prompt: string;
  default_target_url: string | null;
  steps_preview: string[];
  popular: boolean;
  uses: number;
  success_rate: number;
  created_at: string;
}

export interface Webhook {
  id: string;
  user_id: string;
  name: string;
  target_type: string;
  token: string;
  active: boolean;
  default_prompt: string | null;
  default_target_url: string | null;
  created_at: string;
  last_triggered: string | null;
  trigger_count: number;
  trigger_url: string;
}

export interface ApiKey {
  id: string;
  name: string;
  masked: string;
  key_prefix: string;
  scopes: string[];
  created_at: string;
  last_used: string | null;
  active: boolean;
}

export interface ApiKeyCreated extends ApiKey {
  key: string;
}

export interface ActivityPoint {
  date: string;
  completed: number;
  successful: number;
  failed: number;
}

export interface SystemStatusItem {
  name: string;
  status: string;
  detail: string;
}

export interface DashboardStats {
  total_tasks: number;
  completed_tasks: number;
  failed_tasks: number;
  running_tasks: number;
  success_rate: number;
  time_saved_hours: number;
  total_tasks_delta: number;
  completed_delta: number;
  success_rate_delta: number;
  time_saved_delta: number;
  activity: ActivityPoint[];
  system_status: SystemStatusItem[];
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  user: User;
}

// ---------------------------------------------------------------------------
// WebSocket events — discriminated union on "type". These mirror the events
// broadcast by the backend task executor.
// ---------------------------------------------------------------------------

export interface WSStatusMessage {
  type: "status";
  status: TaskStatus;
  task_id?: string;
}

export interface WSStepMessage {
  type: "step";
  step: TaskStep;
}

export interface WSReasoningMessage {
  type: "reasoning";
  message: string;
  timestamp: string;
}

export interface WSLogMessage {
  type: "log";
  level: string;
  message: string;
  timestamp: string;
}

export interface WSProgressMessage {
  type: "progress";
  progress: number;
  current_step: string;
  elapsed: number;
  eta: number;
}

export interface WSResultMessage {
  type: "result";
  result: TaskResult;
}

export interface WSDoneMessage {
  type: "done";
  status: TaskStatus;
  task?: Task;
  error?: string;
}

export type WSMessage =
  | WSStatusMessage
  | WSStepMessage
  | WSReasoningMessage
  | WSLogMessage
  | WSProgressMessage
  | WSResultMessage
  | WSDoneMessage;
