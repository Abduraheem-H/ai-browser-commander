"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Use the stronger `.glass-panel` surface instead of `.glass-card`. */
  panel?: boolean;
  /** Add the violet glow ring. */
  glow?: boolean;
  /** Add the interactive hover-lift behaviour. */
  hover?: boolean;
}

/**
 * Thin wrapper over the pinned `.glass-card` / `.glass-panel` surfaces with
 * optional glow + hover affordances. The workhorse container for the app.
 */
export const GlassCard = React.forwardRef<HTMLDivElement, GlassCardProps>(
  ({ className, panel = false, glow = false, hover = false, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          panel ? "glass-panel" : "glass-card",
          glow && "glow-violet",
          hover && "card-hover",
          className
        )}
        {...props}
      />
    );
  }
);
GlassCard.displayName = "GlassCard";
