"use client";

/**
 * components/templates/template-card.tsx
 *
 * Template tile for the Templates grid. Shows a category-gradient icon, title,
 * description, est. time, difficulty pill, tags, and a "Use Template" action.
 * Clicking the card opens the TemplateDetail side panel; the explicit button
 * fast-paths straight to launching a task.
 */

import * as React from "react";
import { motion } from "framer-motion";
import { ArrowRight, Clock, Flame, Users } from "lucide-react";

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
import type { Template } from "@/types";

/** Tailwind gradient per category for the icon tile. */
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

export interface TemplateCardProps {
  template: Template;
  selected?: boolean;
  onSelect?: (template: Template) => void;
  /** "Use Template" — launch a task from this template. */
  onUse?: (template: Template) => void;
  /** Disable the Use button while a launch is in flight. */
  launching?: boolean;
  className?: string;
}

export function TemplateCard({
  template,
  selected = false,
  onSelect,
  onUse,
  launching = false,
  className,
}: TemplateCardProps) {
  const Icon = TEMPLATE_ICONS[template.slug] ?? TEMPLATE_ICONS[template.category] ?? DEFAULT_TEMPLATE_ICON;
  const gradient = CATEGORY_GRADIENTS[template.category] ?? DEFAULT_CATEGORY_GRADIENT;
  const difficulty = DIFFICULTY_STYLES[template.difficulty] ?? DIFFICULTY_STYLES.easy;

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 300, damping: 24 }}
    >
      <GlassCard
        hover
        role="button"
        tabIndex={0}
        onClick={() => onSelect?.(template)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onSelect?.(template);
          }
        }}
        className={cn(
          "group relative flex h-full cursor-pointer flex-col gap-3 overflow-hidden p-5 outline-none",
          selected && "glow-violet ring-1 ring-primary/50",
          className
        )}
      >
        <div
          aria-hidden
          className={cn(
            "pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-gradient-to-br opacity-20 blur-2xl",
            gradient
          )}
        />

        <div className="relative flex items-start justify-between gap-3">
          <div
            className={cn(
              "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-lg shadow-black/20",
              gradient
            )}
          >
            <Icon className="h-5 w-5" />
          </div>
          {template.popular && (
            <Badge variant="warning" className="gap-1">
              <Flame className="h-3 w-3" />
              Popular
            </Badge>
          )}
        </div>

        <div className="relative space-y-1">
          <h3 className="text-base font-semibold text-foreground">{template.title}</h3>
          <p className="line-clamp-2 text-sm text-muted-foreground">
            {template.description}
          </p>
        </div>

        {/* Meta row */}
        <div className="relative flex flex-wrap items-center gap-2 text-xs">
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium",
              difficulty.className
            )}
          >
            {difficulty.label}
          </span>
          <span className="inline-flex items-center gap-1 text-muted-foreground">
            <Clock className="h-3 w-3" />
            {template.estimated_time}
          </span>
          <span className="inline-flex items-center gap-1 text-muted-foreground">
            <Users className="h-3 w-3" />
            {formatNumber(template.uses)} uses
          </span>
        </div>

        {/* Tags */}
        <div className="relative flex flex-wrap gap-1.5">
          {template.tags.slice(0, 4).map((tag) => (
            <span
              key={tag}
              className="rounded-md border border-white/[0.06] bg-white/[0.03] px-2 py-0.5 text-[11px] text-muted-foreground"
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="relative mt-auto pt-1">
          <Button
            variant="gradient"
            size="sm"
            className="w-full"
            disabled={launching}
            onClick={(e) => {
              e.stopPropagation();
              onUse?.(template);
            }}
          >
            Use Template
            <ArrowRight />
          </Button>
        </div>
      </GlassCard>
    </motion.div>
  );
}

export default TemplateCard;
