"use client";

import { Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";
import { Logo } from "@/components/shared/logo";

export interface SpinnerProps {
  className?: string;
  /** Diameter in pixels. Defaults to 20. */
  size?: number;
}

/** Minimal inline spinner. */
export function Spinner({ className, size = 20 }: SpinnerProps) {
  return (
    <Loader2
      style={{ width: size, height: size }}
      className={cn("animate-spin text-primary", className)}
    />
  );
}

export interface PageLoaderProps {
  /** Optional label shown beneath the brand mark. */
  label?: string;
  className?: string;
}

/**
 * Full-height branded loader. Used for route-group auth gating and Suspense
 * fallbacks so the screen is never blank.
 */
export function PageLoader({ label = "Loading…", className }: PageLoaderProps) {
  return (
    <div
      className={cn(
        "flex min-h-[60vh] w-full flex-col items-center justify-center gap-5",
        className
      )}
    >
      <div className="animate-pulse">
        <Logo />
      </div>
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Spinner size={16} />
        <span>{label}</span>
      </div>
    </div>
  );
}
