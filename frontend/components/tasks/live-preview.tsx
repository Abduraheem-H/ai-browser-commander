"use client";

/**
 * components/tasks/live-preview.tsx
 *
 * The "Live Preview" panel on the New Task builder. Lists the planned execution
 * steps (the same demo pipeline the executor runs) each with a "Pending" badge,
 * so the user can see what the agent will do before running.
 */

import * as React from "react";
import { Circle, Play } from "lucide-react";

import { cn } from "@/lib/utils";

/** Planned pipeline titles + subtitles — mirrors the backend executor steps. */
export const PLANNED_STEPS: { title: string; detail: string }[] = [
  { title: "Planning", detail: "Analyze task requirements" },
  { title: "Opening Browser", detail: "Launch browser & navigate" },
  { title: "Navigating", detail: "Load the target page" },
  { title: "Searching", detail: "Search for matching results" },
  { title: "Extracting Data", detail: "Extract structured data" },
  { title: "Validating", detail: "Validate extracted data" },
  { title: "Saving Results", detail: "Persist to database" },
];

export interface LivePreviewProps {
  /** Optional target URL shown at the top. */
  targetUrl?: string | null;
  className?: string;
}

export function LivePreview({ targetUrl, className }: LivePreviewProps) {
  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex items-center gap-2 rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg gradient-primary text-white">
          <Play className="h-3.5 w-3.5" />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-medium text-foreground">Planned workflow</p>
          <p className="truncate text-[11px] text-muted-foreground">
            {targetUrl || "No target URL set"}
          </p>
        </div>
      </div>

      <ol className="space-y-0">
        {PLANNED_STEPS.map((step, i) => {
          const isLast = i === PLANNED_STEPS.length - 1;
          return (
            <li key={step.title} className="relative flex gap-3 pb-3">
              {!isLast ? (
                <span
                  className="absolute left-[11px] top-6 h-[calc(100%-1.5rem)] w-px bg-white/10"
                  aria-hidden
                />
              ) : null}
              <span className="z-10 mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-secondary/60 text-muted-foreground ring-1 ring-white/10">
                <span className="text-[10px] font-semibold">{i + 1}</span>
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-foreground">{step.title}</p>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-slate-500/30 bg-slate-500/15 px-2 py-0.5 text-[10px] font-medium text-slate-300">
                    <Circle className="h-2 w-2" />
                    Pending
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">{step.detail}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export default LivePreview;
