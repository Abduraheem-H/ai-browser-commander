"use client";

/**
 * /bots — Bots & Webhooks.
 *
 * Left: a create-webhook form (name + target type) plus the list of existing
 * webhooks. Each webhook row shows its public trigger_url with a copy button,
 * target type, trigger count, an active toggle, and a delete action. A "Try it"
 * curl/POST example documents /api/webhooks/run-task.
 *
 * Right: styled Telegram / Discord / Slack integration cards (Connect stubs).
 *
 * Composes useWebhooks / useCreateWebhook / useDeleteWebhook.
 */

import * as React from "react";
import { motion } from "framer-motion";
import {
  Check,
  Copy,
  Hash,
  MessageCircle,
  Plus,
  Send,
  Slack,
  Trash2,
  Webhook as WebhookIcon,
  Zap,
} from "lucide-react";
import { toast } from "sonner";

import {
  useWebhooks,
  useCreateWebhook,
  useDeleteWebhook,
} from "@/hooks/use-webhooks";
import { PageHeader } from "@/components/shared/page-header";
import { GlassCard } from "@/components/shared/glass-card";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { formatRelativeTime } from "@/lib/utils";
import { API_BASE } from "@/lib/api";
import type { Webhook } from "@/types";

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const TARGET_TYPES = [
  { value: "generic", label: "Generic Webhook" },
  { value: "telegram", label: "Telegram" },
  { value: "discord", label: "Discord" },
  { value: "slack", label: "Slack" },
];

function targetBadge(type: string): { label: string; variant: "default" | "secondary" | "success" | "warning" } {
  switch (type) {
    case "telegram":
      return { label: "Telegram", variant: "default" };
    case "discord":
      return { label: "Discord", variant: "default" };
    case "slack":
      return { label: "Slack", variant: "default" };
    default:
      return { label: "Generic", variant: "secondary" };
  }
}

async function copyText(text: string, label = "Copied to clipboard") {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(label);
  } catch {
    toast.error("Copy failed — copy it manually.");
  }
}

/* ------------------------------------------------------------------ */
/* Copyable field                                                      */
/* ------------------------------------------------------------------ */

