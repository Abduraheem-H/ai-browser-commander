"use client";

/**
 * /results — Completed-task results browser.
 *
 * Left: a selectable list of completed (and failed) tasks. Right: the selected
 * task's extracted data table, an execution summary (duration, steps,
 * success/failure reason), the step log, and Export buttons (CSV / Excel / JSON).
 *
 * Composes useTasks(status: completed), useTaskResults, useTaskSteps and the
 * shared <ExportButtons> exporter.
 */

import * as React from "react";
import { motion } from "framer-motion";
import {
  BarChart3,
  CheckCircle2,
  Clock,
  Database,
  FileWarning,
  ListChecks,
  XCircle,
} from "lucide-react";

import { useTasks, useTaskResults, useTaskSteps } from "@/hooks/use-tasks";
import { PageHeader } from "@/components/shared/page-header";
import { GlassCard } from "@/components/shared/glass-card";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { StepStatusIcon } from "@/components/shared/step-status-icon";
import { ExportButtons } from "@/components/tasks/export-buttons";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { formatDuration, formatRelativeTime } from "@/lib/utils";
import {
  AGENT_GRADIENTS,
  AGENT_ICONS,
  DEFAULT_AGENT_GRADIENT,
  DEFAULT_AGENT_ICON,
} from "@/lib/constants";
import type { Task } from "@/types";

function TaskListItem({
  task,
  selected,
  onSelect,
}: {
  task: Task;
  selected: boolean;
  onSelect: (t: Task) => void;
}) {
  const Icon = AGENT_ICONS[task.agent_type] ?? DEFAULT_AGENT_ICON;
  const gradient = AGENT_GRADIENTS[task.agent_type] ?? DEFAULT_AGENT_GRADIENT;
  return (
    <button
      type="button"
      onClick={() => onSelect(task)}
      className={cn(
        "flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-colors",
        selected
          ? "border-primary/50 bg-primary/[0.08]"
          : "border-white/[0.05] bg-white/[0.02] hover:bg-white/[0.04]"
      )}
    >
      <div
        className={cn(
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-white",
          gradient
        )}
      >
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1 space-y-1">
        <p className="truncate text-sm font-medium text-foreground">{task.title}</p>
        <div className="flex items-center gap-2">
          <StatusBadge status={task.status} />
          <span className="text-[11px] text-muted-foreground">
            {formatRelativeTime(task.completed_at ?? task.created_at)}
          </span>
        </div>
      </div>
    </button>
  );
}

