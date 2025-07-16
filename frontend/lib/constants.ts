import {
  LayoutDashboard,
  Plus,
  ListChecks,
  Bot,
  LayoutTemplate,
  BarChart3,
  Webhook,
  Settings,
  Globe,
  Search,
  FileText,
  ClipboardPen,
  Activity,
  CalendarClock,
  Briefcase,
  ShoppingCart,
  Users,
  BookOpen,
  Radar,
  Mail,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

import type { TaskStatus, StepStatus, Priority } from "@/types";

// ---------------------------------------------------------------------------
// Sidebar navigation.
// ---------------------------------------------------------------------------

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  badge?: number;
}

export const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "New Task", href: "/tasks/new", icon: Plus },
  { label: "Live Tasks", href: "/tasks", icon: ListChecks, badge: 7 },
  { label: "Agents", href: "/agents", icon: Bot },
  { label: "Templates", href: "/templates", icon: LayoutTemplate },
  { label: "Results", href: "/results", icon: BarChart3 },
  { label: "Bots & Webhooks", href: "/bots", icon: Webhook },
  { label: "Settings", href: "/settings", icon: Settings },
];

// ---------------------------------------------------------------------------
// Agents — icon + gradient per slug.
// ---------------------------------------------------------------------------

export const AGENT_ICONS: Record<string, LucideIcon> = {
  browser: Globe,
  research: Search,
  extraction: FileText,
  form_filler: ClipboardPen,
  monitoring: Activity,
  scheduler: CalendarClock,
};

export const AGENT_GRADIENTS: Record<string, string> = {
  browser: "from-violet-500 to-blue-500",
  research: "from-blue-500 to-cyan-500",
  extraction: "from-fuchsia-500 to-violet-500",
  form_filler: "from-emerald-500 to-teal-500",
  monitoring: "from-amber-500 to-orange-500",
  scheduler: "from-pink-500 to-rose-500",
};

/** Fallback icon when an agent slug is unknown. */
export const DEFAULT_AGENT_ICON: LucideIcon = Bot;
/** Fallback gradient when an agent slug is unknown. */
export const DEFAULT_AGENT_GRADIENT = "from-violet-500 to-blue-500";

// ---------------------------------------------------------------------------
// Task status styling.
// ---------------------------------------------------------------------------

export interface StatusStyle {
  label: string;
  className: string;
  dot: string;
}

export const STATUS_STYLES: Record<TaskStatus, StatusStyle> = {
  pending: {
    label: "Pending",
    className: "bg-slate-500/15 text-slate-300 border border-slate-500/30",
    dot: "bg-slate-400",
  },
  running: {
    label: "Running",
    className: "bg-violet-500/15 text-violet-300 border border-violet-500/30",
    dot: "bg-violet-400 animate-pulse",
  },
  completed: {
    label: "Completed",
    className: "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30",
    dot: "bg-emerald-400",
  },
  failed: {
    label: "Failed",
    className: "bg-red-500/15 text-red-300 border border-red-500/30",
    dot: "bg-red-400",
  },
  stopped: {
    label: "Stopped",
    className: "bg-amber-500/15 text-amber-300 border border-amber-500/30",
    dot: "bg-amber-400",
  },
};

// ---------------------------------------------------------------------------
// Step status styling.
// ---------------------------------------------------------------------------

export interface StepStatusStyle {
  label: string;
  className: string;
  dot: string;
}

export const STEP_STATUS_STYLES: Record<StepStatus, StepStatusStyle> = {
  pending: {
    label: "Pending",
    className: "bg-slate-500/15 text-slate-300 border border-slate-500/30",
    dot: "bg-slate-400",
  },
  in_progress: {
    label: "In Progress",
    className: "bg-violet-500/15 text-violet-300 border border-violet-500/30",
    dot: "bg-violet-400 animate-pulse",
  },
  completed: {
    label: "Completed",
    className: "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30",
    dot: "bg-emerald-400",
  },
  failed: {
    label: "Failed",
    className: "bg-red-500/15 text-red-300 border border-red-500/30",
    dot: "bg-red-400",
  },
};

// ---------------------------------------------------------------------------
// Templates — icon per slug and per category (lookups try slug first).
// ---------------------------------------------------------------------------

export const TEMPLATE_ICONS: Record<string, LucideIcon> = {
  // By slug
  "job-application-tracker": Briefcase,
  "product-price-monitor": ShoppingCart,
  "lead-generation-scraper": Users,
  "research-summarizer": BookOpen,
  "form-auto-filler": ClipboardPen,
  "competitor-watcher": Radar,
  "email-extraction-bot": Mail,
  "website-qa-tester": ShieldCheck,
  // By category
  Jobs: Briefcase,
  "E-commerce": ShoppingCart,
  "Lead Gen": Users,
  Research: BookOpen,
  Productivity: ClipboardPen,
  Monitoring: Radar,
  Data: Mail,
  DevOps: ShieldCheck,
};

/** Fallback template icon. */
export const DEFAULT_TEMPLATE_ICON: LucideIcon = LayoutTemplate;

// ---------------------------------------------------------------------------
// Browser providers.
// ---------------------------------------------------------------------------

export interface ProviderOption {
  value: string;
  label: string;
}

export const PROVIDERS: ProviderOption[] = [
  { value: "demo", label: "Demo Mode" },
  { value: "playwright", label: "Playwright" },
  { value: "browser_use", label: "Browser Use" },
  { value: "openclaw", label: "OpenClaw" },
];

// ---------------------------------------------------------------------------
// Difficulty styling (templates).
// ---------------------------------------------------------------------------

export interface DifficultyStyle {
  label: string;
  className: string;
}

export const DIFFICULTY_STYLES: Record<string, DifficultyStyle> = {
  easy: {
    label: "Easy",
    className: "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30",
  },
  medium: {
    label: "Medium",
    className: "bg-amber-500/15 text-amber-300 border border-amber-500/30",
  },
  hard: {
    label: "Hard",
    className: "bg-red-500/15 text-red-300 border border-red-500/30",
  },
};

// ---------------------------------------------------------------------------
// Priority styling (tasks).
// ---------------------------------------------------------------------------

export interface PriorityStyle {
  label: string;
  className: string;
  dot: string;
}

export const PRIORITY_STYLES: Record<Priority, PriorityStyle> = {
  low: {
    label: "Low",
    className: "bg-slate-500/15 text-slate-300 border border-slate-500/30",
    dot: "bg-slate-400",
  },
  medium: {
    label: "Medium",
    className: "bg-blue-500/15 text-blue-300 border border-blue-500/30",
    dot: "bg-blue-400",
  },
  high: {
    label: "High",
    className: "bg-red-500/15 text-red-300 border border-red-500/30",
    dot: "bg-red-400",
  },
};
