"use client";

/**
 * components/dashboard/pro-tip.tsx
 *
 * A dismissible, gradient-glow "Pro Tip" banner at the bottom of the dashboard.
 * Rotates through a small set of helpful tips and links to a relevant page.
 */

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Lightbulb, X } from "lucide-react";

import { cn } from "@/lib/utils";

interface Tip {
  text: string;
  cta: string;
  href: string;
}

const TIPS: Tip[] = [
  {
    text: "Write prompts like instructions to a smart assistant — name the site, the data you want, and the format.",
    cta: "Create a task",
    href: "/tasks/new",
  },
  {
    text: "Save any task as a reusable template so your team can run the same workflow in one click.",
    cta: "Browse templates",
    href: "/templates",
  },
  {
    text: "Trigger automations from Telegram, Slack or any service using a webhook URL.",
    cta: "Set up a webhook",
    href: "/bots",
  },
];

export interface ProTipProps {
  className?: string;
}

export function ProTip({ className }: ProTipProps) {
  const [dismissed, setDismissed] = React.useState(false);
  const [index, setIndex] = React.useState(0);

  // Rotate the visible tip every ~9s while the banner is open.
  React.useEffect(() => {
    if (dismissed) return;
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % TIPS.length);
    }, 9000);
    return () => clearInterval(timer);
  }, [dismissed]);

  if (dismissed) return null;

  const tip = TIPS[index];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className={cn(
        "relative overflow-hidden rounded-2xl border border-violet-500/20 p-5",
        // Soft neon gradient wash background.
        "bg-gradient-to-r from-violet-600/15 via-fuchsia-500/10 to-blue-600/15",
        className
      )}
    >
      {/* Decorative glow blobs */}
      <div
        aria-hidden
        className="pointer-events-none absolute -left-8 -top-10 h-32 w-32 rounded-full bg-violet-500/30 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-12 right-10 h-32 w-32 rounded-full bg-blue-500/20 blur-3xl"
      />

      <div className="relative flex items-start gap-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white shadow-lg shadow-violet-500/30">
          <Lightbulb className="h-5 w-5" />
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-foreground">Pro Tip</p>
          <AnimatePresence mode="wait">
            <motion.p
              key={index}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.3 }}
              className="mt-0.5 text-sm text-muted-foreground"
            >
              {tip.text}
            </motion.p>
          </AnimatePresence>
          <Link
            href={tip.href}
            className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-violet-300 transition-colors hover:text-violet-200"
          >
            {tip.cta}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss tip"
          className="shrink-0 rounded-lg p-1 text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Tiny dot pager */}
      <div className="relative mt-3 flex items-center gap-1.5 pl-14">
        {TIPS.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setIndex(i)}
            aria-label={`Show tip ${i + 1}`}
            className={cn(
              "h-1.5 rounded-full transition-all",
              i === index ? "w-5 bg-violet-400" : "w-1.5 bg-white/20 hover:bg-white/40"
            )}
          />
        ))}
      </div>
    </motion.div>
  );
}

export default ProTip;
