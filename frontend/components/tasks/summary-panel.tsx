"use client";

/**
 * components/tasks/summary-panel.tsx
 *
 * The New Task "Summary" panel — a compact recap of the configured run: agent,
 * priority, max steps, estimated duration, output format, and a (demo) cost
 * estimate derived from the step budget.
 */

import * as React from "react";
import { Bot, Flag, Layers, Clock, FileOutput, Coins } from "lucide-react";

import { cn } from "@/lib/utils";
import { PRIORITY_STYLES } from "@/lib/constants";
import type { Agent, Priority } from "@/types";

export interface SummaryPanelProps {
  agent: Agent | undefined;
  priority: Priority;
  maxSteps: number;
  outputFormat: string;
  className?: string;
}

/** Rough estimate: each step ~1.4s in demo cadence. */
function estimateDuration(maxSteps: number): string {
  const seconds = Math.round(maxSteps * 1.4);
  if (seconds < 60) return `~${seconds}s`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return s > 0 ? `~${m}m ${s}s` : `~${m}m`;
}

/** Demo cost estimate: $0.012 per step, floored at a few cents. */
function estimateCost(maxSteps: number): string {
  const cost = Math.max(0.03, maxSteps * 0.012);
  return `$${cost.toFixed(2)}`;
}

function Row({
  icon: Icon,
  label,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
        <Icon className="h-3.5 w-3.5" />
        {label}
      </span>
      <span className="text-right text-xs font-medium text-foreground">{children}</span>
    </div>
  );
}

export function SummaryPanel({
  agent,
  priority,
  maxSteps,
  outputFormat,
  className,
}: SummaryPanelProps) {
  const prio = PRIORITY_STYLES[priority];
  return (
    <div className={cn("divide-y divide-white/[0.05]", className)}>
      <Row icon={Bot} label="Agent">
        {agent?.name ?? "Browser Agent"}
      </Row>
      <Row icon={Flag} label="Priority">
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5",
            prio.className
          )}
        >
          <span className={cn("h-1.5 w-1.5 rounded-full", prio.dot)} />
          {prio.label}
        </span>
      </Row>
      <Row icon={Layers} label="Max steps">
        {maxSteps}
      </Row>
      <Row icon={Clock} label="Est. duration">
        {estimateDuration(maxSteps)}
      </Row>
      <Row icon={FileOutput} label="Output">
        <span className="uppercase">{outputFormat}</span>
      </Row>
      <Row icon={Coins} label="Est. cost">
        <span className="text-emerald-300">{estimateCost(maxSteps)}</span>
      </Row>
    </div>
  );
}

export default SummaryPanel;
