"use client";

/**
 * components/dashboard/system-status.tsx
 *
 * Right-column System Status panel. Renders the 4 SystemStatusItems from the
 * dashboard stats (Browser / Agent / Database / API) each with a health dot,
 * a status label and a tiny inline Sparkline showing recent stability.
 */

import * as React from "react";
import { Activity, Cpu, Database, Globe, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { GlassCard } from "@/components/shared/glass-card";
import { Sparkline } from "@/components/shared/sparkline";
import type { SystemStatusItem } from "@/types";

const ITEM_ICONS: Record<string, LucideIcon> = {
  Browser: Globe,
  Agent: Cpu,
  Database: Database,
  API: Activity,
};

/** Map a free-form status string to dot color + label tone. */
function statusTone(status: string): { dot: string; text: string } {
  const s = status.toLowerCase();
  if (s === "healthy" || s === "active" || s === "ok" || s === "online") {
    return { dot: "bg-emerald-400", text: "text-emerald-300" };
  }
  if (s === "degraded" || s === "idle" || s === "warning") {
    return { dot: "bg-amber-400", text: "text-amber-300" };
  }
  if (s === "down" || s === "error" || s === "offline") {
    return { dot: "bg-red-400", text: "text-red-300" };
  }
  return { dot: "bg-violet-400", text: "text-violet-300" };
}

// Small deterministic "stability" series per item index so each row's
// sparkline looks distinct but stable across renders.
const SPARK_SERIES: number[][] = [
  [8, 9, 8, 9, 10, 9, 10, 10],
  [6, 8, 7, 9, 8, 9, 9, 10],
  [9, 9, 10, 9, 10, 10, 9, 10],
  [7, 8, 8, 7, 9, 8, 9, 9],
];

const SPARK_COLORS = ["#22d3ee", "#8b5cf6", "#34d399", "#3b82f6"];

export interface SystemStatusProps {
  items: SystemStatusItem[];
  className?: string;
}

export function SystemStatus({ items, className }: SystemStatusProps) {
  return (
    <GlassCard className={cn("p-5", className)}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <Activity className="h-4 w-4 text-violet-400" />
          System Status
        </div>
        <span className="flex items-center gap-1.5 text-xs text-emerald-300">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          Operational
        </span>
      </div>

      <div className="mt-4 space-y-2">
        {items.map((item, i) => {
          const Icon = ITEM_ICONS[item.name] ?? Activity;
          const tone = statusTone(item.status);
          return (
            <div
              key={item.name}
              className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5 transition-colors hover:bg-white/[0.04]"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-secondary/60 text-muted-foreground">
                <Icon className="h-4 w-4" />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-foreground">{item.name}</p>
                  <span className={cn("flex items-center gap-1.5 text-xs font-medium", tone.text)}>
                    <span className={cn("h-1.5 w-1.5 rounded-full", tone.dot)} />
                    {item.status}
                  </span>
                </div>
                <p className="truncate text-xs text-muted-foreground">{item.detail}</p>
              </div>

              <div className="hidden h-7 w-16 shrink-0 sm:block">
                <Sparkline
                  data={SPARK_SERIES[i % SPARK_SERIES.length]}
                  color={SPARK_COLORS[i % SPARK_COLORS.length]}
                />
              </div>
            </div>
          );
        })}
      </div>
    </GlassCard>
  );
}

export default SystemStatus;
