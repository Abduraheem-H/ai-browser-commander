"use client";

/**
 * /tasks/[id] — the Live Task Execution command center (the centerpiece page).
 *
 * Three-column layout:
 *   LEFT   — task info (title, agent, started, Task ID + copy), the big progress
 *            bar with %, elapsed + ETA, Pause / Stop / Retry controls, and the
 *            Execution Steps vertical timeline.
 *   CENTER — the "Live Browser View" (faux browser window with an animated mock
 *            site + agent cursor) and the Extracted Results table with working
 *            CSV / Excel / JSON export.
 *   RIGHT  — AI Agent Chat and the Live Reasoning Feed (tabbed on smaller
 *            screens, stacked on large ones).
 *
 * All live state comes from `useTaskSocket(id)` which streams from the backend
 * websocket and transparently falls back to a client-side simulation when no
 * server is present. Initial state (steps / result / task) is hydrated from the
 * REST queries so a completed task renders fully even without a stream.
 */

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Bot,
  Check,
  Copy,
  Pause,
  Play,
  RotateCcw,
  Square,
  Clock,
  Hourglass,
  BrainCircuit,
  MessagesSquare,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";

import { cn, formatDuration, formatRelativeTime } from "@/lib/utils";
import {
  AGENT_GRADIENTS,
  AGENT_ICONS,
  DEFAULT_AGENT_GRADIENT,
  DEFAULT_AGENT_ICON,
  STATUS_STYLES,
} from "@/lib/constants";
import {
  useTask,
  useTaskSteps,
  useTaskResults,
  useStopTask,
  useRunTask,
} from "@/hooks/use-tasks";
import { useTaskSocket } from "@/hooks/use-task-socket";
import type { TaskResult, TaskStatus } from "@/types";

import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";

import { ExecutionSteps } from "@/components/tasks/execution-steps";
import { BrowserWindow } from "@/components/tasks/browser-window";
import { ResultsTable } from "@/components/tasks/results-table";
import { AgentChat, type ChatMessage } from "@/components/tasks/agent-chat";
import { ReasoningFeed } from "@/components/tasks/reasoning-feed";

/* ------------------------------------------------------------------ */
/* Local panel helper                                                  */
/* ------------------------------------------------------------------ */

