"use client";

/**
 * Topbar — the sticky header for the app shell.
 *
 * Right-aligned cluster:
 *  - a "Pro Plan" gradient pill
 *  - a notifications bell with an unread dot
 *  - an avatar dropdown (radix) whose menu includes Profile, Settings and a
 *    Logout action that clears the auth-store and routes to /login.
 */

import { useRouter } from "next/navigation";
import {
  Bell,
  Crown,
  LogOut,
  Settings as SettingsIcon,
  User as UserIcon,
  ChevronDown,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";

export function Topbar() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  function handleLogout() {
    logout();
    router.push("/login");
  }

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-white/[0.06] bg-background/70 px-6 backdrop-blur-xl">
      {/* Left — greeting */}
      <div className="min-w-0">
        <p className="truncate text-sm text-muted-foreground">
          Welcome back,{" "}
          <span className="font-medium text-foreground">
            {firstName(user?.full_name) ?? "Commander"}
          </span>
        </p>
      </div>

      {/* Right — actions */}
      <div className="flex items-center gap-3">
        <span className="hidden items-center gap-1.5 rounded-full border border-white/[0.08] gradient-primary px-3 py-1 text-xs font-semibold text-white shadow-sm shadow-violet-500/30 sm:inline-flex">
          <Crown className="h-3.5 w-3.5" />
          {user?.plan ?? "Pro Plan"}
        </span>

        <button
          type="button"
          aria-label="Notifications"
          className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.06] bg-white/[0.03] text-muted-foreground transition-colors hover:bg-white/[0.07] hover:text-foreground"
        >
          <Bell className="h-[18px] w-[18px]" />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-violet-400 ring-2 ring-background" />
        </button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex items-center gap-2 rounded-xl border border-white/[0.06] bg-white/[0.03] py-1 pl-1 pr-2 transition-colors hover:bg-white/[0.07]"
            >
              <span className="relative flex h-8 w-8 items-center justify-center overflow-hidden rounded-lg gradient-primary text-xs font-semibold text-white">
                {user?.avatar_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.avatar_url}
                    alt={user.full_name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  initials(user?.full_name)
                )}
              </span>
              <span className="hidden text-left md:block">
                <span className="block text-xs font-medium leading-tight text-foreground">
                  {user?.full_name ?? "Abebe Dev"}
                </span>
                <span className="block text-[11px] leading-tight text-muted-foreground">
                  {user?.email ?? "demo@aibrowser.dev"}
                </span>
              </span>
              <ChevronDown className="hidden h-4 w-4 text-muted-foreground md:block" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <p className="text-sm font-medium text-foreground">
                {user?.full_name ?? "Abebe Dev"}
              </p>
              <p className="truncate text-xs font-normal text-muted-foreground">
                {user?.email ?? "demo@aibrowser.dev"}
              </p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => router.push("/settings")}>
              <UserIcon className="h-4 w-4" />
              Profile
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => router.push("/settings")}>
              <SettingsIcon className="h-4 w-4" />
              Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onSelect={handleLogout}
              className={cn(
                "text-red-300 focus:bg-red-500/10 focus:text-red-200"
              )}
            >
              <LogOut className="h-4 w-4" />
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

function firstName(name?: string | null): string | null {
  if (!name) return null;
  return name.trim().split(/\s+/)[0] || null;
}

function initials(name?: string | null): string {
  if (!name) return "AB";
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase() || "AB";
}

export default Topbar;
