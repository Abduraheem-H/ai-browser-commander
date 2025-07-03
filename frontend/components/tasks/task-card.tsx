"use client";

/**
 * components/tasks/task-card.tsx
 *
 * Premium glass card for a single Task, used on the Live Tasks grid. Shows the
 * agent glyph, title, prompt preview, status badge, a live-ish progress bar for
 * running tasks, priority, and a relative "started" time. The whole card links
 * to the live execution page.
 */

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Clock, AlertTriangle } from "lucide-react";

import { cn, formatRelativeTime } from "@/lib/utils";
import {
  AGENT_GRADIENTS,
  AGENT_ICONS,
  DEFAULT_AGENT_GRADIENT,
  DEFAULT_AGENT_ICON,
  PRIORITY_STYLES,
  STATUS_STYLES,
} from "@/lib/constants";
import type { Task } from "@/types";
import { Progress } from "@/components/ui/progress";

export interface TaskCardProps {
  task: Task;
  index?: number;
}

export function TaskCard({ task, index = 0 }: TaskCardProps) {
  const Icon = AGENT_ICONS[task.agent_type] ?? DEFAULT_AGENT_ICON;
  const gradient = AGENT_GRADIENTS[task.agent_type] ?? DEFAULT_AGENT_GRADIENT;
  const status = STATUS_STYLES[task.status];
  const priority = PRIORITY_STYLES[task.priority];
  const isRunning = task.status === "running";
  const isFailed = task.status === "failed";

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.05, 0.4) }}
    >
      <Link
        href={`/tasks/${task.id}`}
        className={cn(
          "group glass-card card-hover relative block overflow-hidden p-5",
          isRunning && "glow-violet"
        )}
      >
        {/* Running ambient glow */}
        {isRunning ? (
          <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-violet-500/20 blur-3xl" />
        ) : null}

        <div className="relative flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <div
              className={cn(
                "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-lg",
                gradient
              )}
            >
              <Icon className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h3 className="truncate text-sm font-semibold text-foreground">
                {task.title}
              </h3>
              <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                {task.prompt}
              </p>
            </div>
          </div>
          <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-violet-300" />
        </div>

        {/* Status + priority */}
        <div className="relative mt-4 flex flex-wrap items-center gap-2">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium",
              status.className
            )}
          >
            <span className={cn("h-1.5 w-1.5 rounded-full", status.dot)} />
            {status.label}
          </span>
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium",
              priority.className
            )}
          >
            <span className={cn("h-1.5 w-1.5 rounded-full", priority.dot)} />
            {priority.label}
          </span>
          <span className="rounded-full border border-white/10 px-2.5 py-0.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {task.output_format}
          </span>
        </div>

        {/* Progress (running) or error (failed) */}
        {isRunning ? (
          <div className="relative mt-4 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Progress</span>
              <span className="font-semibold text-violet-300">{task.progress}%</span>
            </div>
            <Progress value={task.progress} className="h-1.5" />
          </div>
        ) : null}

        {isFailed && task.error_message ? (
          <div className="relative mt-4 flex items-start gap-2 rounded-lg border border-red-500/20 bg-red-500/[0.06] px-3 py-2">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-400" />
            <p className="line-clamp-2 text-xs text-red-200/90">{task.error_message}</p>
          </div>
        ) : null}

        {/* Footer */}
        <div className="relative mt-4 flex items-center justify-between border-t border-white/[0.05] pt-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" />
            {task.started_at
              ? `Started ${formatRelativeTime(task.started_at)}`
              : `Created ${formatRelativeTime(task.created_at)}`}
          </span>
          <span className="capitalize">{task.agent_type.replace(/_/g, " ")} agent</span>
        </div>
      </Link>
    </motion.div>
  );
}

export default TaskCard;
