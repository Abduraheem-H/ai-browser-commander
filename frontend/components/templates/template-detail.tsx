"use client";

/**
 * components/templates/template-detail.tsx
 *
 * Right-hand detail panel for a selected template, with tabbed sections:
 *   Overview     — what it does, est. time, difficulty, stats
 *   Steps        — the preview workflow chips
 *   Requirements — the required inputs (with editable values used at launch)
 *   Notes        — use cases + tips
 *
 * "Use Template" collects the (optional) input values and calls onUse(template,
 * inputs); the parent page hits api.templates.createTask and pushes /tasks/[id].
 */

import * as React from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Flame,
  Gauge,
  LayoutTemplate,
  Sparkles,
  Users,
  X,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { formatNumber } from "@/lib/utils";
import {
  DEFAULT_TEMPLATE_ICON,
  DIFFICULTY_STYLES,
  TEMPLATE_ICONS,
} from "@/lib/constants";
import { GlassCard } from "@/components/shared/glass-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Template } from "@/types";

const CATEGORY_GRADIENTS: Record<string, string> = {
  Jobs: "from-violet-500 to-blue-500",
  "E-commerce": "from-amber-500 to-orange-500",
  "Lead Gen": "from-emerald-500 to-teal-500",
  Research: "from-blue-500 to-cyan-500",
  Productivity: "from-fuchsia-500 to-violet-500",
  Monitoring: "from-pink-500 to-rose-500",
  Data: "from-cyan-500 to-blue-500",
  DevOps: "from-indigo-500 to-violet-500",
};
const DEFAULT_CATEGORY_GRADIENT = "from-violet-500 to-blue-500";

/* Demo "use cases" derived from the template tags so the Notes tab always
   shows something tailored without extra backend fields. */
function useCasesFor(template: Template): string[] {
  return [
    `Run this whenever you need a fresh ${template.category.toLowerCase()} pass.`,
    "Schedule it on a recurring trigger to keep your data current.",
    "Pipe the structured output straight into CSV, Excel, or a webhook.",
  ];
}

export interface TemplateDetailProps {
  template: Template | null;
  onClose?: () => void;
  /** Launch a task from this template with the collected input values. */
  onUse?: (template: Template, inputs: Record<string, string>) => void;
  launching?: boolean;
  className?: string;
}

