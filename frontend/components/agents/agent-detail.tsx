"use client";

/**
 * components/agents/agent-detail.tsx
 *
 * Right-hand detail panel for a selected agent. Renders an overview, a
 * capabilities checklist, connected tools, the active browser provider, a
 * memory-usage bar, and a short recent-activity feed. Designed to live in a
 * sticky column beside the Agents grid.
 */

import * as React from "react";
import { motion } from "framer-motion";
import {
  Activity,
  Boxes,
  Check,
  Cpu,
  Play,
  Settings2,
  X,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { formatNumber, formatRelativeTime } from "@/lib/utils";
import {
  AGENT_GRADIENTS,
  AGENT_ICONS,
  DEFAULT_AGENT_GRADIENT,
  DEFAULT_AGENT_ICON,
  PROVIDERS,
} from "@/lib/constants";
import { GlassCard } from "@/components/shared/glass-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useSettings } from "@/hooks/use-settings";
import type { Agent } from "@/types";

/* The connected tools / integrations shown per agent (demo data). */
const CONNECTED_TOOLS = ["Chromium", "Vision OCR", "DOM Parser", "Vector Memory"];

/** Deterministic demo memory usage so the bar is stable per agent. */
function memoryUsage(agent: Agent): number {
  const base = (agent.tasks_completed % 40) + 35; // 35–75%
  return Math.min(92, base);
}

/** Synthesize a short recent-activity feed for the agent. */
function recentActivity(agent: Agent): { label: string; when: string; ok: boolean }[] {
  return [
    { label: "Completed extraction run", when: "12m ago", ok: true },
    { label: "Navigated 3 pages", when: "48m ago", ok: true },
    { label: "Retry after timeout", when: "2h ago", ok: agent.success_rate > 95 },
    { label: "Scheduled health check", when: "5h ago", ok: true },
  ];
}

export interface AgentDetailProps {
  agent: Agent | null;
  onClose?: () => void;
  onRunTest?: (agent: Agent) => void;
  className?: string;
}

export function AgentDetail({ agent, onClose, onRunTest, className }: AgentDetailProps) {
  const { data: settings } = useSettings();

  if (!agent) {
    return (
      <GlassCard panel className={cn("flex h-full flex-col items-center justify-center gap-3 p-8 text-center", className)}>
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-inset ring-primary/20">
          <Boxes className="h-6 w-6" />
        </div>
        <div className="space-y-1">
          <h3 className="text-base font-semibold text-foreground">No agent selected</h3>
          <p className="mx-auto max-w-xs text-sm text-muted-foreground">
            Select an agent from the grid to inspect its capabilities, connected
            tools, and recent activity.
          </p>
        </div>
      </GlassCard>
    );
  }

  const Icon = AGENT_ICONS[agent.slug] ?? DEFAULT_AGENT_ICON;
  const gradient = AGENT_GRADIENTS[agent.slug] ?? DEFAULT_AGENT_GRADIENT;
  const provider =
    PROVIDERS.find((p) => p.value === (settings?.browser_provider ?? "demo"))?.label ??
    "Demo Mode";
  const memory = memoryUsage(agent);
  const activity = recentActivity(agent);

  return (
    <motion.div
      key={agent.id}
      initial={{ opacity: 0, x: 16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className={cn("h-full", className)}
    >
      <GlassCard panel glow className="flex h-full flex-col overflow-hidden">
        {/* Header */}
        <div className="relative shrink-0 border-b border-white/[0.06] p-5">
          <div
            aria-hidden
            className={cn(
              "pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-gradient-to-br opacity-25 blur-2xl",
              gradient
            )}
          />
          <div className="relative flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div
                className={cn(
                  "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-lg shadow-black/20",
                  gradient
                )}
              >
                <Icon className="h-6 w-6" />
              </div>
              <div className="space-y-0.5">
                <h2 className="text-lg font-semibold text-foreground">{agent.name}</h2>
                <p className="text-xs text-muted-foreground">{agent.category} · {agent.health}</p>
              </div>
            </div>
            {onClose && (
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 shrink-0"
                onClick={onClose}
                aria-label="Close panel"
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>

        <ScrollArea className="flex-1">
          <div className="space-y-5 p-5">
            {/* Overview */}
            <section className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Overview
              </h3>
              <p className="text-sm leading-relaxed text-foreground/90">
                {agent.description}
              </p>
              <div className="grid grid-cols-3 gap-2 pt-1">
                <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 text-center">
                  <p className="text-lg font-bold text-foreground">
                    {formatNumber(agent.tasks_completed)}
                  </p>
                  <p className="text-[11px] text-muted-foreground">Tasks done</p>
                </div>
                <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 text-center">
                  <p className="text-lg font-bold text-emerald-300">
                    {agent.success_rate.toFixed(1)}%
                  </p>
                  <p className="text-[11px] text-muted-foreground">Success</p>
                </div>
                <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 text-center">
                  <p className="text-lg font-bold text-blue-300">{agent.avg_runtime}</p>
                  <p className="text-[11px] text-muted-foreground">Avg runtime</p>
                </div>
              </div>
            </section>

            <Separator />

            {/* Capabilities */}
            <section className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Capabilities
              </h3>
              <ul className="grid gap-2 sm:grid-cols-2">
                {agent.capabilities.map((cap) => (
                  <li
                    key={cap}
                    className="flex items-center gap-2 rounded-lg border border-white/[0.05] bg-white/[0.02] px-3 py-2 text-sm text-foreground/90"
                  >
                    <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-300">
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                    {cap}
                  </li>
                ))}
              </ul>
            </section>

            <Separator />

            {/* Connected tools + provider */}
            <section className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Connected Tools
              </h3>
              <div className="flex flex-wrap gap-2">
                {CONNECTED_TOOLS.map((tool) => (
                  <Badge key={tool} variant="secondary" className="gap-1.5">
                    <Boxes className="h-3 w-3 text-violet-300" />
                    {tool}
                  </Badge>
                ))}
              </div>
              <div className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5">
                <div className="flex items-center gap-2 text-sm text-foreground/90">
                  <Cpu className="h-4 w-4 text-violet-400" />
                  Browser Provider
                </div>
                <Badge variant="default">{provider}</Badge>
              </div>
            </section>

            <Separator />

            {/* Memory usage */}
            <section className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Memory Usage
                </h3>
                <span className="text-xs font-semibold text-foreground">{memory}%</span>
              </div>
              <Progress
                value={memory}
                indicatorClassName={
                  memory > 80
                    ? "bg-gradient-to-r from-amber-500 to-red-500"
                    : undefined
                }
              />
              <p className="text-[11px] text-muted-foreground">
                {memory > 80
                  ? "High utilization — consider scaling out this agent."
                  : "Healthy memory headroom for concurrent runs."}
              </p>
            </section>

            <Separator />

            {/* Recent activity */}
            <section className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Recent Activity
              </h3>
              <ul className="space-y-1.5">
                {activity.map((item, i) => (
                  <li
                    key={i}
                    className="flex items-center justify-between rounded-lg border border-white/[0.04] bg-white/[0.015] px-3 py-2"
                  >
                    <div className="flex items-center gap-2 text-sm text-foreground/90">
                      <Activity
                        className={cn(
                          "h-3.5 w-3.5",
                          item.ok ? "text-emerald-400" : "text-amber-400"
                        )}
                      />
                      {item.label}
                    </div>
                    <span className="text-xs text-muted-foreground">{item.when}</span>
                  </li>
                ))}
              </ul>
              <p className="pt-1 text-[11px] text-muted-foreground">
                Joined {formatRelativeTime(agent.created_at)}
              </p>
            </section>
          </div>
        </ScrollArea>

        {/* Footer actions */}
        <div className="shrink-0 border-t border-white/[0.06] p-4">
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="flex-1">
              <Settings2 />
              Configure
            </Button>
            <Button
              variant="gradient"
              size="sm"
              className="flex-1"
              onClick={() => onRunTest?.(agent)}
            >
              <Play />
              Run Test
            </Button>
          </div>
        </div>
      </GlassCard>
    </motion.div>
  );
}

export default AgentDetail;
