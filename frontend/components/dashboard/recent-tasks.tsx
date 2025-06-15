"use client";

/**
 * components/dashboard/recent-tasks.tsx
 *
 * Recent Tasks table for the dashboard. Each row shows an agent icon, the task
 * title + agent type, a status badge, an inline progress bar, and a relative
 * "started" time. A lightweight client-side pager paginates the rows.
 *
 * Rows link to the live task page. Loading + empty states included.
 */

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, ListChecks, Plus } from "lucide-react";

import { cn, formatRelativeTime } from "@/lib/utils";
import { GlassCard } from "@/components/shared/glass-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AGENT_GRADIENTS,
  AGENT_ICONS,
  DEFAULT_AGENT_GRADIENT,
  DEFAULT_AGENT_ICON,
} from "@/lib/constants";
import type { Task } from "@/types";

export interface RecentTasksProps {
  tasks: Task[];
  isLoading?: boolean;
  /** Rows per page. */
  pageSize?: number;
  className?: string;
}

const AGENT_LABELS: Record<string, string> = {
  browser: "Browser Agent",
  research: "Research Agent",
  extraction: "Extraction Agent",
  form_filler: "Form Filler",
  monitoring: "Monitoring Agent",
  scheduler: "Scheduler Agent",
};

export function RecentTasks({
  tasks,
  isLoading,
  pageSize = 5,
  className,
}: RecentTasksProps) {
  const [page, setPage] = React.useState(0);

  const totalPages = Math.max(1, Math.ceil(tasks.length / pageSize));
  const safePage = Math.min(page, totalPages - 1);
  const start = safePage * pageSize;
  const pageTasks = tasks.slice(start, start + pageSize);

  return (
    <GlassCard className={cn("flex flex-col p-5", className)}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <ListChecks className="h-4 w-4 text-violet-400" />
          Recent Tasks
        </div>
        <Button asChild variant="ghost" size="sm" className="text-muted-foreground">
          <Link href="/tasks">View all</Link>
        </Button>
      </div>

      <div className="mt-3 flex-1">
        {isLoading ? (
          <LoadingRows count={pageSize} />
        ) : pageTasks.length === 0 ? (
          <EmptyTasks />
        ) : (
          <ul className="divide-y divide-white/[0.05]">
            {pageTasks.map((task, i) => (
              <TaskRow key={task.id} task={task} index={i} />
            ))}
          </ul>
        )}
      </div>

      {!isLoading && tasks.length > pageSize ? (
        <div className="mt-3 flex items-center justify-between border-t border-white/[0.05] pt-3 text-xs text-muted-foreground">
          <span>
            Showing {start + 1}–{Math.min(start + pageSize, tasks.length)} of {tasks.length}
          </span>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              className="h-7 w-7"
              disabled={safePage === 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              aria-label="Previous page"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="px-1 tabular-nums">
              {safePage + 1} / {totalPages}
            </span>
            <Button
              variant="outline"
              size="icon"
              className="h-7 w-7"
              disabled={safePage >= totalPages - 1}
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              aria-label="Next page"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      ) : null}
    </GlassCard>
  );
}

function TaskRow({ task, index }: { task: Task; index: number }) {
  const Icon = AGENT_ICONS[task.agent_type] ?? DEFAULT_AGENT_ICON;
  const gradient = AGENT_GRADIENTS[task.agent_type] ?? DEFAULT_AGENT_GRADIENT;
  const agentLabel = AGENT_LABELS[task.agent_type] ?? "Browser Agent";
  const progress = Math.min(100, Math.max(0, task.progress ?? 0));

  return (
    <motion.li
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: index * 0.04 }}
    >
      <Link
        href={`/tasks/${task.id}`}
        className="group flex items-center gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-white/[0.03]"
      >
        <div
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-white shadow-sm",
            gradient
          )}
        >
          <Icon className="h-4 w-4" />
        </div>

        <div className="min-w-0 flex-1">
          <p className="line-clamp-1 text-sm font-medium text-foreground transition-colors group-hover:text-violet-300">
            {task.title}
          </p>
          <p className="text-xs text-muted-foreground">{agentLabel}</p>
        </div>

        {/* Progress (hidden on small screens) */}
        <div className="hidden w-28 shrink-0 md:block">
          <div className="mb-1 flex items-center justify-between text-[10px] text-muted-foreground">
            <span>{progress}%</span>
          </div>
          <Progress value={progress} className="h-1.5" />
        </div>

        <div className="hidden w-24 shrink-0 justify-center sm:flex">
          <StatusBadge status={task.status} />
        </div>

        <div className="w-16 shrink-0 text-right text-xs text-muted-foreground">
          {formatRelativeTime(task.started_at ?? task.created_at)}
        </div>
      </Link>
    </motion.li>
  );
}

function LoadingRows({ count }: { count: number }) {
  return (
    <ul className="divide-y divide-white/[0.05]">
      {Array.from({ length: count }).map((_, i) => (
        <li key={i} className="flex items-center gap-3 px-2 py-2.5">
          <Skeleton className="h-9 w-9 rounded-lg" />
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-3.5 w-2/3" />
            <Skeleton className="h-3 w-1/3" />
          </div>
          <Skeleton className="hidden h-1.5 w-28 md:block" />
          <Skeleton className="hidden h-5 w-20 rounded-full sm:block" />
          <Skeleton className="h-3 w-12" />
        </li>
      ))}
    </ul>
  );
}

function EmptyTasks() {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-10 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary/60 text-muted-foreground">
        <ListChecks className="h-6 w-6" />
      </div>
      <div>
        <p className="text-sm font-medium text-foreground">No tasks yet</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Your recent automations will appear here.
        </p>
      </div>
      <Button asChild variant="gradient" size="sm">
        <Link href="/tasks/new">
          <Plus className="h-4 w-4" />
          New Task
        </Link>
      </Button>
    </div>
  );
}

export default RecentTasks;
