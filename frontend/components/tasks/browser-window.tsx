"use client";

/**
 * components/tasks/browser-window.tsx
 *
 * The "Live Browser View" — a faux browser chrome window (traffic-light dots,
 * URL bar, refresh/menu) whose body renders an animated mock website that
 * matches the task kind (jobs / e-commerce / search / leads / generic). An
 * animated cursor drifts across the page and a "current action" caption tracks
 * the active execution step.
 *
 * This is intentionally a *visual simulation* — when a real Playwright /
 * Browser-Use run is wired in, this body would be replaced by a live screenshot
 * stream (the `screenshot_url` on each TaskStep) or a remote-CDP viewport.
 */

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Lock,
  MousePointer2,
  RotateCw,
  Star,
  MoreHorizontal,
  Loader2,
} from "lucide-react";

import { cn } from "@/lib/utils";
import type { TaskStatus } from "@/types";

type SiteKind = "jobs" | "shop" | "search" | "leads" | "generic";

export interface BrowserWindowProps {
  url: string | null;
  agentType: string;
  prompt: string;
  currentStep: string;
  status: TaskStatus;
  progress: number;
  className?: string;
}

function detectSite(agentType: string, prompt: string): SiteKind {
  const p = (prompt || "").toLowerCase();
  if (p.includes("job") || p.includes("apply") || p.includes("hiring")) return "jobs";
  if (
    p.includes("price") ||
    p.includes("product") ||
    p.includes("store") ||
    p.includes("shop") ||
    agentType === "monitoring"
  )
    return "shop";
  if (p.includes("lead") || p.includes("contact") || p.includes("founder") || p.includes("email"))
    return "leads";
  if (
    p.includes("search") ||
    p.includes("google") ||
    agentType === "research" ||
    agentType === "extraction"
  )
    return "search";
  return "generic";
}

function displayHost(url: string | null): string {
  if (!url) return "about:blank";
  try {
    const u = new URL(url);
    return u.host + (u.pathname !== "/" ? u.pathname : "");
  } catch {
    return url;
  }
}

/* ------------------------------------------------------------------ */
/* Mock site bodies                                                    */
/* ------------------------------------------------------------------ */

const JOBS = [
  { title: "Senior React Developer", company: "Zalando", meta: "Berlin · Remote · €75k–95k", apply: true },
  { title: "Frontend Engineer (React)", company: "N26", meta: "Berlin, DE · €68k–88k", apply: true },
  { title: "React Developer", company: "Delivery Hero", meta: "Remote (DE) · €70k–90k", apply: false },
  { title: "Full Stack Engineer", company: "Trade Republic", meta: "Berlin, DE · €80k–100k", apply: true },
  { title: "Senior Frontend Developer", company: "Celonis", meta: "Munich · Hybrid · €85k–110k", apply: false },
];

