"use client";

/**
 * components/tasks/execution-steps.tsx
 *
 * Vertical timeline of the task's execution steps. Each node shows a status
 * icon (pending / in-progress spinner / completed check / failed), the step
 * title + description, and a relative timestamp. New / changing steps animate.
 *
 * Drives off the streamed `TaskStep[]` from `useTaskSocket`, but if that's
 * empty (e.g. a completed task loaded from the API) it falls back to the
 * provided `fallbackSteps`.
 */

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Loader2, Circle, X } from "lucide-react";

import { cn, formatRelativeTime } from "@/lib/utils";
import type { StepStatus, TaskStep } from "@/types";

export interface ExecutionStepsProps {
  steps: TaskStep[];
  fallbackSteps?: TaskStep[];
  className?: string;
}

function StepIcon({ status }: { status: StepStatus }) {
  if (status === "completed") {
    return (
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/40">
        <Check className="h-3.5 w-3.5" />
      </span>
    );
  }
  if (status === "in_progress") {
    return (
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-violet-500/15 text-violet-300 ring-1 ring-violet-500/40">
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      </span>
    );
  }
  if (status === "failed") {
    return (
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-red-500/15 text-red-400 ring-1 ring-red-500/40">
        <X className="h-3.5 w-3.5" />
      </span>
    );
  }
  return (
    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-secondary/60 text-muted-foreground ring-1 ring-white/10">
      <Circle className="h-2.5 w-2.5" />
    </span>
  );
}

export function ExecutionSteps({
  steps,
  fallbackSteps = [],
  className,
}: ExecutionStepsProps) {
  const list = steps.length > 0 ? steps : fallbackSteps;

  if (list.length === 0) {
    return (
      <div
        className={cn(
          "rounded-xl border border-dashed border-white/10 bg-white/[0.02] px-4 py-6 text-center text-sm text-muted-foreground",
          className
        )}
      >
        Waiting for the agent to start…
      </div>
    );
  }

  return (
    <ol className={cn("relative space-y-0", className)}>
      <AnimatePresence initial={false}>
        {list.map((step, i) => {
          const isLast = i === list.length - 1;
          return (
            <motion.li
              key={step.step_number}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.25 }}
              className="relative flex gap-3 pb-4"
            >
              {/* Connector line */}
              {!isLast ? (
                <span
                  className={cn(
                    "absolute left-[13px] top-7 h-[calc(100%-1.75rem)] w-px",
                    step.status === "completed"
                      ? "bg-emerald-500/30"
                      : "bg-white/10"
                  )}
                  aria-hidden
                />
              ) : null}

              <div className="z-10 shrink-0">
                <StepIcon status={step.status} />
              </div>

              <div className="min-w-0 flex-1 pt-0.5">
                <div className="flex items-center justify-between gap-2">
                  <p
                    className={cn(
                      "text-sm font-medium",
                      step.status === "pending"
                        ? "text-muted-foreground"
                        : "text-foreground"
                    )}
                  >
                    {step.title}
                  </p>
                  {step.status !== "pending" ? (
                    <span className="shrink-0 text-[11px] text-muted-foreground">
                      {formatRelativeTime(step.timestamp)}
                    </span>
                  ) : null}
                </div>
                {step.description ? (
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {step.description}
                  </p>
                ) : null}
                {step.status === "in_progress" ? (
                  <span className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] font-medium text-violet-300">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-violet-400" />
                    Running…
                  </span>
                ) : null}
              </div>
            </motion.li>
          );
        })}
      </AnimatePresence>
    </ol>
  );
}

export default ExecutionSteps;
