"use client";

/**
 * components/tasks/reasoning-feed.tsx
 *
 * The "Live Reasoning Feed" panel — timestamped reasoning lines that stream in
 * from the executor with status dots. New lines animate in and the feed
 * auto-scrolls to the latest entry.
 */

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BrainCircuit } from "lucide-react";

import { cn } from "@/lib/utils";
import type { ReasoningEntry } from "@/hooks/use-task-socket";

export interface ReasoningFeedProps {
  entries: ReasoningEntry[];
  /** When true, the newest line shows a "thinking" pulse dot. */
  active?: boolean;
  className?: string;
}

function formatClock(ts: string): string {
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function ReasoningFeed({
  entries,
  active = false,
  className,
}: ReasoningFeedProps) {
  const scrollRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [entries.length]);

  return (
    <div className={cn("flex h-full min-h-0 flex-col", className)}>
      <div
        ref={scrollRef}
        className="scrollbar-thin min-h-0 flex-1 space-y-3 overflow-y-auto pr-1"
      >
        {entries.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 py-10 text-center">
            <BrainCircuit className="h-6 w-6 text-violet-300/70" />
            <p className="text-xs text-muted-foreground">
              The agent&apos;s reasoning will stream here as it works.
            </p>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {entries.map((entry, i) => {
              const isLatest = i === entries.length - 1;
              return (
                <motion.div
                  key={`${entry.timestamp}-${i}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className="flex gap-2.5"
                >
                  <div className="flex flex-col items-center pt-1">
                    <span
                      className={cn(
                        "h-2 w-2 rounded-full",
                        isLatest && active
                          ? "animate-pulse bg-violet-400 ring-2 ring-violet-500/30"
                          : "bg-emerald-400/80"
                      )}
                    />
                    {i < entries.length - 1 ? (
                      <span className="mt-1 w-px flex-1 bg-white/10" />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1 pb-1">
                    <p className="text-xs leading-relaxed text-foreground/90">
                      {entry.message}
                    </p>
                    <span className="mt-0.5 block font-mono text-[10px] text-muted-foreground">
                      {formatClock(entry.timestamp)}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}

export default ReasoningFeed;
