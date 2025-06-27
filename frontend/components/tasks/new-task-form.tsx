"use client";

/**
 * components/tasks/new-task-form.tsx
 *
 * The full New Task builder. A two-column layout:
 *   LEFT  — task title, NL prompt (with char counter), target URL, agent /
 *           priority / max-steps selects, schedule tabs, optional webhook
 *           trigger, output-format chooser, and an advanced-options collapsible.
 *   RIGHT — Prompt Helper, Selected Agent Capabilities, Live Preview, Summary,
 *           and Pre-flight checks.
 *
 * "Run Now" creates the task (auto_run) via `useCreateTask` and routes to the
 * live execution page. "Save as Template" is a toast stub. "Reset" clears the
 * form back to defaults.
 */

import * as React from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Play,
  Save,
  RotateCcw,
  ChevronDown,
  Webhook as WebhookIcon,
  FileJson,
  FileSpreadsheet,
  Sheet,
  Loader2,
  CheckCircle2,
  Globe,
} from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import {
  AGENT_GRADIENTS,
  AGENT_ICONS,
  DEFAULT_AGENT_GRADIENT,
  DEFAULT_AGENT_ICON,
} from "@/lib/constants";
import { useAgents } from "@/hooks/use-agents";
import { useCreateTask } from "@/hooks/use-tasks";
import type { Priority } from "@/types";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { PromptHelper, type PromptExample } from "@/components/tasks/prompt-helper";
import { LivePreview } from "@/components/tasks/live-preview";
import { SummaryPanel } from "@/components/tasks/summary-panel";
import { Preflight, usePreflight } from "@/components/tasks/preflight";

/* ------------------------------------------------------------------ */
/* Small section card helper (kept local to avoid cross-slice coupling) */
/* ------------------------------------------------------------------ */