function JobsSite({ highlight }: { highlight: number }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <div className="h-9 flex-1 rounded-lg bg-white/[0.06] px-3 text-xs leading-9 text-white/70">
          React Developer · Germany
        </div>
        <div className="h-9 w-20 rounded-lg bg-blue-500/80 text-center text-xs font-semibold leading-9 text-white">
          Search
        </div>
      </div>
      <div className="space-y-2">
        {JOBS.map((job, i) => (
          <motion.div
            key={job.title}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className={cn(
              "flex items-center justify-between rounded-lg border px-3 py-2 transition-colors",
              highlight === i
                ? "border-violet-400/60 bg-violet-500/15"
                : "border-white/[0.06] bg-white/[0.03]"
            )}
          >
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-white/90">{job.title}</p>
              <p className="truncate text-[11px] text-white/50">
                {job.company} · {job.meta}
              </p>
            </div>
            <span
              className={cn(
                "shrink-0 rounded-md px-2 py-0.5 text-[10px] font-medium",
                job.apply ? "bg-emerald-500/20 text-emerald-300" : "bg-white/10 text-white/50"
              )}
            >
              {job.apply ? "Easy Apply" : "Apply"}
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

const PRODUCTS = [
  { name: "iPhone 15 Pro Max 256GB", site: "Amazon", price: "$1,149.00" },
  { name: "iPhone 15 Pro Max 256GB", site: "Best Buy", price: "$1,199.99" },
  { name: "iPhone 15 Pro Max 256GB", site: "Apple", price: "$1,199.00" },
  { name: "MagSafe Charger", site: "Amazon", price: "$34.99" },
];

function ShopSite({ highlight }: { highlight: number }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {PRODUCTS.map((p, i) => (
        <motion.div
          key={`${p.name}-${p.site}`}
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: i * 0.08 }}
          className={cn(
            "rounded-lg border p-3 transition-colors",
            highlight === i
              ? "border-violet-400/60 bg-violet-500/15"
              : "border-white/[0.06] bg-white/[0.03]"
          )}
        >
          <div className="mb-2 h-12 rounded-md bg-gradient-to-br from-white/10 to-white/[0.02]" />
          <p className="truncate text-[11px] font-medium text-white/90">{p.name}</p>
          <div className="mt-1 flex items-center justify-between">
            <span className="text-[10px] text-white/50">{p.site}</span>
            <span className="text-xs font-bold text-emerald-300">{p.price}</span>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

const RESULTS = [
  { title: "AI Browser Commander — Autonomous Web Automation", host: "aibrowser.dev" },
  { title: "Top 10 Browser Automation Tools in 2026", host: "techradar.com" },
  { title: "Playwright vs Browser Use: A Comparison", host: "dev.to" },
  { title: "Building AI Agents That Use the Browser", host: "medium.com" },
];

function SearchSite({ highlight }: { highlight: number }) {
  return (
    <div className="space-y-3">
      <div className="h-9 rounded-full bg-white/[0.06] px-4 text-xs leading-9 text-white/60">
        best AI browser automation tools 2026
      </div>
      <div className="space-y-2.5">
        {RESULTS.map((r, i) => (
          <motion.div
            key={r.title}
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.08 }}
            className={cn(
              "rounded-lg px-2 py-1.5",
              highlight === i ? "bg-violet-500/15 ring-1 ring-violet-400/40" : ""
            )}
          >
            <p className="text-[11px] text-emerald-300/80">{r.host}</p>
            <p className="text-xs font-medium text-blue-300">{r.title}</p>
            <div className="mt-1 h-1.5 w-3/4 rounded-full bg-white/10" />
          </motion.div>
        ))}
      </div>
    </div>
  );
}

const LEADS = [
  { name: "Sarah Chen", company: "Flowstate AI", email: "sarah@flowstate.ai" },
  { name: "Marcus Lee", company: "Gridline", email: "marcus@gridline.io" },
  { name: "Priya Nair", company: "Loopbase", email: "priya@loopbase.com" },
  { name: "David Okafor", company: "Stackpilot", email: "david@stackpilot.dev" },
];

function LeadsSite({ highlight }: { highlight: number }) {
  return (
    <div className="space-y-2">
      {LEADS.map((l, i) => (
        <motion.div
          key={l.email}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.08 }}
          className={cn(
            "flex items-center gap-2.5 rounded-lg border px-3 py-2 transition-colors",
            highlight === i
              ? "border-violet-400/60 bg-violet-500/15"
              : "border-white/[0.06] bg-white/[0.03]"
          )}
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-blue-500 text-[10px] font-semibold text-white">
            {l.name.split(" ").map((n) => n[0]).join("")}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium text-white/90">
              {l.name} · <span className="text-white/50">{l.company}</span>
            </p>
            <p className="truncate text-[11px] text-blue-300/80">{l.email}</p>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

function GenericSite({ highlight }: { highlight: number }) {
  return (
    <div className="space-y-2.5">
      <div className="h-16 rounded-lg bg-gradient-to-br from-white/10 to-white/[0.02]" />
      {[0, 1, 2, 3].map((i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: i * 0.08 }}
          className={cn(
            "h-3 rounded-full",
            highlight === i ? "bg-violet-400/50" : "bg-white/10",
            i === 0 ? "w-3/4" : i === 1 ? "w-full" : i === 2 ? "w-5/6" : "w-2/3"
          )}
        />
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Main component                                                      */
/* ------------------------------------------------------------------ */

export function BrowserWindow({
  url,
  agentType,
  prompt,
  currentStep,
  status,
  progress,
  className,
}: BrowserWindowProps) {
  const kind = React.useMemo(() => detectSite(agentType, prompt), [agentType, prompt]);
  const isActive = status === "running" || status === "pending";

  // Animated highlight cursor: drift through the rows while active.
  const [highlight, setHighlight] = React.useState(0);
  React.useEffect(() => {
    if (!isActive) return;
    const id = setInterval(() => setHighlight((h) => (h + 1) % 5), 1100);
    return () => clearInterval(id);
  }, [isActive]);

  // Cursor position oscillates for a believable "robot is browsing" effect.
  const cursorTargets = [
    { x: "20%", y: "30%" },
    { x: "70%", y: "45%" },
    { x: "40%", y: "65%" },
    { x: "60%", y: "25%" },
  ];
  const [cursorIdx, setCursorIdx] = React.useState(0);
  React.useEffect(() => {
    if (!isActive) return;
    const id = setInterval(() => setCursorIdx((c) => (c + 1) % cursorTargets.length), 1400);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive]);

  return (
    <div className={cn("glass-card overflow-hidden p-0", className)}>
      {/* Chrome bar */}
      <div className="flex items-center gap-2 border-b border-white/[0.06] bg-white/[0.02] px-3 py-2.5">
        <div className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-red-400/80" />
          <span className="h-3 w-3 rounded-full bg-amber-400/80" />
          <span className="h-3 w-3 rounded-full bg-emerald-400/80" />
        </div>
        <div className="ml-1 hidden items-center gap-1 text-white/40 sm:flex">
          <ArrowLeft className="h-3.5 w-3.5" />
          <ArrowRight className="h-3.5 w-3.5" />
          <RotateCw className={cn("h-3.5 w-3.5", isActive && "animate-spin")} />
        </div>
        <div className="flex min-w-0 flex-1 items-center gap-2 rounded-lg bg-black/30 px-3 py-1.5">
          <Lock className="h-3 w-3 shrink-0 text-emerald-400/80" />
          <span className="truncate text-xs text-white/70">{displayHost(url)}</span>
          {isActive ? (
            <Loader2 className="ml-auto h-3 w-3 shrink-0 animate-spin text-white/40" />
          ) : null}
        </div>
        <Star className="hidden h-3.5 w-3.5 text-white/40 sm:block" />
        <MoreHorizontal className="h-3.5 w-3.5 text-white/40" />
      </div>

      {/* Viewport */}
      <div className="relative min-h-[280px] bg-[#0c0c14] p-4">
        {/* Top loading bar */}
        <AnimatePresence>
          {isActive ? (
            <motion.div
              className="absolute left-0 top-0 h-0.5 gradient-primary"
              initial={{ width: "0%" }}
              animate={{ width: `${Math.max(8, progress)}%` }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            />
          ) : null}
        </AnimatePresence>

        {/* Site body */}
        <div className="relative">
          {kind === "jobs" && <JobsSite highlight={highlight} />}
          {kind === "shop" && <ShopSite highlight={highlight} />}
          {kind === "search" && <SearchSite highlight={highlight} />}
          {kind === "leads" && <LeadsSite highlight={highlight} />}
          {kind === "generic" && <GenericSite highlight={highlight} />}
        </div>

        {/* Animated agent cursor */}
        {isActive ? (
          <motion.div
            className="pointer-events-none absolute z-20"
            animate={cursorTargets[cursorIdx]}
            transition={{ duration: 1.1, ease: "easeInOut" }}
            style={{ left: 0, top: 0 }}
          >
            <span className="relative block">
              <span className="absolute -inset-2 animate-ping rounded-full bg-violet-400/30" />
              <MousePointer2 className="relative h-5 w-5 fill-violet-400 text-white drop-shadow-lg" />
            </span>
          </motion.div>
        ) : null}

        {/* Current-action caption */}
        <div className="pointer-events-none absolute inset-x-3 bottom-3">
          <div className="flex items-center gap-2 rounded-lg border border-white/[0.06] bg-black/60 px-3 py-2 backdrop-blur">
            <span
              className={cn(
                "h-2 w-2 rounded-full",
                isActive ? "animate-pulse bg-violet-400" : "bg-emerald-400"
              )}
            />
            <span className="truncate text-xs text-white/80">
              {isActive
                ? currentStep
                  ? `Agent: ${currentStep}…`
                  : "Agent is browsing the page…"
                : status === "completed"
                  ? "Done — page captured and data extracted."
                  : status === "failed"
                    ? "Run halted before completion."
                    : "Idle."}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BrowserWindow;
