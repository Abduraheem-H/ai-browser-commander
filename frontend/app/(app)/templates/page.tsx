"use client";

/**
 * /templates — Template gallery.
 *
 * Search + category filter chips, a Featured Template banner (Job Application
 * Tracker), a responsive grid of <TemplateCard>s, and a sticky <TemplateDetail>
 * side panel with tabs. "Use Template" calls api.templates.createTask (via the
 * useCreateTaskFromTemplate mutation) and pushes the user to /tasks/[id].
 */

import * as React from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, LayoutTemplate, Search, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { useTemplates, useCreateTaskFromTemplate } from "@/hooks/use-templates";
import { PageHeader } from "@/components/shared/page-header";
import { TemplateCard } from "@/components/templates/template-card";
import { TemplateDetail } from "@/components/templates/template-detail";
import { GlassCard } from "@/components/shared/glass-card";
import { EmptyState } from "@/components/shared/empty-state";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  DEFAULT_TEMPLATE_ICON,
  TEMPLATE_ICONS,
} from "@/lib/constants";
import type { Template } from "@/types";

/* Category chips (matches the screenshot). "Popular" / "New" are derived. */
const CATEGORIES = [
  "All",
  "Popular",
  "New",
  "Jobs",
  "E-commerce",
  "Lead Gen",
  "Research",
  "Productivity",
  "Monitoring",
  "Data",
  "DevOps",
];

const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.05 } } };
const item = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: "easeOut" } },
};

export default function TemplatesPage() {
  const router = useRouter();
  // Fetch the full catalog once; filter client-side so chip switches are instant.
  const { data: templates, isLoading } = useTemplates();
  const createFromTemplate = useCreateTaskFromTemplate();

  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState("All");
  const [selected, setSelected] = React.useState<Template | null>(null);
  const [launchingSlug, setLaunchingSlug] = React.useState<string | null>(null);

  const all = templates ?? [];

  const featured = React.useMemo(
    () => all.find((t) => t.slug === "job-application-tracker") ?? all[0] ?? null,
    [all]
  );

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return all.filter((t) => {
      // Category filter.
      if (category === "Popular" && !t.popular) return false;
      if (category === "New") {
        // Treat the four most recently created templates as "new".
        // (created_at is ISO; newest first when sorted descending.)
      }
      if (
        category !== "All" &&
        category !== "Popular" &&
        category !== "New" &&
        t.category !== category
      ) {
        return false;
      }
      // Search filter.
      if (q) {
        const haystack = `${t.title} ${t.description} ${t.tags.join(" ")} ${t.category}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [all, category, query]);

  // For "New", show the 4 newest by created_at.
  const display = React.useMemo(() => {
    if (category !== "New") return filtered;
    return [...filtered]
      .sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at))
      .slice(0, 4);
  }, [filtered, category]);

  const launch = async (template: Template, inputs: Record<string, string> = {}) => {
    setLaunchingSlug(template.slug);
    try {
      const task = await createFromTemplate.mutateAsync({
        slug: template.slug,
        inputs,
        auto_run: true,
      });
      toast.success(`Launched “${template.title}”`, {
        description: "Opening the live execution view…",
      });
      router.push(`/tasks/${task.id}`);
    } catch (err) {
      toast.error("Could not launch template", {
        description: err instanceof Error ? err.message : "Please try again.",
      });
      setLaunchingSlug(null);
    }
  };

  const FeaturedIcon = featured
    ? TEMPLATE_ICONS[featured.slug] ?? TEMPLATE_ICONS[featured.category] ?? DEFAULT_TEMPLATE_ICON
    : DEFAULT_TEMPLATE_ICON;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Templates"
        description="Launch a proven automation in one click — pick a template, tweak the inputs, and go."
      />

      {/* Featured banner */}
      {featured && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
        >
          <GlassCard
            panel
            glow
            className="relative overflow-hidden p-6 sm:p-7"
          >
            <div
              aria-hidden
              className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-gradient-to-br from-violet-500 to-blue-500 opacity-20 blur-3xl"
            />
            <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl gradient-primary text-white shadow-lg shadow-violet-500/30">
                  <FeaturedIcon className="h-7 w-7" />
                </div>
                <div className="space-y-1.5">
                  <Badge variant="default" className="gap-1">
                    <Sparkles className="h-3 w-3" />
                    Featured Template
                  </Badge>
                  <h2 className="text-xl font-bold text-foreground">{featured.title}</h2>
                  <p className="max-w-xl text-sm text-muted-foreground">
                    {featured.description}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Button variant="outline" onClick={() => setSelected(featured)}>
                  Preview
                </Button>
                <Button
                  variant="gradient"
                  disabled={launchingSlug === featured.slug}
                  onClick={() => launch(featured)}
                >
                  Use Template
                  <ArrowRight />
                </Button>
              </div>
            </div>
          </GlassCard>
        </motion.div>
      )}

      {/* Search + chips */}
      <div className="space-y-3">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search templates…"
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={cn(
                "rounded-full border px-3 py-1 text-sm font-medium transition-colors",
                category === cat
                  ? "border-transparent gradient-primary text-white shadow-sm shadow-violet-500/25"
                  : "border-border bg-secondary/40 text-muted-foreground hover:bg-secondary/70 hover:text-foreground"
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid + detail panel */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_400px]">
        <div>
          {isLoading && all.length === 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-60 rounded-2xl" />
              ))}
            </div>
          ) : display.length === 0 ? (
            <EmptyState
              icon={LayoutTemplate}
              title="No templates found"
              description="Try a different search term or category."
              action={
                <Button
                  variant="outline"
                  onClick={() => {
                    setQuery("");
                    setCategory("All");
                  }}
                >
                  Clear filters
                </Button>
              }
            />
          ) : (
            <motion.div
              key={`${category}-${query}`}
              variants={stagger}
              initial="hidden"
              animate="show"
              className="grid grid-cols-1 gap-4 sm:grid-cols-2"
            >
              {display.map((template) => (
                <motion.div key={template.id} variants={item}>
                  <TemplateCard
                    template={template}
                    selected={selected?.id === template.id}
                    onSelect={setSelected}
                    onUse={(t) => launch(t)}
                    launching={launchingSlug === template.slug}
                  />
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>

        <div className="hidden xl:block">
          <div className="sticky top-6 h-[calc(100vh-9rem)]">
            <TemplateDetail
              template={selected}
              onClose={() => setSelected(null)}
              onUse={(t, inputs) => launch(t, inputs)}
              launching={!!selected && launchingSlug === selected.slug}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