function Panel({
  title,
  icon: Icon,
  action,
  children,
  className,
  bodyClassName,
}: {
  title: string;
  icon?: React.ComponentType<{ className?: string }>;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <div className={cn("glass-card flex flex-col p-5", className)}>
      <div className="mb-4 flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
          {Icon ? <Icon className="h-4 w-4 text-violet-300" /> : null}
          {title}
        </h3>
        {action}
      </div>
      <div className={cn("min-h-0 flex-1", bodyClassName)}>{children}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function LiveTaskPage() {
  const params = useParams();
  const router = useRouter();
  const id = Array.isArray(params?.id) ? params.id[0] : (params?.id as string | undefined);

  const { data: task, isLoading: taskLoading } = useTask(id);
  const { data: initialSteps = [] } = useTaskSteps(id);
  const { data: initialResult } = useTaskResults(id);

  const stopTask = useStopTask();
  const runTask = useRunTask();

  const [paused, setPaused] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  // The live execution engine — streams from the backend or simulates.
  const live = useTaskSocket(id, { task: task ?? null, enabled: !!id });

  // Merge live + REST-loaded data so completed tasks render immediately.
  const steps = live.steps.length > 0 ? live.steps : initialSteps;
  const result: TaskResult | null = live.result ?? initialResult ?? null;
  const status: TaskStatus = live.status ?? task?.status ?? "pending";
  const progress = live.progress || task?.progress || 0;
  const isActive = status === "running" || status === "pending";

  const agentType = task?.agent_type ?? "browser";
  const AgentIcon = AGENT_ICONS[agentType] ?? DEFAULT_AGENT_ICON;
  const agentGradient = AGENT_GRADIENTS[agentType] ?? DEFAULT_AGENT_GRADIENT;
  const statusStyle = STATUS_STYLES[status];

  // Build the agent chat timeline from the reasoning stream.
  const agentMessages = React.useMemo<ChatMessage[]>(
    () =>
      live.reasoning.map((entry, i) => ({
        id: `r-${i}-${entry.timestamp}`,
        role: "agent" as const,
        content: entry.message,
        timestamp: entry.timestamp,
      })),
    [live.reasoning]
  );

  const copyId = () => {
    if (!id) return;
    navigator.clipboard?.writeText(id).then(() => {
      setCopied(true);
      toast.success("Task ID copied");
      setTimeout(() => setCopied(false), 1500);
    });
  };

  const handleStop = async () => {
    if (!id) return;
    try {
      await stopTask.mutateAsync(id);
      toast("Task stopped");
    } catch {
      toast.error("Could not stop the task");
    }
  };

  const handleRetry = async () => {
    if (!id) return;
    try {
      await runTask.mutateAsync(id);
      toast.success("Re-running task");
      // Force the socket/simulator to restart by remounting via a soft refresh.
      router.refresh();
    } catch {
      toast.error("Could not restart the task");
    }
  };

  if (taskLoading && !task) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          <Skeleton className="h-96 rounded-2xl xl:col-span-3" />
          <Skeleton className="h-96 rounded-2xl xl:col-span-6" />
          <Skeleton className="h-96 rounded-2xl xl:col-span-3" />
        </div>
      </div>
    );
  }

  if (!task) {
    return (
      <div className="glass-card flex flex-col items-center justify-center gap-3 py-20 text-center">
        <Bot className="h-10 w-10 text-violet-300/70" />
        <p className="text-sm font-medium text-foreground">Task not found</p>
        <p className="text-xs text-muted-foreground">
          This task may have been removed or never existed.
        </p>
        <Button variant="outline" asChild className="mt-2">
          <Link href="/tasks">
            <ArrowLeft className="h-4 w-4" />
            Back to tasks
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Top bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/tasks">
            <ArrowLeft className="h-4 w-4" />
            Live Tasks
          </Link>
        </Button>
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium",
              statusStyle.className
            )}
          >
            <span className={cn("h-1.5 w-1.5 rounded-full", statusStyle.dot)} />
            {statusStyle.label}
          </span>
          {live.connected ? (
            <span className="hidden items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300 sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Live socket
            </span>
          ) : isActive ? (
            <span className="hidden items-center gap-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-300 sm:inline-flex">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-blue-400" />
              Simulating
            </span>
          ) : null}
        </div>
      </div>

      {/* 3-column command center */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* ===================== LEFT: task info + steps ===================== */}
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-5 xl:col-span-3"
        >
          <div className="glass-card p-5">
            <div className="flex items-start gap-3">
              <span
                className={cn(
                  "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-lg",
                  agentGradient
                )}
              >
                <AgentIcon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <h1 className="text-base font-bold leading-snug text-foreground">
                  {task.title}
                </h1>
                <p className="mt-0.5 text-xs capitalize text-muted-foreground">
                  {agentType.replace(/_/g, " ")} agent
                </p>
              </div>
            </div>

            <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-muted-foreground">
              {task.prompt}
            </p>

            <div className="mt-4 space-y-2 border-t border-white/[0.05] pt-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Started</span>
                <span className="text-foreground/90">
                  {formatRelativeTime(task.started_at ?? task.created_at)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Task ID</span>
                <button
                  onClick={copyId}
                  className="inline-flex items-center gap-1.5 rounded-md bg-white/[0.04] px-2 py-1 font-mono text-[11px] text-foreground/80 transition-colors hover:bg-white/[0.08]"
                >
                  {id?.slice(0, 8)}…
                  {copied ? (
                    <Check className="h-3 w-3 text-emerald-400" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Progress + controls */}
          <div className="glass-card p-5">
            <div className="mb-2 flex items-end justify-between">
              <span className="text-xs text-muted-foreground">Progress</span>
              <span className="text-2xl font-bold gradient-text">{progress}%</span>
            </div>
            <Progress value={progress} className="h-2.5" />

            <div className="mt-4 grid grid-cols-2 gap-2">
              <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2">
                <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  Elapsed
                </span>
                <p className="mt-0.5 text-sm font-semibold text-foreground">
                  {formatDuration(live.elapsed)}
                </p>
              </div>
              <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2">
                <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <Hourglass className="h-3 w-3" />
                  Est. left
                </span>
                <p className="mt-0.5 text-sm font-semibold text-foreground">
                  {isActive ? formatDuration(live.eta) : "—"}
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2">
              {isActive ? (
                <>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => {
                      setPaused((p) => !p);
                      toast(paused ? "Resumed" : "Paused");
                    }}
                  >
                    {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                    {paused ? "Resume" : "Pause"}
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    className="flex-1"
                    onClick={handleStop}
                    disabled={stopTask.isPending}
                  >
                    {stopTask.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Square className="h-4 w-4" />
                    )}
                    Stop
                  </Button>
                </>
              ) : (
                <Button
                  variant="gradient"
                  size="sm"
                  className="flex-1"
                  onClick={handleRetry}
                  disabled={runTask.isPending}
                >
                  {runTask.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <RotateCcw className="h-4 w-4" />
                  )}
                  Retry
                </Button>
              )}
            </div>
          </div>

          {/* Execution steps timeline */}
          <Panel title="Execution Steps">
            <ExecutionSteps steps={steps} />
          </Panel>
        </motion.div>

        {/* ===================== CENTER: browser + results ===================== */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-5 xl:col-span-6"
        >
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-foreground">
              <Play className="h-4 w-4 text-violet-300" />
              Live Browser View
            </div>
            <BrowserWindow
              url={task.target_url}
              agentType={agentType}
              prompt={task.prompt}
              currentStep={live.currentStep}
              status={status}
              progress={progress}
            />
          </div>

          <Panel title="Extracted Results">
            <ResultsTable
              result={result}
              filenameBase={task.title}
              emptyLabel={
                isActive
                  ? "The agent is still gathering data — results will appear here."
                  : status === "failed"
                    ? "No results — the run failed before extraction completed."
                    : "No results were extracted for this task."
              }
            />
          </Panel>
        </motion.div>

        {/* ===================== RIGHT: chat + reasoning ===================== */}
        <motion.div
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          className="xl:col-span-3"
        >
          <div className="glass-card flex h-full flex-col p-5">
            <Tabs defaultValue="reasoning" className="flex h-full flex-col">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="reasoning">
                  <BrainCircuit className="h-3.5 w-3.5" />
                  Reasoning
                </TabsTrigger>
                <TabsTrigger value="chat">
                  <MessagesSquare className="h-3.5 w-3.5" />
                  Chat
                </TabsTrigger>
              </TabsList>

              <TabsContent
                value="reasoning"
                className="mt-4 flex min-h-0 flex-1 flex-col data-[state=inactive]:hidden"
              >
                <ReasoningFeed
                  entries={live.reasoning}
                  active={isActive}
                  className="min-h-[420px]"
                />
              </TabsContent>

              <TabsContent
                value="chat"
                className="mt-4 flex min-h-0 flex-1 flex-col data-[state=inactive]:hidden"
              >
                <AgentChat
                  goal={task.prompt}
                  agentMessages={agentMessages}
                  thinking={isActive}
                  className="min-h-[420px]"
                />
              </TabsContent>
            </Tabs>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
