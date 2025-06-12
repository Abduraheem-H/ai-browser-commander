"use client";

/**
 * components/dashboard/live-log.tsx
 *
 * A compact, terminal-style live activity feed for the dashboard. Lines stream
 * in on a timer (purely cosmetic on the dashboard — the real streamed feed
 * lives on the live task page via useTaskSocket). Each line has a level dot,
 * a monospace timestamp and a message; the feed auto-scrolls to the newest.
 */

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Terminal } from "lucide-react";

import { cn } from "@/lib/utils";
import { GlassCard } from "@/components/shared/glass-card";

type LogLevel = "info" | "success" | "warn" | "error";

interface LogLine {
  id: number;
  level: LogLevel;
  message: string;
  time: string;
}

const LEVEL_DOT: Record<LogLevel, string> = {
  info: "bg-blue-400",
  success: "bg-emerald-400",
  warn: "bg-amber-400",
  error: "bg-red-400",
};

const LEVEL_TEXT: Record<LogLevel, string> = {
  info: "text-blue-300",
  success: "text-emerald-300",
  warn: "text-amber-300",
  error: "text-red-300",
};

/** Rolling script of realistic operational log messages. */
const LOG_SCRIPT: { level: LogLevel; message: string }[] = [
  { level: "info", message: "Agent pool warm — 8 workers ready." },
  { level: "success", message: "Task #4821 completed in 2m 14s." },
  { level: "info", message: "Browser session launched (Chrome 124)." },
  { level: "info", message: "Navigating to target page…" },
  { level: "success", message: "Extracted 24 rows from results grid." },
  { level: "warn", message: "Rate limit nearing on api.target.dev (82%)." },
  { level: "info", message: "Validating 24 extracted records." },
  { level: "success", message: "Results persisted to primary cluster." },
  { level: "info", message: "Scheduler queued 3 recurring tasks." },
  { level: "error", message: "Retry 1/3 on transient navigation timeout." },
  { level: "success", message: "Task #4822 completed in 1m 49s." },
  { level: "info", message: "Webhook trigger received from Telegram bot." },
];

function nowLabel(): string {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

export interface LiveLogProps {
  className?: string;
  /** Max lines kept on screen. */
  max?: number;
}

export function LiveLog({ className, max = 7 }: LiveLogProps) {
  const [lines, setLines] = React.useState<LogLine[]>([]);
  const idRef = React.useRef(0);
  const cursorRef = React.useRef(0);
  const scrollRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    // Seed with a few lines so the panel is never empty on first paint.
    const seed: LogLine[] = LOG_SCRIPT.slice(0, 4).map((l) => ({
      id: idRef.current++,
      level: l.level,
      message: l.message,
      time: nowLabel(),
    }));
    cursorRef.current = 4;
    setLines(seed);

    const interval = setInterval(() => {
      const next = LOG_SCRIPT[cursorRef.current % LOG_SCRIPT.length];
      cursorRef.current += 1;
      setLines((prev) => {
        const appended = [
          ...prev,
          { id: idRef.current++, level: next.level, message: next.message, time: nowLabel() },
        ];
        return appended.slice(-max);
      });
    }, 2200);

    return () => clearInterval(interval);
  }, [max]);

  React.useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines]);

  return (
    <GlassCard className={cn("flex flex-col p-5", className)}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <Terminal className="h-4 w-4 text-violet-400" />
          Live Activity Log
        </div>
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
          streaming
        </span>
      </div>

      <div
        ref={scrollRef}
        className="scrollbar-thin mt-3 h-[180px] space-y-1.5 overflow-y-auto rounded-xl border border-white/[0.06] bg-black/30 p-3 font-mono text-xs"
      >
        <AnimatePresence initial={false}>
          {lines.map((line) => (
            <motion.div
              key={line.id}
              layout
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="flex items-start gap-2 leading-relaxed"
            >
              <span
                className={cn(
                  "mt-1 h-1.5 w-1.5 shrink-0 rounded-full",
                  LEVEL_DOT[line.level]
                )}
              />
              <span className="shrink-0 text-muted-foreground/70">{line.time}</span>
              <span className={cn("break-words", LEVEL_TEXT[line.level])}>
                {line.message}
              </span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </GlassCard>
  );
}

export default LiveLog;
