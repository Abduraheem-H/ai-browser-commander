"use client";

/**
 * components/dashboard/quick-actions.tsx
 *
 * A compact list of one-click shortcuts on the dashboard right rail. Each row
 * is a gradient-iconed link into a key part of the app (new task, templates,
 * agents, webhooks). Hover lifts the row with a subtle accent.
 */

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Bot,
  LayoutTemplate,
  Plus,
  Webhook,
  Zap,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { GlassCard } from "@/components/shared/glass-card";

interface QuickAction {
  label: string;
  description: string;
  href: string;
  icon: LucideIcon;
  gradient: string;
}

const ACTIONS: QuickAction[] = [
  {
    label: "New Task",
    description: "Describe a goal, run it live",
    href: "/tasks/new",
    icon: Plus,
    gradient: "from-violet-500 to-indigo-500",
  },
  {
    label: "Browse Templates",
    description: "Start from a proven workflow",
    href: "/templates",
    icon: LayoutTemplate,
    gradient: "from-blue-500 to-cyan-500",
  },
  {
    label: "Manage Agents",
    description: "Tune and test your agents",
    href: "/agents",
    icon: Bot,
    gradient: "from-fuchsia-500 to-pink-500",
  },
  {
    label: "Webhooks & Bots",
    description: "Trigger tasks from anywhere",
    href: "/bots",
    icon: Webhook,
    gradient: "from-emerald-500 to-teal-500",
  },
];

export interface QuickActionsProps {
  className?: string;
}

export function QuickActions({ className }: QuickActionsProps) {
  return (
    <GlassCard className={cn("p-5", className)}>
      <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
        <Zap className="h-4 w-4 text-violet-400" />
        Quick Actions
      </div>

      <div className="mt-3 space-y-2">
        {ACTIONS.map((action, i) => {
          const Icon = action.icon;
          return (
            <motion.div
              key={action.href}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.25, delay: i * 0.05 }}
            >
              <Link
                href={action.href}
                className="group flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5 transition-all hover:border-violet-500/30 hover:bg-white/[0.04]"
              >
                <div
                  className={cn(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-white shadow-sm",
                    action.gradient
                  )}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-foreground">{action.label}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {action.description}
                  </p>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-violet-300" />
              </Link>
            </motion.div>
          );
        })}
      </div>
    </GlassCard>
  );
}

export default QuickActions;
