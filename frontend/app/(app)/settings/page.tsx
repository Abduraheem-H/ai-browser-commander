"use client";

/**
 * /settings — account & platform settings.
 *
 * Sections (tabbed):
 *   Profile   — name / email / avatar from the auth store
 *   API Keys  — list (masked) + create dialog that reveals the plaintext key
 *               once + delete
 *   Provider  — Browser Provider radio cards (Demo / Playwright / Browser Use /
 *               OpenClaw) -> useUpdateSettings
 *   Appearance— theme (dark default)
 *   Notifications — email toggle
 *   Danger Zone — delete account (confirm dialog, stubbed)
 *
 * Composes useSettings / useUpdateSettings / useApiKeys / useCreateApiKey /
 * useDeleteApiKey and the auth store.
 */

import * as React from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  Bell,
  Check,
  Copy,
  Cpu,
  Eye,
  KeyRound,
  Monitor,
  Palette,
  Plus,
  Trash2,
  User as UserIcon,
} from "lucide-react";
import { toast } from "sonner";

import { useSettings, useUpdateSettings } from "@/hooks/use-settings";
import {
  useApiKeys,
  useCreateApiKey,
  useDeleteApiKey,
} from "@/hooks/use-api-keys";
import { useAuthStore } from "@/stores/auth-store";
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { formatRelativeTime } from "@/lib/utils";
import { PROVIDERS } from "@/lib/constants";
import type { ApiKey, ApiKeyCreated } from "@/types";

/* ------------------------------------------------------------------ */
/* Provider metadata (cards)                                           */
/* ------------------------------------------------------------------ */

const PROVIDER_META: Record<string, { description: string; gradient: string }> = {
  demo: {
    description: "Realistic simulated runs — zero setup, perfect for trying things out.",
    gradient: "from-violet-500 to-blue-500",
  },
  playwright: {
    description: "Drive a real headless Chromium via Playwright for true automation.",
    gradient: "from-emerald-500 to-teal-500",
  },
  browser_use: {
    description: "Hand goals to a Browser-Use agent that decides actions autonomously.",
    gradient: "from-amber-500 to-orange-500",
  },
  openclaw: {
    description: "Stream agent steps from an OpenClaw web agent backend.",
    gradient: "from-fuchsia-500 to-pink-500",
  },
};

function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

/* ------------------------------------------------------------------ */
/* API key row                                                         */
/* ------------------------------------------------------------------ */