function CopyField({ value, label }: { value: string; label?: string }) {
  const [copied, setCopied] = React.useState(false);
  const onCopy = async () => {
    await copyText(value, label);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <div className="flex items-center gap-2 rounded-lg border border-white/[0.06] bg-black/30 px-3 py-2">
      <code className="min-w-0 flex-1 truncate font-mono text-xs text-foreground/90">
        {value}
      </code>
      <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0" onClick={onCopy}>
        {copied ? (
          <Check className="h-3.5 w-3.5 text-emerald-400" />
        ) : (
          <Copy className="h-3.5 w-3.5" />
        )}
      </Button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Webhook row                                                         */
/* ------------------------------------------------------------------ */

function WebhookRow({
  webhook,
  onDelete,
  deleting,
}: {
  webhook: Webhook;
  onDelete: (id: string) => void;
  deleting: boolean;
}) {
  const badge = targetBadge(webhook.target_type);
  const curl = `curl -X POST "${webhook.trigger_url}" \\\n  -H "Content-Type: application/json" \\\n  -d '{"prompt": "Find new React jobs in Berlin", "target_url": "https://www.linkedin.com/jobs"}'`;

  return (
    <GlassCard className="space-y-3 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg gradient-primary text-white">
            <WebhookIcon className="h-4 w-4" />
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-semibold text-foreground">{webhook.name}</p>
              <Badge variant={badge.variant}>{badge.label}</Badge>
              {webhook.active ? (
                <Badge variant="success">Active</Badge>
              ) : (
                <Badge variant="warning">Paused</Badge>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              {webhook.trigger_count} triggers ·{" "}
              {webhook.last_triggered
                ? `last ${formatRelativeTime(webhook.last_triggered)}`
                : "never triggered"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Active toggle is a visual control here; wiring a PATCH endpoint can
              flip `active` on the backend later. */}
          <Switch
            checked={webhook.active}
            onCheckedChange={() =>
              toast.message(
                webhook.active ? "Webhook paused (demo)" : "Webhook resumed (demo)"
              )
            }
            aria-label="Toggle webhook active"
          />
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-red-300"
            disabled={deleting}
            onClick={() => onDelete(webhook.id)}
            aria-label="Delete webhook"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="space-y-1.5">
        <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          Trigger URL
        </p>
        <CopyField value={webhook.trigger_url} label="Trigger URL copied" />
      </div>

      <details className="group rounded-lg border border-white/[0.05] bg-white/[0.02] open:bg-white/[0.03]">
        <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2 text-xs font-medium text-muted-foreground hover:text-foreground">
          <Zap className="h-3.5 w-3.5 text-violet-400" />
          Try it — POST example
        </summary>
        <div className="space-y-2 px-3 pb-3">
          <pre className="scrollbar-thin overflow-x-auto rounded-lg bg-black/40 p-3 font-mono text-[11px] leading-relaxed text-foreground/90">
            {curl}
          </pre>
          <Button
            variant="outline"
            size="sm"
            onClick={() => copyText(curl, "curl command copied")}
          >
            <Copy />
            Copy curl
          </Button>
        </div>
      </details>
    </GlassCard>
  );
}

/* ------------------------------------------------------------------ */
/* Integration card                                                    */
/* ------------------------------------------------------------------ */

function IntegrationCard({
  icon: Icon,
  name,
  description,
  gradient,
  docs,
}: {
  icon: typeof Send;
  name: string;
  description: string;
  gradient: string;
  docs: string;
}) {
  return (
    <GlassCard hover className="relative flex flex-col gap-3 overflow-hidden p-5">
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute -right-10 -top-10 h-24 w-24 rounded-full bg-gradient-to-br opacity-20 blur-2xl",
          gradient
        )}
      />
      <div className="relative flex items-center gap-3">
        <div
          className={cn(
            "flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-lg shadow-black/20",
            gradient
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
        <h3 className="text-sm font-semibold text-foreground">{name}</h3>
      </div>
      <p className="relative text-sm text-muted-foreground">{description}</p>
      <p className="relative text-[11px] text-muted-foreground/80">{docs}</p>
      <Button
        variant="outline"
        size="sm"
        className="relative mt-auto w-full"
        onClick={() => toast.message(`${name} integration coming soon`)}
      >
        Connect
      </Button>
    </GlassCard>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function BotsPage() {
  const { data: webhooks, isLoading } = useWebhooks();
  const createWebhook = useCreateWebhook();
  const deleteWebhook = useDeleteWebhook();

  const [name, setName] = React.useState("");
  const [targetType, setTargetType] = React.useState("generic");

  const list = webhooks ?? [];

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Give your webhook a name first.");
      return;
    }
    try {
      await createWebhook.mutateAsync({ name: name.trim(), target_type: targetType });
      toast.success("Webhook created");
      setName("");
      setTargetType("generic");
    } catch (err) {
      toast.error("Could not create webhook", {
        description: err instanceof Error ? err.message : "Please try again.",
      });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteWebhook.mutateAsync(id);
      toast.success("Webhook deleted");
    } catch (err) {
      toast.error("Could not delete webhook", {
        description: err instanceof Error ? err.message : "Please try again.",
      });
    }
  };

  const endpointExample = `${API_BASE}/api/webhooks/run-task?token=<your-token>`;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Bots & Webhooks"
        description="Trigger automations from anywhere — generate a webhook URL or connect your chat tools."
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        {/* Left column: create + list */}
        <div className="space-y-6">
          {/* Create form */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            <GlassCard panel className="p-5">
              <div className="mb-4 flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-primary text-white">
                  <Plus className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-semibold text-foreground">Create Webhook</h3>
              </div>
              <form
                onSubmit={handleCreate}
                className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_220px_auto] sm:items-end"
              >
                <div className="space-y-1.5">
                  <Label htmlFor="wh-name">Name</Label>
                  <Input
                    id="wh-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Job Alert Trigger"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="wh-type">Target Type</Label>
                  <Select value={targetType} onValueChange={setTargetType}>
                    <SelectTrigger id="wh-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TARGET_TYPES.map((t) => (
                        <SelectItem key={t.value} value={t.value}>
                          {t.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button
                  type="submit"
                  variant="gradient"
                  disabled={createWebhook.isPending}
                >
                  <Plus />
                  {createWebhook.isPending ? "Creating…" : "Create"}
                </Button>
              </form>

              <Separator className="my-4" />

              <div className="space-y-1.5">
                <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Endpoint
                </p>
                <CopyField value={endpointExample} label="Endpoint copied" />
                <p className="text-[11px] text-muted-foreground">
                  POST a JSON body{" "}
                  <code className="rounded bg-black/30 px-1 font-mono">
                    {`{ "prompt": "…", "target_url": "…" }`}
                  </code>{" "}
                  to run a task. The token attributes the run to this webhook.
                </p>
              </div>
            </GlassCard>
          </motion.div>

          {/* Webhook list */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">Your Webhooks</h3>
            {isLoading && list.length === 0 ? (
              <div className="space-y-3">
                {Array.from({ length: 2 }).map((_, i) => (
                  <Skeleton key={i} className="h-40 w-full rounded-2xl" />
                ))}
              </div>
            ) : list.length === 0 ? (
              <EmptyState
                icon={WebhookIcon}
                title="No webhooks yet"
                description="Create your first webhook above to trigger automations from external tools."
              />
            ) : (
              <div className="space-y-3">
                {list.map((webhook) => (
                  <WebhookRow
                    key={webhook.id}
                    webhook={webhook}
                    onDelete={handleDelete}
                    deleting={deleteWebhook.isPending}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right column: integrations */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-foreground">Chat Integrations</h3>
          <IntegrationCard
            icon={Send}
            name="Telegram"
            description="Trigger tasks from a Telegram bot and get results delivered to a chat."
            gradient="from-sky-500 to-blue-500"
            docs="Add @AiBrowserCommanderBot, then /connect with your webhook token."
          />
          <IntegrationCard
            icon={MessageCircle}
            name="Discord"
            description="Run automations with a slash command and post results to a channel."
            gradient="from-indigo-500 to-violet-500"
            docs="Install the app, then use /run prompt:… in any allowed channel."
          />
          <IntegrationCard
            icon={Slack}
            name="Slack"
            description="Kick off tasks from Slack and stream live progress into a thread."
            gradient="from-fuchsia-500 to-pink-500"
            docs="Add to workspace, then /commander run to launch a task."
          />

          <GlassCard className="space-y-2 p-4">
            <div className="flex items-center gap-2">
              <Hash className="h-4 w-4 text-violet-400" />
              <p className="text-sm font-semibold text-foreground">How it works</p>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Every webhook gets a unique token. External tools POST to the
              run-task endpoint with that token; the task is attributed to the
              webhook&apos;s owner and streams live over the same websocket the
              live task page uses.
            </p>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
