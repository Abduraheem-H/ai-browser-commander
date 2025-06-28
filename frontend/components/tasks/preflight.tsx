"use client";

/**
 * components/tasks/preflight.tsx
 *
 * The New Task "Pre-flight checks" panel. Derives a set of pass/warn checks
 * from the current form values (title present, prompt detailed enough, valid
 * target URL, agent selected, step budget sane) and renders them with icons.
 * Exports `usePreflight` so the parent form can gate the Run button.
 */

import * as React from "react";
import { CheckCircle2, AlertTriangle, XCircle } from "lucide-react";

import { cn } from "@/lib/utils";

export type CheckLevel = "pass" | "warn" | "fail";

export interface PreflightCheck {
  id: string;
  label: string;
  level: CheckLevel;
  hint?: string;
}

export interface PreflightInput {
  title: string;
  prompt: string;
  targetUrl: string;
  agentType: string;
  maxSteps: number;
}

function isValidUrl(value: string): boolean {
  if (!value.trim()) return false;
  try {
    const u = new URL(value);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

/** Compute the pre-flight checks for the current form state. */
export function computePreflight(input: PreflightInput): PreflightCheck[] {
  const checks: PreflightCheck[] = [];

  checks.push({
    id: "title",
    label: "Task has a title",
    level: input.title.trim().length >= 3 ? "pass" : "fail",
    hint: input.title.trim().length >= 3 ? undefined : "Add a short, descriptive title.",
  });

  const promptLen = input.prompt.trim().length;
  checks.push({
    id: "prompt",
    label: "Prompt describes the goal",
    level: promptLen >= 20 ? "pass" : promptLen > 0 ? "warn" : "fail",
    hint:
      promptLen >= 20
        ? undefined
        : promptLen > 0
          ? "A more detailed prompt yields better results."
          : "Describe what the agent should do.",
  });

  checks.push({
    id: "url",
    label: "Valid target URL",
    level: input.targetUrl.trim() === "" ? "warn" : isValidUrl(input.targetUrl) ? "pass" : "fail",
    hint:
      input.targetUrl.trim() === ""
        ? "Optional — the agent can search if no URL is given."
        : isValidUrl(input.targetUrl)
          ? undefined
          : "Enter a full http(s) URL.",
  });

  checks.push({
    id: "agent",
    label: "Agent selected",
    level: input.agentType ? "pass" : "fail",
  });

  checks.push({
    id: "steps",
    label: "Step budget within limits",
    level: input.maxSteps >= 1 && input.maxSteps <= 100 ? "pass" : "warn",
    hint:
      input.maxSteps >= 1 && input.maxSteps <= 100
        ? undefined
        : "Keep max steps between 1 and 100.",
  });

  return checks;
}

/** Hook: returns the checks + whether the run is allowed (no failing checks). */
export function usePreflight(input: PreflightInput): {
  checks: PreflightCheck[];
  canRun: boolean;
} {
  const checks = React.useMemo(() => computePreflight(input), [
    input.title,
    input.prompt,
    input.targetUrl,
    input.agentType,
    input.maxSteps,
  ]);
  const canRun = checks.every((c) => c.level !== "fail");
  return { checks, canRun };
}

function LevelIcon({ level }: { level: CheckLevel }) {
  if (level === "pass") {
    return <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />;
  }
  if (level === "warn") {
    return <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />;
  }
  return <XCircle className="h-4 w-4 shrink-0 text-red-400" />;
}

export interface PreflightProps {
  checks: PreflightCheck[];
  className?: string;
}

export function Preflight({ checks, className }: PreflightProps) {
  return (
    <ul className={cn("space-y-2", className)}>
      {checks.map((check) => (
        <li key={check.id} className="flex items-start gap-2.5">
          <LevelIcon level={check.level} />
          <div className="min-w-0">
            <p
              className={cn(
                "text-xs font-medium",
                check.level === "fail" ? "text-red-200/90" : "text-foreground/90"
              )}
            >
              {check.label}
            </p>
            {check.hint ? (
              <p className="text-[11px] text-muted-foreground">{check.hint}</p>
            ) : null}
          </div>
        </li>
      ))}
    </ul>
  );
}

export default Preflight;