function Section({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("glass-card p-5", className)}>
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
        {description ? (
          <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {children}
    </div>
  );
}

const OUTPUT_FORMATS = [
  { value: "json", label: "JSON", icon: FileJson },
  { value: "csv", label: "CSV", icon: FileSpreadsheet },
  { value: "excel", label: "Excel", icon: FileSpreadsheet },
  { value: "sheets", label: "Google Sheets", icon: Sheet },
  { value: "webhook", label: "Webhook", icon: WebhookIcon },
];

const SCHEDULE_TABS = [
  { value: "now", label: "Run Now" },
  { value: "once", label: "One-time" },
  { value: "recurring", label: "Recurring" },
  { value: "cron", label: "Cron" },
];

const PROMPT_MAX = 2000;

export interface NewTaskFormProps {
  /** Bridge for the page header buttons to trigger the form actions. */
  registerActions?: (actions: {
    runNow: () => void;
    saveTemplate: () => void;
    submitting: boolean;
  }) => void;
}

export function NewTaskForm({ registerActions }: NewTaskFormProps) {
  const router = useRouter();
  const { data: agents = [] } = useAgents();
  const createTask = useCreateTask();

  // --- Form state -------------------------------------------------------
  const [title, setTitle] = React.useState("");
  const [prompt, setPrompt] = React.useState("");
  const [targetUrl, setTargetUrl] = React.useState("");
  const [agentType, setAgentType] = React.useState("browser");
  const [priority, setPriority] = React.useState<Priority>("medium");
  const [maxSteps, setMaxSteps] = React.useState(25);
  const [outputFormat, setOutputFormat] = React.useState("json");
  const [schedule, setSchedule] = React.useState("now");
  const [webhookTrigger, setWebhookTrigger] = React.useState(false);
  const [advancedOpen, setAdvancedOpen] = React.useState(false);
  const [headless, setHeadless] = React.useState(true);
  const [stealth, setStealth] = React.useState(true);

  const selectedAgent = agents.find((a) => a.slug === agentType);
  const AgentIcon = AGENT_ICONS[agentType] ?? DEFAULT_AGENT_ICON;
  const agentGradient = AGENT_GRADIENTS[agentType] ?? DEFAULT_AGENT_GRADIENT;

  const { checks, canRun } = usePreflight({
    title,
    prompt,
    targetUrl,
    agentType,
    maxSteps,
  });

  // --- Actions ----------------------------------------------------------
  const handlePick = React.useCallback((example: PromptExample) => {
    setPrompt(example.prompt);
    if (example.target_url) setTargetUrl(example.target_url);
    if (example.agent_type) setAgentType(example.agent_type);
    if (!title.trim()) setTitle(example.label);
    toast.success("Example prompt applied");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title]);

  const runNow = React.useCallback(async () => {
    if (!canRun) {
      toast.error("Resolve the failing pre-flight checks first.");
      return;
    }
    try {
      const task = await createTask.mutateAsync({
        title: title.trim() || prompt.trim().slice(0, 60) || "Untitled Task",
        prompt: prompt.trim(),
        target_url: targetUrl.trim() || null,
        agent_type: agentType,
        priority,
        max_steps: maxSteps,
        output_format: outputFormat,
        auto_run: schedule === "now",
      });
      toast.success("Task created — launching agent");
      router.push(`/tasks/${task.id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create task");
    }
  }, [
    canRun,
    createTask,
    title,
    prompt,
    targetUrl,
    agentType,
    priority,
    maxSteps,
    outputFormat,
    schedule,
    router,
  ]);

  const saveTemplate = React.useCallback(() => {
    toast.success("Saved as template (demo)", {
      description: "Template saving will be available once the catalog is enabled.",
    });
  }, []);

  const reset = React.useCallback(() => {
    setTitle("");
    setPrompt("");
    setTargetUrl("");
    setAgentType("browser");
    setPriority("medium");
    setMaxSteps(25);
    setOutputFormat("json");
    setSchedule("now");
    setWebhookTrigger(false);
    setAdvancedOpen(false);
    setHeadless(true);
    setStealth(true);
    toast("Form reset");
  }, []);

  // Expose actions to the page header buttons.
  React.useEffect(() => {
    registerActions?.({ runNow, saveTemplate, submitting: createTask.isPending });
  }, [registerActions, runNow, saveTemplate, createTask.isPending]);

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
      {/* ============================ LEFT ============================ */}
      <div className="space-y-5 xl:col-span-2">
        <Section title="Task details" description="What should the agent accomplish?">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="task-title">Task title</Label>
              <Input
                id="task-title"
                placeholder="Apply to React Developer jobs in Germany"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="task-prompt">Natural language prompt</Label>
                <span
                  className={cn(
                    "text-[11px]",
                    prompt.length > PROMPT_MAX
                      ? "text-red-400"
                      : "text-muted-foreground"
                  )}
                >
                  {prompt.length}/{PROMPT_MAX}
                </span>
              </div>
              <Textarea
                id="task-prompt"
                rows={5}
                maxLength={PROMPT_MAX}
                placeholder="Describe the goal in plain English. e.g. 'Search LinkedIn for React Developer jobs in Germany and collect the title, company, location, salary, and Easy Apply status for the top 20 listings.'"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="min-h-[120px]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="task-url">Target URL (optional)</Label>
              <div className="relative">
                <Globe className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="task-url"
                  type="url"
                  placeholder="https://www.linkedin.com/jobs"
                  value={targetUrl}
                  onChange={(e) => setTargetUrl(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label>Agent type</Label>
                <Select value={agentType} onValueChange={setAgentType}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select an agent" />
                  </SelectTrigger>
                  <SelectContent>
                    {(agents.length ? agents : []).map((agent) => (
                      <SelectItem key={agent.slug} value={agent.slug}>
                        {agent.name}
                      </SelectItem>
                    ))}
                    {!agents.length ? (
                      <SelectItem value="browser">Browser Agent</SelectItem>
                    ) : null}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>Priority</Label>
                <Select
                  value={priority}
                  onValueChange={(v) => setPriority(v as Priority)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="task-steps">Max steps</Label>
                <Input
                  id="task-steps"
                  type="number"
                  min={1}
                  max={100}
                  value={maxSteps}
                  onChange={(e) =>
                    setMaxSteps(Math.max(1, Math.min(100, Number(e.target.value) || 1)))
                  }
                />
              </div>
            </div>
          </div>
        </Section>

        <Section title="Schedule" description="When should this run?">
          <Tabs value={schedule} onValueChange={setSchedule}>
            <TabsList className="grid w-full grid-cols-4">
              {SCHEDULE_TABS.map((tab) => (
                <TabsTrigger key={tab.value} value={tab.value}>
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          {schedule === "once" ? (
            <div className="mt-4 space-y-1.5">
              <Label htmlFor="run-at">Run at</Label>
              <Input id="run-at" type="datetime-local" />
            </div>
          ) : null}
          {schedule === "recurring" ? (
            <div className="mt-4 space-y-1.5">
              <Label>Repeat every</Label>
              <Select defaultValue="day">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="hour">Hour</SelectItem>
                  <SelectItem value="day">Day</SelectItem>
                  <SelectItem value="week">Week</SelectItem>
                </SelectContent>
              </Select>
            </div>
          ) : null}
          {schedule === "cron" ? (
            <div className="mt-4 space-y-1.5">
              <Label htmlFor="cron-expr">Cron expression</Label>
              <Input id="cron-expr" placeholder="0 9 * * 1-5" className="font-mono" />
              <p className="text-[11px] text-muted-foreground">
                Runs at 09:00 on weekdays in the example.
              </p>
            </div>
          ) : null}

          <label className="mt-4 flex cursor-pointer items-center gap-2.5 rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2.5">
            <input
              type="checkbox"
              checked={webhookTrigger}
              onChange={(e) => setWebhookTrigger(e.target.checked)}
              className="h-4 w-4 rounded border-white/20 bg-transparent accent-violet-500"
            />
            <WebhookIcon className="h-4 w-4 text-violet-300" />
            <span className="text-xs text-foreground">
              Also expose this task as a webhook trigger
            </span>
          </label>
        </Section>

        <Section title="Output format" description="How should results be delivered?">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {OUTPUT_FORMATS.map((fmt) => {
              const Icon = fmt.icon;
              const active = outputFormat === fmt.value;
              return (
                <button
                  key={fmt.value}
                  type="button"
                  onClick={() => setOutputFormat(fmt.value)}
                  className={cn(
                    "flex flex-col items-center gap-1.5 rounded-xl border px-2 py-3 text-xs font-medium transition-all",
                    active
                      ? "border-violet-400/50 bg-violet-500/15 text-violet-200"
                      : "border-white/[0.06] text-muted-foreground hover:border-white/20 hover:text-foreground"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {fmt.label}
                </button>
              );
            })}
          </div>
        </Section>

        {/* Advanced options collapsible */}
        <div className="glass-card overflow-hidden">
          <button
            type="button"
            onClick={() => setAdvancedOpen((o) => !o)}
            className="flex w-full items-center justify-between px-5 py-4 text-left"
          >
            <span className="text-sm font-semibold text-foreground">Advanced options</span>
            <ChevronDown
              className={cn(
                "h-4 w-4 text-muted-foreground transition-transform",
                advancedOpen && "rotate-180"
              )}
            />
          </button>
          {advancedOpen ? (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              className="space-y-3 border-t border-white/[0.06] px-5 py-4"
            >
              <label className="flex cursor-pointer items-center justify-between">
                <span className="text-xs text-foreground">Headless browser</span>
                <input
                  type="checkbox"
                  checked={headless}
                  onChange={(e) => setHeadless(e.target.checked)}
                  className="h-4 w-4 accent-violet-500"
                />
              </label>
              <label className="flex cursor-pointer items-center justify-between">
                <span className="text-xs text-foreground">Stealth / anti-bot evasion</span>
                <input
                  type="checkbox"
                  checked={stealth}
                  onChange={(e) => setStealth(e.target.checked)}
                  className="h-4 w-4 accent-violet-500"
                />
              </label>
              <div className="space-y-1.5">
                <Label htmlFor="proxy">Proxy URL (optional)</Label>
                <Input id="proxy" placeholder="http://user:pass@proxy:8080" className="font-mono text-xs" />
              </div>
            </motion.div>
          ) : null}
        </div>

        {/* Inline action bar (mirrors the page header buttons) */}
        <div className="flex flex-wrap items-center justify-end gap-2">
          <Button variant="ghost" onClick={reset} type="button">
            <RotateCcw className="h-4 w-4" />
            Reset
          </Button>
          <Button variant="outline" onClick={saveTemplate} type="button">
            <Save className="h-4 w-4" />
            Save as Template
          </Button>
          <Button
            variant="gradient"
            onClick={runNow}
            disabled={createTask.isPending || !canRun}
            type="button"
          >
            {createTask.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Play className="h-4 w-4" />
            )}
            {schedule === "now" ? "Run Now" : "Create Task"}
          </Button>
        </div>
      </div>

      {/* ============================ RIGHT =========================== */}
      <div className="space-y-5">
        <Section title="Prompt Helper" description="Tap an example to fill the prompt">
          <PromptHelper onPick={handlePick} />
        </Section>

        <Section title="Selected agent">
          <div className="flex items-start gap-3">
            <span
              className={cn(
                "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-lg",
                agentGradient
              )}
            >
              <AgentIcon className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground">
                {selectedAgent?.name ?? "Browser Agent"}
              </p>
              <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                {selectedAgent?.description ??
                  "General-purpose autonomous browser agent."}
              </p>
            </div>
          </div>

          <div className="mt-4">
            <p className="mb-2 text-xs font-medium text-muted-foreground">Capabilities</p>
            <div className="grid grid-cols-1 gap-1.5">
              {(selectedAgent?.capabilities ?? [
                "Navigate any website",
                "Click & type interactions",
                "Structured data extraction",
              ]).map((cap) => (
                <span
                  key={cap}
                  className="flex items-center gap-2 rounded-lg bg-white/[0.03] px-2.5 py-1.5 text-xs text-foreground/90"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  {cap}
                </span>
              ))}
            </div>
          </div>
        </Section>

        <Section title="Live Preview" description="Steps the agent will run">
          <LivePreview targetUrl={targetUrl} />
        </Section>

        <Section title="Summary">
          <SummaryPanel
            agent={selectedAgent}
            priority={priority}
            maxSteps={maxSteps}
            outputFormat={outputFormat}
          />
        </Section>

        <Section title="Pre-flight checks">
          <Preflight checks={checks} />
        </Section>
      </div>
    </div>
  );
}

export default NewTaskForm;
