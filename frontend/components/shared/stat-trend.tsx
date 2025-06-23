"use client";

import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";

import { cn } from "@/lib/utils";

export interface StatTrendProps {
  /** Percentage delta. Positive renders green/up, negative red/down. */
  delta: number;
  /** Suffix appended to the formatted delta. Defaults to "%". */
  suffix?: string;
  /**
   * When true, a negative delta is treated as positive (good) — e.g. for
   * metrics where lower is better. Defaults to false.
   */
  invert?: boolean;
  className?: string;
}

/**
 * Delta pill for stat cards: a colored arrow + signed percentage.
 */
export function StatTrend({
  delta,
  suffix = "%",
  invert = false,
  className,
}: StatTrendProps) {
  const isZero = delta === 0 || Number.isNaN(delta);
  const isPositive = delta > 0;
  // "good" decides the color; "isPositive" decides the arrow direction.
  const good = invert ? !isPositive : isPositive;

  const formatted = `${isPositive ? "+" : ""}${
    Math.round(delta * 10) / 10
  }${suffix}`;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold",
        isZero
          ? "bg-secondary/60 text-muted-foreground"
          : good
            ? "bg-emerald-500/15 text-emerald-300"
            : "bg-red-500/15 text-red-300",
        className
      )}
    >
      {isZero ? (
        <Minus className="h-3 w-3" />
      ) : isPositive ? (
        <ArrowUpRight className="h-3 w-3" />
      ) : (
        <ArrowDownRight className="h-3 w-3" />
      )}
      {formatted}
    </span>
  );
}