function ApiKeyRow({
  apiKey,
  onDelete,
  deleting,
}: {
  apiKey: ApiKey;
  onDelete: (id: string) => void;
  deleting: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
          <KeyRound className="h-4 w-4" />
        </div>
        <div className="min-w-0 space-y-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate text-sm font-medium text-foreground">{apiKey.name}</p>
            {apiKey.scopes.map((scope) => (
              <Badge key={scope} variant="secondary" className="text-[10px]">
                {scope}
              </Badge>
            ))}
          </div>
          <p className="font-mono text-xs text-muted-foreground">
            {apiKey.masked} ·{" "}
            {apiKey.last_used
              ? `used ${formatRelativeTime(apiKey.last_used)}`
              : "never used"}
          </p>
        </div>
      </div>
      <Button
        variant="ghost"
        size="icon"
        className="h-8 w-8 shrink-0 text-muted-foreground hover:text-red-300"
        disabled={deleting}
        onClick={() => onDelete(apiKey.id)}
        aria-label="Delete API key"
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function SettingsPage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  const { data: settings } = useSettings();
  const updateSettings = useUpdateSettings();

  const { data: apiKeys, isLoading: keysLoading } = useApiKeys();
  const createApiKey = useCreateApiKey();
  const deleteApiKey = useDeleteApiKey();

  const provider = settings?.browser_provider ?? user?.browser_provider ?? "demo";
  const notifyEmail = settings?.notify_email ?? user?.notify_email ?? true;

  // Local, editable profile fields (persisting is a backend concern; we keep
  // the inputs controlled and toast on save).
  const [fullName, setFullName] = React.useState(user?.full_name ?? "");
  React.useEffect(() => {
    if (user?.full_name) setFullName(user.full_name);
  }, [user?.full_name]);

  /* ---- API key create dialog state ---- */
  const [createOpen, setCreateOpen] = React.useState(false);
  const [newKeyName, setNewKeyName] = React.useState("");
  const [createdKey, setCreatedKey] = React.useState<ApiKeyCreated | null>(null);
  const [keyCopied, setKeyCopied] = React.useState(false);

  /* ---- Delete-account dialog state ---- */
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [deleteConfirm, setDeleteConfirm] = React.useState("");

  const keys = apiKeys ?? [];

  const handleProviderChange = async (value: string) => {
    try {
      await updateSettings.mutateAsync({ browser_provider: value });
      toast.success(`Provider set to ${PROVIDERS.find((p) => p.value === value)?.label ?? value}`);
    } catch (err) {
      toast.error("Could not update provider", {
        description: err instanceof Error ? err.message : "Please try again.",
      });
    }
  };

  const handleNotifyChange = async (value: boolean) => {
    try {
      await updateSettings.mutateAsync({ notify_email: value });
      toast.success(value ? "Email notifications on" : "Email notifications off");
    } catch (err) {
      toast.error("Could not update notifications", {
        description: err instanceof Error ? err.message : "Please try again.",
      });
    }
  };

  const handleCreateKey = async () => {
    if (!newKeyName.trim()) {
      toast.error("Name your API key first.");
      return;
    }
    try {
      const created = await createApiKey.mutateAsync({
        name: newKeyName.trim(),
        scopes: ["tasks:read", "tasks:write"],
      });
      setCreatedKey(created);
      setNewKeyName("");
    } catch (err) {
      toast.error("Could not create API key", {
        description: err instanceof Error ? err.message : "Please try again.",
      });
    }
  };

  const handleDeleteKey = async (id: string) => {
    try {
      await deleteApiKey.mutateAsync(id);
      toast.success("API key revoked");
    } catch (err) {
      toast.error("Could not revoke key", {
        description: err instanceof Error ? err.message : "Please try again.",
      });
    }
  };

  const copyCreatedKey = async () => {
    if (!createdKey) return;
    try {
      await navigator.clipboard.writeText(createdKey.key);
      setKeyCopied(true);
      toast.success("API key copied");
      setTimeout(() => setKeyCopied(false), 1500);
    } catch {
      toast.error("Copy failed — copy it manually.");
    }
  };

  const closeCreateDialog = () => {
    setCreateOpen(false);
    // Defer clearing the revealed key so it doesn't flash while the dialog closes.
    setTimeout(() => {
      setCreatedKey(null);
      setNewKeyName("");
      setKeyCopied(false);
    }, 200);
  };

  const handleDeleteAccount = () => {
    if (deleteConfirm !== "DELETE") {
      toast.error('Type "DELETE" to confirm.');
      return;
    }
    // Demo: there is no destructive backend endpoint — we just sign out.
    toast.success("Account deletion requested (demo). Signing you out…");
    setDeleteOpen(false);
    setTimeout(() => {
      logout();
      router.push("/login");
    }, 600);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Manage your profile, API access, automation provider, and preferences."
      />

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1">
          <TabsTrigger value="profile">
            <UserIcon className="h-4 w-4" />
            Profile
          </TabsTrigger>
          <TabsTrigger value="api-keys">
            <KeyRound className="h-4 w-4" />
            API Keys
          </TabsTrigger>
          <TabsTrigger value="provider">
            <Cpu className="h-4 w-4" />
            Provider
          </TabsTrigger>
          <TabsTrigger value="appearance">
            <Palette className="h-4 w-4" />
            Appearance
          </TabsTrigger>
          <TabsTrigger value="notifications">
            <Bell className="h-4 w-4" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="danger">
            <AlertTriangle className="h-4 w-4" />
            Danger Zone
          </TabsTrigger>
        </TabsList>

        {/* PROFILE */}
        <TabsContent value="profile">
          <GlassCard panel className="max-w-2xl space-y-5 p-6">
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16">
                {user?.avatar_url ? (
                  <AvatarImage src={user.avatar_url} alt={user.full_name} />
                ) : null}
                <AvatarFallback className="text-lg">
                  {initials(user?.full_name ?? "AB")}
                </AvatarFallback>
              </Avatar>
              <div className="space-y-1">
                <p className="text-base font-semibold text-foreground">
                  {user?.full_name ?? "Abebe Dev"}
                </p>
                <Badge variant="default">{user?.plan ?? "Pro Plan"}</Badge>
              </div>
            </div>

            <Separator />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="profile-name">Full Name</Label>
                <Input
                  id="profile-name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your name"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="profile-email">Email</Label>
                <Input
                  id="profile-email"
                  type="email"
                  value={user?.email ?? "demo@aibrowser.dev"}
                  readOnly
                  className="opacity-70"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <Button
                variant="gradient"
                onClick={() => toast.success("Profile saved")}
              >
                Save Changes
              </Button>
            </div>
          </GlassCard>
        </TabsContent>

        {/* API KEYS */}
        <TabsContent value="api-keys">
          <GlassCard panel className="max-w-2xl space-y-4 p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-foreground">API Keys</h3>
                <p className="text-sm text-muted-foreground">
                  Use these to trigger automations from your own code.
                </p>
              </div>
              <Button
                variant="gradient"
                size="sm"
                onClick={() => {
                  setCreatedKey(null);
                  setNewKeyName("");
                  setCreateOpen(true);
                }}
              >
                <Plus />
                New Key
              </Button>
            </div>

            <Separator />

            {keysLoading && keys.length === 0 ? (
              <div className="space-y-2">
                {Array.from({ length: 2 }).map((_, i) => (
                  <Skeleton key={i} className="h-16 w-full rounded-xl" />
                ))}
              </div>
            ) : keys.length === 0 ? (
              <EmptyState
                icon={KeyRound}
                title="No API keys"
                description="Create a key to start calling the API programmatically."
              />
            ) : (
              <div className="space-y-2">
                {keys.map((apiKey) => (
                  <ApiKeyRow
                    key={apiKey.id}
                    apiKey={apiKey}
                    onDelete={handleDeleteKey}
                    deleting={deleteApiKey.isPending}
                  />
                ))}
              </div>
            )}
          </GlassCard>
        </TabsContent>

        {/* PROVIDER */}
        <TabsContent value="provider">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">
              Choose how your automations execute. Demo mode runs everywhere with
              zero setup; the others plug into real browser backends.
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {PROVIDERS.map((p) => {
                const meta = PROVIDER_META[p.value] ?? PROVIDER_META.demo;
                const active = provider === p.value;
                return (
                  <motion.button
                    key={p.value}
                    type="button"
                    whileHover={{ y: -3 }}
                    transition={{ type: "spring", stiffness: 300, damping: 24 }}
                    onClick={() => handleProviderChange(p.value)}
                    disabled={updateSettings.isPending}
                    className={cn(
                      "glass-card card-hover relative overflow-hidden p-5 text-left outline-none",
                      active && "glow-violet ring-1 ring-primary/50"
                    )}
                  >
                    <div
                      aria-hidden
                      className={cn(
                        "pointer-events-none absolute -right-10 -top-10 h-24 w-24 rounded-full bg-gradient-to-br opacity-20 blur-2xl",
                        meta.gradient
                      )}
                    />
                    <div className="relative flex items-start justify-between gap-3">
                      <div
                        className={cn(
                          "flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-lg shadow-black/20",
                          meta.gradient
                        )}
                      >
                        <Cpu className="h-5 w-5" />
                      </div>
                      {active && (
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground">
                          <Check className="h-3.5 w-3.5" strokeWidth={3} />
                        </span>
                      )}
                    </div>
                    <h4 className="relative mt-3 text-sm font-semibold text-foreground">
                      {p.label}
                    </h4>
                    <p className="relative mt-1 text-xs text-muted-foreground">
                      {meta.description}
                    </p>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </TabsContent>

        {/* APPEARANCE */}
        <TabsContent value="appearance">
          <GlassCard panel className="max-w-2xl space-y-4 p-6">
            <div>
              <h3 className="text-base font-semibold text-foreground">Theme</h3>
              <p className="text-sm text-muted-foreground">
                AI Browser Commander is designed dark-first.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="glass-card relative overflow-hidden p-4 ring-1 ring-primary/50">
                <div className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Check className="h-3 w-3" strokeWidth={3} />
                </div>
                <div className="flex items-center gap-2">
                  <Monitor className="h-4 w-4 text-violet-400" />
                  <span className="text-sm font-medium text-foreground">Dark</span>
                </div>
                <div className="mt-3 space-y-1.5">
                  <div className="h-2 w-3/4 rounded-full bg-violet-500/40" />
                  <div className="h-2 w-1/2 rounded-full bg-white/10" />
                  <div className="h-2 w-2/3 rounded-full bg-white/10" />
                </div>
              </div>
              <div className="glass-card relative overflow-hidden p-4 opacity-60">
                <div className="flex items-center gap-2">
                  <Palette className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium text-foreground">Light</span>
                </div>
                <p className="mt-3 text-xs text-muted-foreground">Coming soon</p>
              </div>
            </div>
          </GlassCard>
        </TabsContent>

        {/* NOTIFICATIONS */}
        <TabsContent value="notifications">
          <GlassCard panel className="max-w-2xl space-y-4 p-6">
            <h3 className="text-base font-semibold text-foreground">Notifications</h3>
            <div className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/15 text-primary">
                  <Bell className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">Email notifications</p>
                  <p className="text-xs text-muted-foreground">
                    Get notified when a task completes or fails.
                  </p>
                </div>
              </div>
              <Switch
                checked={notifyEmail}
                onCheckedChange={handleNotifyChange}
                disabled={updateSettings.isPending}
                aria-label="Toggle email notifications"
              />
            </div>
          </GlassCard>
        </TabsContent>

        {/* DANGER ZONE */}
        <TabsContent value="danger">
          <GlassCard
            panel
            className="max-w-2xl space-y-4 border-red-500/30 p-6"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-red-400" />
              <h3 className="text-base font-semibold text-red-300">Danger Zone</h3>
            </div>
            <div className="flex flex-col gap-3 rounded-xl border border-red-500/20 bg-red-500/[0.05] p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-medium text-foreground">Delete account</p>
                <p className="text-xs text-muted-foreground">
                  Permanently remove your account and all associated tasks. This
                  cannot be undone.
                </p>
              </div>
              <Button
                variant="destructive"
                onClick={() => {
                  setDeleteConfirm("");
                  setDeleteOpen(true);
                }}
              >
                <Trash2 />
                Delete Account
              </Button>
            </div>
          </GlassCard>
        </TabsContent>
      </Tabs>

      {/* Create API key dialog */}
      <Dialog
        open={createOpen}
        onOpenChange={(open) => (open ? setCreateOpen(true) : closeCreateDialog())}
      >
        <DialogContent>
          {createdKey ? (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Eye className="h-5 w-5 text-violet-400" />
                  Copy your API key
                </DialogTitle>
                <DialogDescription>
                  This is the only time the full key is shown. Store it somewhere
                  safe — you can&apos;t retrieve it again.
                </DialogDescription>
              </DialogHeader>
              <div className="flex items-center gap-2 rounded-lg border border-white/[0.08] bg-black/40 px-3 py-2.5">
                <code className="min-w-0 flex-1 break-all font-mono text-sm text-emerald-300">
                  {createdKey.key}
                </code>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 shrink-0"
                  onClick={copyCreatedKey}
                >
                  {keyCopied ? (
                    <Check className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
              <DialogFooter>
                <Button variant="gradient" onClick={closeCreateDialog}>
                  Done
                </Button>
              </DialogFooter>
            </>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle>Create API Key</DialogTitle>
                <DialogDescription>
                  Give the key a recognizable name. It will be granted read &amp;
                  write task scopes.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-1.5">
                <Label htmlFor="new-key-name">Key name</Label>
                <Input
                  id="new-key-name"
                  value={newKeyName}
                  onChange={(e) => setNewKeyName(e.target.value)}
                  placeholder="e.g. Production CI"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleCreateKey();
                  }}
                  autoFocus
                />
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={closeCreateDialog}>
                  Cancel
                </Button>
                <Button
                  variant="gradient"
                  onClick={handleCreateKey}
                  disabled={createApiKey.isPending}
                >
                  {createApiKey.isPending ? "Creating…" : "Create Key"}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete account confirm dialog */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-300">
              <AlertTriangle className="h-5 w-5" />
              Delete account
            </DialogTitle>
            <DialogDescription>
              This action is irreversible. Type{" "}
              <span className="font-mono font-semibold text-foreground">DELETE</span> to
              confirm.
            </DialogDescription>
          </DialogHeader>
          <Input
            value={deleteConfirm}
            onChange={(e) => setDeleteConfirm(e.target.value)}
            placeholder="DELETE"
            autoFocus
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteAccount}
              disabled={deleteConfirm !== "DELETE"}
            >
              <Trash2 />
              Delete Account
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
