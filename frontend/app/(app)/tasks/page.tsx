"use client";

/**
 * /tasks — the "Live Tasks" page.
 *
 * A filterable grid of all tasks. Status tabs (All / Running / Completed /
 * Failed) filter the list client-side; running tasks show a live-ish progress
 * bar (the list auto-refreshes the running filter). Each card links to the live
 * execution page.
 */

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Plus, ListChecks, RefreshCw } from "lucide-react";

import { cn } from "@/lib/utils";
import { useTasks } from "@/hooks/use-tasks";
import type { Task, TaskStatus } from "@/types";

import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { TaskCard } from "@/components/tasks/task-card";

type Filter = "all" | TaskStatus;

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "running", label: "Running" },
  { value: "completed", label: "Completed" },
  { value: "failed", label: "Failed" },
];

export default function TasksPage() {
  const [filter, setFilter] = React.useState<Filter>("all");
  const { data: tasks = [], isLoading, isFetching, refetch } = useTasks(
    filter === "all" ? undefined : { status: filter }
  );

  // The query already filters server-side; also filter locally for the mock
  // fallback path (which returns the full list).
  const filtered: Task[] =
    filter === "all" ? tasks : tasks.filter((t) => t.status === filter);

  const counts = React.useMemo(() => {
    const c: Record<string, number> = { all: tasks.length };
    for (const t of tasks) c[t.status] = (c[t.status] ?? 0) + 1;
    return c;
  }, [tasks]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl gradient-primary text-white shadow-lg shadow-violet-500/25">
            <ListChecks className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">Live Tasks</h1>
            <p className="text-sm text-muted-foreground">
              Monitor every automation run in one place.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={() => refetch()}
            title="Refresh"
            type="button"
          >
            <RefreshCw className={cn("h-4 w-4", isFetching && "animate-spin")} />
          </Button>
          <Button variant="gradient" asChild>
            <Link href="/tasks/new">
              <Plus className="h-4 w-4" />
              New Task
            </Link>
          </Button>
        </div>
      </motion.div>

      {/* Filter tabs */}
      <Tabs value={filter} onValueChange={(v) => setFilter(v as Filter)}>
        <TabsList>
          {FILTERS.map((f) => (
            <TabsTrigger key={f.value} value={f.value} className="gap-1.5">
              {f.label}
              <span className="rounded-full bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold">
                {counts[f.value] ?? 0}
              </span>
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {/* Grid */}
      {isLoading && filtered.length === 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-44 rounded-2xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-card flex flex-col items-center justify-center gap-3 py-16 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-violet-500/10 text-violet-300">
            <ListChecks className="h-6 w-6" />
          </span>
          <div>
            <p className="text-sm font-medium text-foreground">No tasks here yet</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {filter === "all"
                ? "Create your first automation task to get started."
                : `No ${filter} tasks right now.`}
            </p>
          </div>
          <Button variant="gradient" asChild className="mt-1">
            <Link href="/tasks/new">
              <Plus className="h-4 w-4" />
              New Task
            </Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((task, i) => (
            <TaskCard key={task.id} task={task} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