export function TemplateDetail({
  template,
  onClose,
  onUse,
  launching = false,
  className,
}: TemplateDetailProps) {
  const [inputs, setInputs] = React.useState<Record<string, string>>({});

  // Reset the collected inputs whenever the selected template changes.
  React.useEffect(() => {
    setInputs({});
  }, [template?.id]);

  if (!template) {
    return (
      <GlassCard panel className={cn("flex h-full flex-col items-center justify-center gap-3 p-8 text-center", className)}>
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-inset ring-primary/20">
          <LayoutTemplate className="h-6 w-6" />
        </div>
        <div className="space-y-1">
          <h3 className="text-base font-semibold text-foreground">No template selected</h3>
          <p className="mx-auto max-w-xs text-sm text-muted-foreground">
            Pick a template to preview its workflow, requirements, and notes —
            then launch it in one click.
          </p>
        </div>
      </GlassCard>
    );
  }

  const Icon = TEMPLATE_ICONS[template.slug] ?? TEMPLATE_ICONS[template.category] ?? DEFAULT_TEMPLATE_ICON;
  const gradient = CATEGORY_GRADIENTS[template.category] ?? DEFAULT_CATEGORY_GRADIENT;
  const difficulty = DIFFICULTY_STYLES[template.difficulty] ?? DIFFICULTY_STYLES.easy;
  const useCases = useCasesFor(template);

  return (
    <motion.div
      key={template.id}
      initial={{ opacity: 0, x: 16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className={cn("h-full", className)}
    >
      <GlassCard panel glow className="flex h-full flex-col overflow-hidden">
        {/* Header */}
        <div className="relative shrink-0 border-b border-white/[0.06] p-5">
          <div
            aria-hidden
            className={cn(
              "pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-gradient-to-br opacity-25 blur-2xl",
              gradient
            )}
          />
          <div className="relative flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div
                className={cn(
                  "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-lg shadow-black/20",
                  gradient
                )}
              >
                <Icon className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <h2 className="text-lg font-semibold text-foreground">{template.title}</h2>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className={cn("rounded-full px-2 py-0.5 font-medium", difficulty.className)}>
                    {difficulty.label}
                  </span>
                  <span className="inline-flex items-center gap-1 text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    {template.estimated_time}
                  </span>
                  {template.popular && (
                    <Badge variant="warning" className="gap-1">
                      <Flame className="h-3 w-3" />
                      Popular
                    </Badge>
                  )}
                </div>
              </div>
            </div>
            {onClose && (
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 shrink-0"
                onClick={onClose}
                aria-label="Close panel"
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>

        <Tabs defaultValue="overview" className="flex min-h-0 flex-1 flex-col">
          <div className="px-5 pt-4">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="steps">Steps</TabsTrigger>
              <TabsTrigger value="requirements">Reqs</TabsTrigger>
              <TabsTrigger value="notes">Notes</TabsTrigger>
            </TabsList>
          </div>

          <ScrollArea className="min-h-0 flex-1">
            <div className="p-5 pt-3">
              {/* OVERVIEW */}
              <TabsContent value="overview" className="mt-0 space-y-4">
                <p className="text-sm leading-relaxed text-foreground/90">
                  {template.description}
                </p>

                <div>
                  <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    What it does
                  </h4>
                  <ul className="space-y-1.5">
                    {template.steps_preview.map((step) => (
                      <li key={step} className="flex items-center gap-2 text-sm text-foreground/90">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                        {step}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                    <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                      <Gauge className="h-3.5 w-3.5 text-emerald-400" />
                      Success rate
                    </div>
                    <p className="mt-1 text-lg font-bold text-foreground">
                      {template.success_rate.toFixed(1)}%
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                    <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                      <Users className="h-3.5 w-3.5 text-violet-400" />
                      Used by
                    </div>
                    <p className="mt-1 text-lg font-bold text-foreground">
                      {formatNumber(template.uses)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {template.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md border border-white/[0.06] bg-white/[0.03] px-2 py-0.5 text-[11px] text-muted-foreground"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </TabsContent>

              {/* STEPS */}
              <TabsContent value="steps" className="mt-0 space-y-3">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Preview workflow
                </h4>
                <ol className="space-y-2">
                  {template.steps_preview.map((step, i) => (
                    <li
                      key={step}
                      className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5"
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full gradient-primary text-xs font-bold text-white">
                        {i + 1}
                      </span>
                      <span className="text-sm text-foreground/90">{step}</span>
                    </li>
                  ))}
                </ol>
                <p className="text-[11px] text-muted-foreground">
                  The agent expands these into concrete browser actions at runtime.
                </p>
              </TabsContent>

              {/* REQUIREMENTS */}
              <TabsContent value="requirements" className="mt-0 space-y-3">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Required inputs
                </h4>
                {template.required_inputs.length === 0 ? (
                  <p className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 text-sm text-muted-foreground">
                    This template needs no extra inputs — it runs with sensible defaults.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {template.required_inputs.map((field) => (
                      <div key={field.name} className="space-y-1.5">
                        <Label htmlFor={`tpl-${field.name}`}>{field.label}</Label>
                        <Input
                          id={`tpl-${field.name}`}
                          type={field.type === "url" ? "url" : "text"}
                          placeholder={field.placeholder}
                          value={inputs[field.name] ?? ""}
                          onChange={(e) =>
                            setInputs((prev) => ({ ...prev, [field.name]: e.target.value }))
                          }
                        />
                      </div>
                    ))}
                    <p className="text-[11px] text-muted-foreground">
                      Leave fields blank to use the template defaults.
                    </p>
                  </div>
                )}
              </TabsContent>

              {/* NOTES */}
              <TabsContent value="notes" className="mt-0 space-y-4">
                <div>
                  <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Use cases
                  </h4>
                  <ul className="space-y-1.5">
                    {useCases.map((uc) => (
                      <li key={uc} className="flex items-start gap-2 text-sm text-foreground/90">
                        <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-violet-400" />
                        {uc}
                      </li>
                    ))}
                  </ul>
                </div>
                <Separator />
                <div className="rounded-xl border border-violet-500/20 bg-violet-500/[0.06] p-3">
                  <p className="text-sm text-foreground/90">
                    <span className="font-semibold text-violet-300">Tip:</span> connect a
                    webhook on the Bots page to trigger this template automatically from
                    your other tools.
                  </p>
                </div>
              </TabsContent>
            </div>
          </ScrollArea>
        </Tabs>

        {/* Footer action */}
        <div className="shrink-0 border-t border-white/[0.06] p-4">
          <Button
            variant="gradient"
            className="w-full"
            disabled={launching}
            onClick={() => onUse?.(template, inputs)}
          >
            {launching ? "Launching…" : "Use Template"}
            {!launching && <ArrowRight />}
          </Button>
        </div>
      </GlassCard>
    </motion.div>
  );
}

export default TemplateDetail;
