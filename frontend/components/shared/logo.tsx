"use client";

import { Bot } from "lucide-react";

import { cn } from "@/lib/utils";

export interface LogoProps {
  collapsed?: boolean;
  className?: string;
}

/**
 * Brand mark: a glowing gradient rounded square holding a bot glyph, plus the
 * "AI BROWSER COMMANDER" wordmark. When `collapsed`, only the glyph renders.
 */
export function Logo({ collapsed = false, className }: LogoProps) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl gradient-primary shadow-lg shadow-violet-500/30">
        <Bot className="h-5 w-5 text-white" />
        <span className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-white/20" />
      </div>

      {!collapsed && (
        <div className="flex flex-col leading-none">
          <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
            AI Browser
          </span>
          <span className="gradient-text text-base font-bold uppercase tracking-[0.18em]">
            Commander
          </span>
        </div>
      )}
    </div>
  );
}
