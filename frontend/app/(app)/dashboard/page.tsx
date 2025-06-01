"use client";

/**
 * app/(app)/dashboard/page.tsx — the AI Browser Commander dashboard.
 *
 * Layout (top -> bottom):
 *   1. PageHeader with a "New Task" action.
 *   2. Row of 4 StatCards (Total Tasks, Completed, Success Rate, Time Saved),
 *      each with an icon, big value, delta pill and a Sparkline.
 *   3. Two-column working area:
 *        left  -> Active Task card + Live Log feed
 *        right -> System Status panel + Quick Actions
 *   4. Recent Tasks table + Task Activity area chart (2 columns).
 *   5. Pro Tip banner.
 *
 * Data comes from useDashboardStats + useTasks; both fall back to rich mock
 * data so the dashboard always renders a populated, premium view.
 */

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  Clock,
  ListTodo,
  Plus,
  Target,
} from "lucide-react";

import { useDashboardStats } from "@/hooks/use-dashboard";
import { useTasks } from "@/hooks/use-tasks";
import { formatNumber } from "@/lib/utils";

import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";

import { StatCard } from "@/components/dashboard/stat-card";
import { ActiveTaskCard } from "@/components/dashboard/active-task-card";
import { LiveLog } from "@/components/dashboard/live-log";
import { SystemStatus } from "@/components/dashboard/system-status";
import { RecentTasks } from "@/components/dashboard/recent-tasks";
import { TaskActivityChart } from "@/components/dashboard/task-activity-chart";
import { QuickActions } from "@/components/dashboard/quick-actions";
import { ProTip } from "@/components/dashboard/pro-tip";

import type { ActivityPoint, Task } from "@/types";

/* ------------------------------------------------------------------ */
/* Animation helpers                                                   */
/* ------------------------------------------------------------------ */

const containerVariants = {
  hidden: { opacity: 1 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.07 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 14 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] as const },
  },
};

/* ------------------------------------------------------------------ */
/* Sparkline series derived from the 7-day activity points             */
/* ------------------------------------------------------------------ */

function activitySeries(
  points: ActivityPoint[] | undefined,
  key: keyof Pick<ActivityPoint, "completed" | "successful" | "failed">
): number[] {
  if (!points || points.length === 0) return [4, 6, 5, 8, 7, 9, 10];
  return points.map((p) => p[key]);
}

function successRateSeries(points: ActivityPoint[] | undefined): number[] {
  if (!points || points.length === 0) return [88, 90, 89, 92, 91, 93, 92];
  return points.map((p) =>
    p.completed > 0 ? Math.round((p.successful / p.completed) * 1000) / 10 : 0
  );
}

function timeSavedSeries(points: ActivityPoint[] | undefined): number[] {
  // ~0.45h saved per completed task — a believable "hours saved" curve.
  return activitySeries(points, "completed").map((c) => Math.round(c * 0.45 * 10) / 10);
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function DashboardPage() {
  const { data: stats } = useDashboardStats();
  const { data: tasks, isLoading: tasksLoading } = useTasks({ limit: 50 });

  const allTasks: Task[] = tasks ?? [];

  // The first running task drives the "Active Task" card.
  const activeTask = React.useMemo(
    () => allTasks.find((t) => t.status === "running") ?? null,
    [allTasks]
  );

  // Recent tasks: newest first (mock/seed are already newest-first, but be safe).
  const recentTasks = React.useMemo(
    () =>
      [...allTasks].sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      ),
    [allTasks]
  );

  const activity = stats?.activity;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Overview of your automation operations and system health."
        actions={
          <Button asChild variant="gradient">
            <Link href="/tasks/new">
              <Plus className="h-4 w-4" />
              New Task
            </Link>
          </Button>
        }
      />

      {/* ---- KPI row ---- */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <motion.div variants={itemVariants}>
          <StatCard
            label="Total Tasks"
            value={formatNumber(stats?.total_tasks ?? 0)}
            icon={ListTodo}
            delta={stats?.total_tasks_delta}
            gradient="from-violet-500 to-indigo-500"
            sparkData={activitySeries(activity, "completed")}
            sparkColor="#8b5cf6"
          />
        </motion.div>

        <motion.div variants={itemVariants}>
          <StatCard
            label="Completed"
            value={formatNumber(stats?.completed_tasks ?? 0)}
            icon={CheckCircle2}
            delta={stats?.completed_delta}
            gradient="from-emerald-500 to-teal-500"
            sparkData={activitySeries(activity, "successful")}
            sparkColor="#34d399"
          />
        </motion.div>

        <motion.div variants={itemVariants}>
          <StatCard
            label="Success Rate"
            value={`${(stats?.success_rate ?? 0).toFixed(1)}%`}
            icon={Target}
            delta={stats?.success_rate_delta}
            gradient="from-blue-500 to-cyan-500"
            sparkData={successRateSeries(activity)}
            sparkColor="#22d3ee"
          />
        </motion.div>

        <motion.div variants={itemVariants}>
          <StatCard
            label="Time Saved"
            value={`${formatNumber(stats?.time_saved_hours ?? 0)}h`}
            icon={Clock}
            delta={stats?.time_saved_delta}
            gradient="from-fuchsia-500 to-pink-500"
            sparkData={timeSavedSeries(activity)}
            sparkColor="#ec4899"
          />
        </motion.div>
      </motion.div>

      {/* ---- Working area: live ops (left) + status rail (right) ---- */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 gap-4 lg:grid-cols-3"
      >
        <motion.div variants={itemVariants} className="lg:col-span-2">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <ActiveTaskCard
              task={activeTask}
              successRate={stats?.success_rate ?? 92.4}
            />
            <LiveLog />
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className="space-y-4">
          <SystemStatus items={stats?.system_status ?? []} />
          <QuickActions />
        </motion.div>
      </motion.div>

      {/* ---- Recent tasks + activity chart ---- */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 gap-4 lg:grid-cols-2"
      >
        <motion.div variants={itemVariants}>
          <RecentTasks tasks={recentTasks} isLoading={tasksLoading} />
        </motion.div>
        <motion.div variants={itemVariants}>
          <TaskActivityChart data={activity ?? []} />
        </motion.div>
      </motion.div>

      {/* ---- Pro tip banner ---- */}
      <motion.div variants={itemVariants} initial="hidden" animate="show">
        <ProTip />
      </motion.div>
    </div>
  );
}
