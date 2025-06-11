"use client";

/**
 * components/dashboard/active-task-card.tsx
 *
 * Highlights the single currently-running task on the dashboard: title, agent,
 * a live-feeling progress bar, the current step caption, and a small grid of
 * run metrics (completed steps, success rate, est. time remaining).
 *
 * If no task is running it renders a tidy empty state with a CTA to start one.
 */

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Activity, ArrowRight, Loader2, Plus, Zap } from "lucide-react";

import { cn } from "@/lib/utils";
import { GlassCard } from "@/components/shared/glass-card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import {
  AGENT_GRADIENTS,
  AGENT_ICONS,
  DEFAULT_AGENT_GRADIENT,
  DEFAULT_AGENT_ICON,
} from "@/lib/constants";
import type { Task } from "@/types";

export interface ActiveTaskCardProps {
  task?: Task | null;
  /** Estimated steps completed / total for the metric grid. */
  successRate?: number;
  className?: string;
}

/** A short, friendly "current action" caption derived from progress. */
function currentStepLabel(progress: number): string {
  if (progress < 12) return "Planning task requirements";
  if (progress < 25) return "Launching browser session";
  if (progress < 45) return "Navigating to target page";
  if (progress < 62) return "Searching for matching results";
  if (progress < 80) return "Extracting structured data";
  if (progress < 92) return "Validating extracted data";
  return "Persisting results to database";
}

export function ActiveTaskCard({
  task,
  successRate = 92.4,
  className,
}: ActiveTaskCardProps) {
  if (!task) {
    return (
      <GlassCard className={cn("flex flex-col p-6", className)}>
        <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <Activity className="h-4 w-4 text-violet-400" />
          Active Task
        </div>
        <div className="flex flex-1 flex-col items-center justify-center gap-3 py-8 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary/60 text-muted-foreground">
            <Zap className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-foreground">No active tasks</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Launch a new automation to watch it run live.
            </p>
          </div>
          <Button asChild variant="gradient" size="sm">
            <Link href="/tasks/new">
              <Plus className="h-4 w-4" />
              New Task
            </Link>
          </Button>
        </div>
      </GlassCard>
    );
  }

  const Icon = AGENT_ICONS[task.agent_type] ?? DEFAULT_AGENT_ICON;
  const gradient = AGENT_GRADIENTS[task.agent_type] ?? DEFAULT_AGENT_GRADIENT;
  const progress = Math.min(100, Math.max(0, task.progress ?? 0));
  const totalSteps = task.max_steps || 25;
  const completedSteps = Math.round((progress / 100) * totalSteps);
  const etaMinutes = Math.max(0, Math.ceil(((100 - progress) / 100) * 4.5));

  return (
    <GlassCard hover glow className={cn("p-6", className)}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <Activity className="h-4 w-4 text-violet-400" />
          Active Task
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/30 bg-violet-500/15 px-2.5 py-0.5 text-xs font-medium text-violet-300">
          <Loader2 className="h-3 w-3 animate-spin" />
          Running
        </span>
      </div>

      <div className="mt-4 flex items-start gap-3">
        <div
          className={cn(
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-lg shadow-black/20",
            gradient
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <Link
            href={`/tasks/${task.id}`}
            className="line-clamp-1 text-sm font-semibold text-foreground transition-colors hover:text-violet-300"
          >
            {task.title}
          </Link>
          <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
            {task.target_url || task.prompt}
          </p>
        </div>
      </div>

      <div className="mt-5">
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="font-medium text-muted-foreground">
            {currentStepLabel(progress)}
          </span>
          <span className="font-semibold text-foreground">{progress}%</span>
        </div>
        <Progress value={progress} />
        {/* Animated shimmer overlay to make the bar feel alive */}
        <motion.div
          aria-hidden
          className="mt-1.5 h-px w-full origin-left bg-gradient-to-r from-violet-500/60 via-fuchsia-500/40 to-transparent"
          initial={{ scaleX: 0.2, opacity: 0.4 }}
          animate={{ scaleX: 1, opacity: 0.9 }}
          transition={{ duration: 1.6, repeat: Infinity, repeatType: "reverse" }}
        />
      </div>

      <div className="mt-5 grid grid-cols-3 gap-3">
        <Metric label="Steps" value={`${completedSteps}/${totalSteps}`} />
        <Metric label="Success" value={`${successRate.toFixed(1)}%`} accent="emerald" />
        <Metric label="Est. time" value={`~${etaMinutes}m`} accent="violet" />
      </div>

      <Button asChild variant="outline" size="sm" className="mt-5 w-full">
        <Link href={`/tasks/${task.id}`}>
          View live execution
          <ArrowRight className="h-4 w-4" />
        </Link>
      </Button>
    </GlassCard>
  );
}

function Metric({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: "violet" | "emerald";
}) {
  return (
    <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5 text-center">
      <p
        className={cn(
          "text-base font-bold tracking-tight",
          accent === "emerald" && "text-emerald-300",
          accent === "violet" && "text-violet-300",
          !accent && "text-foreground"
        )}
      >
        {value}
      </p>
      <p className="mt-0.5 text-[11px] font-medium text-muted-foreground">{label}</p>
    </div>
  );
}

export default ActiveTaskCard;