function ResultsDetail({ task }: { task: Task }) {
  const { data: result, isLoading: resultLoading } = useTaskResults(task.id);
  const { data: steps, isLoading: stepsLoading } = useTaskSteps(task.id);

  const Icon = AGENT_ICONS[task.agent_type] ?? DEFAULT_AGENT_ICON;
  const gradient = AGENT_GRADIENTS[task.agent_type] ?? DEFAULT_AGENT_GRADIENT;
  const stepList = steps ?? [];
  const completedSteps = stepList.filter((s) => s.status === "completed").length;
  const failed = task.status === "failed";

  return (
    <motion.div
      key={task.id}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="space-y-5"
    >
      {/* Header */}
      <GlassCard panel className="p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3">
            <div
              className={cn(
                "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-lg shadow-black/20",
                gradient
              )}
            >
              <Icon className="h-5 w-5" />
            </div>
            <div className="space-y-1">
              <h2 className="text-lg font-semibold text-foreground">{task.title}</h2>
              <p className="line-clamp-2 max-w-xl text-sm text-muted-foreground">
                {task.prompt}
              </p>
              <div className="flex items-center gap-2 pt-1">
                <StatusBadge status={task.status} />
                {task.target_url && (
                  <span className="truncate text-xs text-muted-foreground">
                    {task.target_url}
                  </span>
                )}
              </div>
            </div>
          </div>
          <ExportButtons result={result} filenameBase={task.title} />
        </div>
      </GlassCard>

      {/* Summary stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <GlassCard className="p-4">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock className="h-3.5 w-3.5 text-blue-400" />
            Duration
          </div>
          <p className="mt-1 text-xl font-bold text-foreground">
            {formatDuration(result?.duration_seconds ?? 0)}
          </p>
        </GlassCard>
        <GlassCard className="p-4">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <ListChecks className="h-3.5 w-3.5 text-violet-400" />
            Steps
          </div>
          <p className="mt-1 text-xl font-bold text-foreground">
            {completedSteps}/{stepList.length || task.step_count || 0}
          </p>
        </GlassCard>
        <GlassCard className="p-4">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Database className="h-3.5 w-3.5 text-emerald-400" />
            Rows
          </div>
          <p className="mt-1 text-xl font-bold text-foreground">
            {result?.rows?.length ?? 0}
          </p>
        </GlassCard>
        <GlassCard className="p-4">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            {failed ? (
              <XCircle className="h-3.5 w-3.5 text-red-400" />
            ) : (
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
            )}
            Outcome
          </div>
          <p
            className={cn(
              "mt-1 text-xl font-bold",
              failed ? "text-red-300" : "text-emerald-300"
            )}
          >
            {failed ? "Failed" : "Success"}
          </p>
        </GlassCard>
      </div>

      {/* Failure reason */}
      {failed && task.error_message && (
        <GlassCard className="border-red-500/20 bg-red-500/[0.05] p-4">
          <div className="flex items-start gap-2">
            <FileWarning className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
            <div className="space-y-0.5">
              <p className="text-sm font-semibold text-red-300">Failure reason</p>
              <p className="text-sm text-foreground/90">{task.error_message}</p>
            </div>
          </div>
        </GlassCard>
      )}

      {/* Extracted data */}
      <GlassCard panel className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-3">
          <h3 className="text-sm font-semibold text-foreground">Extracted Data</h3>
          {result?.summary && (
            <span className="hidden max-w-md truncate text-xs text-muted-foreground sm:block">
              {result.summary}
            </span>
          )}
        </div>
        {resultLoading ? (
          <div className="space-y-2 p-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-9 w-full" />
            ))}
          </div>
        ) : result && result.columns.length > 0 && result.rows.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                {result.columns.map((col) => (
                  <TableHead key={col}>{col}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {result.rows.map((row, i) => (
                <TableRow key={i}>
                  {result.columns.map((col) => (
                    <TableCell key={col} className="whitespace-nowrap">
                      {row[col] === null || row[col] === undefined ? "—" : String(row[col])}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <div className="p-5">
            <EmptyState
              icon={Database}
              title="No extracted data"
              description="This task did not produce a structured result set."
            />
          </div>
        )}
      </GlassCard>

      {/* Execution log */}
      <GlassCard panel className="p-5">
        <h3 className="mb-3 text-sm font-semibold text-foreground">Execution Log</h3>
        {stepsLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-8 w-full" />
            ))}
          </div>
        ) : stepList.length === 0 ? (
          <p className="text-sm text-muted-foreground">No steps recorded.</p>
        ) : (
          <ol className="space-y-2">
            {stepList.map((step, i) => (
              <li key={step.id} className="flex items-start gap-3">
                <StepStatusIcon status={step.status} />
                <div className="min-w-0 flex-1 pt-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-foreground">
                      {step.step_number}. {step.title}
                    </p>
                    <span className="text-[11px] text-muted-foreground">
                      {formatRelativeTime(step.timestamp)}
                    </span>
                  </div>
                  {step.description && (
                    <p className="text-xs text-muted-foreground">{step.description}</p>
                  )}
                </div>
                {i < stepList.length - 1 && <span className="sr-only">then</span>}
              </li>
            ))}
          </ol>
        )}
        <Separator className="my-4" />
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">
            Completed {formatRelativeTime(task.completed_at ?? task.created_at)}
          </span>
          <ExportButtons result={result} filenameBase={task.title} />
        </div>
      </GlassCard>
    </motion.div>
  );
}

export default function ResultsPage() {
  // Completed tasks are the primary view; failed ones are useful too, so we
  // also surface them in the list for inspection.
  const { data: completed, isLoading } = useTasks({ status: "completed", limit: 50 });
  const { data: failed } = useTasks({ status: "failed", limit: 50 });

  const tasks = React.useMemo(() => {
    const merged = [...(completed ?? []), ...(failed ?? [])];
    return merged.sort(
      (a, b) =>
        +new Date(b.completed_at ?? b.created_at) -
        +new Date(a.completed_at ?? a.created_at)
    );
  }, [completed, failed]);

  const [selectedId, setSelectedId] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!selectedId && tasks.length > 0) {
      setSelectedId(tasks[0].id);
    }
  }, [tasks, selectedId]);

  const selected = tasks.find((t) => t.id === selectedId) ?? null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Results"
        description="Browse, inspect, and export the structured output of your completed automations."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
        {/* Task list */}
        <div>
          <GlassCard panel className="flex h-[calc(100vh-11rem)] flex-col overflow-hidden">
            <div className="shrink-0 border-b border-white/[0.06] px-4 py-3">
              <h3 className="text-sm font-semibold text-foreground">
                Completed Tasks
                <span className="ml-2 text-xs font-normal text-muted-foreground">
                  {tasks.length}
                </span>
              </h3>
            </div>
            <ScrollArea className="flex-1">
              <div className="space-y-2 p-3">
                {isLoading && tasks.length === 0 ? (
                  Array.from({ length: 6 }).map((_, i) => (
                    <Skeleton key={i} className="h-16 w-full rounded-xl" />
                  ))
                ) : tasks.length === 0 ? (
                  <EmptyState
                    icon={BarChart3}
                    title="No results yet"
                    description="Completed tasks will appear here for review and export."
                  />
                ) : (
                  tasks.map((task) => (
                    <TaskListItem
                      key={task.id}
                      task={task}
                      selected={selectedId === task.id}
                      onSelect={(t) => setSelectedId(t.id)}
                    />
                  ))
                )}
              </div>
            </ScrollArea>
          </GlassCard>
        </div>

        {/* Detail */}
        <div>
          {selected ? (
            <ResultsDetail task={selected} />
          ) : (
            <GlassCard panel className="flex h-[calc(100vh-11rem)] items-center justify-center p-8">
              <EmptyState
                icon={BarChart3}
                title="Select a task"
                description="Choose a completed task from the list to view its extracted data, summary, and logs."
              />
            </GlassCard>
          )}
        </div>
      </div>
    </div>
  );
}
