"use client";

/**
 * components/dashboard/stat-card.tsx
 *
 * Premium KPI card used in the dashboard's top row. Renders an icon in a
 * gradient tile, a large value, a delta pill (StatTrend) and a tiny Sparkline.
 *
 * Composes the shared <GlassCard>, <Sparkline> and <StatTrend> primitives plus
 * the lucide icon passed by the caller. Animated entrance is handled by the
 * page's framer-motion stagger container (this card stays presentational).
 */

import * as React from "react";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { GlassCard } from "@/components/shared/glass-card";
import { Sparkline } from "@/components/shared/sparkline";
import { StatTrend } from "@/components/shared/stat-trend";

export interface StatCardProps {
  /** Short label, e.g. "Total Tasks". */
  label: string;
  /** Pre-formatted display value, e.g. "1.28K", "92.4%". */
  value: string;
  /** lucide icon component rendered in the gradient tile. */
  icon: LucideIcon;
  /** Percentage delta vs. previous period (positive = up). */
  delta?: number;
  /** Tailwind gradient classes for the icon tile, e.g. "from-violet-500 to-blue-500". */
  gradient?: string;
  /** Sparkline data series. */
  sparkData?: number[];
  /** Sparkline stroke/fill color (CSS color). */
  sparkColor?: string;
  /** Optional sub-caption under the value (e.g. "this month"). */
  caption?: string;
  className?: string;
}

export function StatCard({
  label,
  value,
  icon: Icon,
  delta,
  gradient = "from-violet-500 to-blue-500",
  sparkData,
  sparkColor = "#8b5cf6",
  caption,
  className,
}: StatCardProps) {
  return (
    <GlassCard hover className={cn("relative overflow-hidden p-5", className)}>
      {/* Faint corner glow keyed to the icon gradient */}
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
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-lg shadow-black/20",
            gradient
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
        {typeof delta === "number" ? <StatTrend delta={delta} /> : null}
      </div>

      <div className="relative mt-4">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <div className="mt-1 flex items-end justify-between gap-3">
          <p className="text-3xl font-bold tracking-tight text-foreground">{value}</p>
        </div>
        {caption ? (
          <p className="mt-0.5 text-xs text-muted-foreground/80">{caption}</p>
        ) : null}
      </div>

      {sparkData && sparkData.length > 1 ? (
        <div className="relative mt-3 h-10">
          <Sparkline data={sparkData} color={sparkColor} />
        </div>
      ) : null}
    </GlassCard>
  );
}

export default StatCard;
