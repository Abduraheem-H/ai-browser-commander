"use client";

import { Check, Circle, Loader2, X } from "lucide-react";

import { cn } from "@/lib/utils";
import type { StepStatus } from "@/types";

export interface StepStatusIconProps {
  status: StepStatus;
  className?: string;
  /** Diameter of the icon container in pixels. Defaults to 24. */
  size?: number;
}

/**
 * Circular status indicator for execution-timeline steps. Spins while
 * in_progress, shows a check when completed, an X when failed, and a hollow
 * dot when pending.
 */
export function StepStatusIcon({
  status,
  className,
  size = 24,
}: StepStatusIconProps) {
  const base =
    "flex items-center justify-center rounded-full border transition-colors";
  const dimension = { width: size, height: size };

  if (status === "completed") {
    return (
      <span
        style={dimension}
        className={cn(
          base,
          "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
          className
        )}
      >
        <Check className="h-3.5 w-3.5" strokeWidth={3} />
      </span>
    );
  }

  if (status === "in_progress") {
    return (
      <span
        style={dimension}
        className={cn(
          base,
          "border-violet-500/40 bg-violet-500/15 text-violet-300",
          className
        )}
      >
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      </span>
    );
  }

  if (status === "failed") {
    return (
      <span
        style={dimension}
        className={cn(
          base,
          "border-red-500/40 bg-red-500/15 text-red-300",
          className
        )}
      >
        <X className="h-3.5 w-3.5" strokeWidth={3} />
      </span>
    );
  }

  // pending
  return (
    <span
      style={dimension}
      className={cn(
        base,
        "border-border bg-secondary/40 text-muted-foreground",
        className
      )}
    >
      <Circle className="h-2 w-2 fill-current" />
    </span>
  );
}
