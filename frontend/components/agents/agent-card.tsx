"use client";

/**
 * components/agents/agent-card.tsx
 *
 * Premium agent tile for the Agents grid. Shows the agent's gradient icon,
 * status badge, headline stats (tasks completed, success rate, health) and a
 * pair of actions (Configure / Run Test). Selecting the card surfaces the
 * AgentDetail side panel (handled by the parent page).
 */

import * as React from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Settings2, Sparkles, Timer } from "lucide-react";

import { cn } from "@/lib/utils";
import { formatNumber } from "@/lib/utils";
import {
  AGENT_GRADIENTS,
  AGENT_ICONS,
  DEFAULT_AGENT_GRADIENT,
  DEFAULT_AGENT_ICON,
} from "@/lib/constants";
import { GlassCard } from "@/components/shared/glass-card";
import { Button } from "@/components/ui/button";
import type { Agent } from "@/types";

/** Map a (possibly idle) agent status string to a small pill style. */
function statusPill(status: string): { label: string; className: string; dot: string } {
  const s = (status || "").toLowerCase();
  if (s === "active") {
    return {
      label: "Active",
      className: "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30",
      dot: "bg-emerald-400",
    };
  }
  if (s === "idle") {
    return {
      label: "Idle",
      className: "bg-amber-500/15 text-amber-300 border border-amber-500/30",
      dot: "bg-amber-400",
    };
  }
  if (s === "error" || s === "down") {
    return {
      label: "Error",
      className: "bg-red-500/15 text-red-300 border border-red-500/30",
      dot: "bg-red-400",
    };
  }
  return {
    label: status || "Unknown",
    className: "bg-slate-500/15 text-slate-300 border border-slate-500/30",
    dot: "bg-slate-400",
  };
}

export interface AgentCardProps {
  agent: Agent;
  /** Highlight when this card's agent is the one shown in the detail panel. */
  selected?: boolean;
  onSelect?: (agent: Agent) => void;
  /** Run a quick test against the agent (stubbed by the parent). */
  onRunTest?: (agent: Agent) => void;
  className?: string;
}

export function AgentCard({
  agent,
  selected = false,
  onSelect,
  onRunTest,
  className,
}: AgentCardProps) {
  const Icon = AGENT_ICONS[agent.slug] ?? DEFAULT_AGENT_ICON;
  const gradient = AGENT_GRADIENTS[agent.slug] ?? DEFAULT_AGENT_GRADIENT;
  const pill = statusPill(agent.status);

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 300, damping: 24 }}
    >
      <GlassCard
        hover
        role="button"
        tabIndex={0}
        onClick={() => onSelect?.(agent)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onSelect?.(agent);
          }
        }}
        className={cn(
          "group relative flex h-full cursor-pointer flex-col gap-4 overflow-hidden p-5 outline-none",
          selected && "glow-violet ring-1 ring-primary/50",
          className
        )}
      >
        {/* Corner glow keyed to the agent gradient */}
        <div
          aria-hidden
          className={cn(
            "pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-gradient-to-br opacity-20 blur-2xl",
            gradient
          )}
        />

        <div className="relative flex items-start justify-between gap-3">
          <div
            className={cn(
              "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-lg shadow-black/20",
              gradient
            )}
          >
            <Icon className="h-6 w-6" />
          </div>
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium",
              pill.className
            )}
          >
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                pill.dot,
                pill.label === "Active" && "animate-pulse"
              )}
            />
            {pill.label}
          </span>
        </div>

        <div className="relative space-y-1">
          <h3 className="text-base font-semibold text-foreground">{agent.name}</h3>
          <p className="line-clamp-2 text-sm text-muted-foreground">
            {agent.description}
          </p>
        </div>

        {/* Stats row */}
        <div className="relative grid grid-cols-3 gap-2 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
              <Sparkles className="h-3 w-3 text-violet-400" />
              Tasks
            </div>
            <p className="text-sm font-semibold text-foreground">
              {formatNumber(agent.tasks_completed)}
            </p>
          </div>
          <div className="space-y-0.5">
            <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
              <CheckCircle2 className="h-3 w-3 text-emerald-400" />
              Success
            </div>
            <p className="text-sm font-semibold text-foreground">
              {agent.success_rate.toFixed(1)}%
            </p>
          </div>
          <div className="space-y-0.5">
            <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
              <Timer className="h-3 w-3 text-blue-400" />
              Avg
            </div>
            <p className="text-sm font-semibold text-foreground">{agent.avg_runtime}</p>
          </div>
        </div>

        {/* Actions */}
        <div className="relative mt-auto flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="flex-1"
            onClick={(e) => {
              e.stopPropagation();
              onSelect?.(agent);
            }}
          >
            <Settings2 />
            Configure
          </Button>
          <Button
            variant="gradient"
            size="sm"
            className="flex-1"
            onClick={(e) => {
              e.stopPropagation();
              onRunTest?.(agent);
            }}
          >
            <Sparkles />
            Run Test
          </Button>
        </div>
      </GlassCard>
    </motion.div>
  );
}

export default AgentCard;
