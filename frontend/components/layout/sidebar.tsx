"use client";

/**
 * Sidebar — the animated, collapsible primary navigation for the app shell.
 *
 * - Renders NAV_ITEMS (pinned order/icons/badges) from "@/lib/constants".
 * - Active route is highlighted with a framer-motion shared `layoutId` pill so
 *   the highlight smoothly slides between items.
 * - Collapse state is driven by the ui-store (sidebarCollapsed / toggleSidebar).
 * - Logo at the top, an "Upgrade to Pro Plan" gradient card, and the signed-in
 *   user profile block (from the auth-store) at the bottom.
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, Sparkles, Crown } from "lucide-react";

import { cn } from "@/lib/utils";
import { NAV_ITEMS } from "@/lib/constants";
import { useUIStore, type UIState } from "@/stores/ui-store";
import { useAuthStore } from "@/stores/auth-store";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";

/** Returns true when `href` matches the active pathname (prefix-aware). */
function isActiveRoute(pathname: string, href: string): boolean {
  if (href === "/dashboard") {
    return pathname === "/dashboard" || pathname === "/";
  }
  // "/tasks/new" must win over "/tasks" — exact match first, then prefix.
  if (pathname === href) return true;
  // Avoid "/tasks" lighting up while on "/tasks/new".
  return pathname.startsWith(href + "/") && href !== "/tasks/new";
}

export function Sidebar() {
  const pathname = usePathname() ?? "/dashboard";
  const collapsed = useUIStore((s: UIState) => s.sidebarCollapsed);
  const toggleSidebar = useUIStore((s: UIState) => s.toggleSidebar);
  const user = useAuthStore((s) => s.user);

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 80 : 268 }}
      transition={{ type: "spring", stiffness: 260, damping: 30 }}
      className="relative z-30 flex h-screen shrink-0 flex-col border-r border-white/[0.06] bg-white/[0.025] backdrop-blur-xl"
    >
      {/* Top — logo + collapse toggle */}
      <div className="flex h-16 items-center justify-between gap-2 px-4">
        <Link href="/dashboard" className="min-w-0">
          <Logo collapsed={collapsed} />
        </Link>
        <button
          type="button"
          onClick={toggleSidebar}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className={cn(
            "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/[0.06] bg-white/[0.03] text-muted-foreground transition-colors hover:bg-white/[0.07] hover:text-foreground",
            collapsed && "absolute -right-3 top-5 z-40 bg-card"
          )}
        >
          <ChevronLeft
            className={cn(
              "h-4 w-4 transition-transform duration-300",
              collapsed && "rotate-180"
            )}
          />
        </button>
      </div>

      {/* Navigation */}
      <nav className="scrollbar-thin flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {NAV_ITEMS.map((item) => {
          const active = isActiveRoute(pathname, item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed ? item.label : undefined}
              className={cn(
                "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "text-white"
                  : "text-muted-foreground hover:text-foreground",
                collapsed && "justify-center px-0"
              )}
            >
              {active && (
                <motion.span
                  layoutId="sidebar-active-pill"
                  className="absolute inset-0 rounded-xl gradient-primary shadow-lg shadow-violet-500/25"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              )}
              <Icon
                className={cn(
                  "relative z-10 h-[18px] w-[18px] shrink-0 transition-colors",
                  active
                    ? "text-white"
                    : "text-muted-foreground group-hover:text-foreground"
                )}
              />
              <AnimatePresence initial={false}>
                {!collapsed && (
                  <motion.span
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -6 }}
                    transition={{ duration: 0.15 }}
                    className="relative z-10 flex-1 truncate"
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
              {item.badge !== undefined && (
                <span
                  className={cn(
                    "relative z-10 flex items-center justify-center rounded-full text-[10px] font-semibold leading-none",
                    active
                      ? "bg-white/25 text-white"
                      : "bg-violet-500/20 text-violet-300",
                    collapsed
                      ? "absolute right-1.5 top-1 h-4 min-w-4 px-1"
                      : "h-5 min-w-5 px-1.5"
                  )}
                >
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Upgrade card */}
      <AnimatePresence initial={false}>
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2 }}
            className="px-3"
          >
            <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] gradient-primary p-4 text-white shadow-lg shadow-violet-500/25">
              <div className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full bg-white/20 blur-2xl" />
              <div className="relative">
                <div className="mb-1 flex items-center gap-2">
                  <Crown className="h-4 w-4" />
                  <span className="text-sm font-semibold">Upgrade to Pro Plan</span>
                </div>
                <p className="mb-3 text-xs text-white/80">
                  Unlock unlimited agents, parallel runs &amp; priority compute.
                </p>
                <Button
                  size="sm"
                  className="w-full bg-white/95 text-violet-700 hover:bg-white"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Upgrade now
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* User profile */}
      <div className="border-t border-white/[0.06] p-3">
        <div
          className={cn(
            "flex items-center gap-3 rounded-xl p-2",
            collapsed && "justify-center p-1"
          )}
          title={collapsed ? user?.full_name ?? "Account" : undefined}
        >
          <div className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full gradient-primary text-sm font-semibold text-white">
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
            <span className="absolute -bottom-0 -right-0 h-2.5 w-2.5 rounded-full border-2 border-card bg-emerald-400" />
          </div>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-foreground">
                {user?.full_name ?? "Abebe Dev"}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {user?.plan ?? "Pro Plan"}
              </p>
            </div>
          )}
        </div>
      </div>
    </motion.aside>
  );
}

/** Compute up-to-2-letter initials from a full name. */
function initials(name?: string | null): string {
  if (!name) return "AB";
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase() || "AB";
}

export default Sidebar;
