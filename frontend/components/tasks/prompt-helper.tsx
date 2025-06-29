"use client";

/**
 * components/tasks/prompt-helper.tsx
 *
 * The "Prompt Helper" panel on the New Task builder. Offers example prompt
 * chips grouped by category (All / Jobs / E-commerce / Data / Social / Lead
 * Gen). Clicking a chip fills the prompt textarea (and optionally a suggested
 * target URL + agent type) via the `onPick` callback.
 */

import * as React from "react";
import { Sparkles, Wand2 } from "lucide-react";

import { cn } from "@/lib/utils";

export interface PromptExample {
  label: string;
  prompt: string;
  category: string;
  target_url?: string;
  agent_type?: string;
}

export const PROMPT_CATEGORIES = [
  "All",
  "Jobs",
  "E-commerce",
  "Data",
  "Social",
  "Lead Gen",
] as const;

export const PROMPT_EXAMPLES: PromptExample[] = [
  {
    label: "Find React jobs in Germany",
    category: "Jobs",
    agent_type: "browser",
    target_url: "https://www.linkedin.com/jobs",
    prompt:
      "Search LinkedIn for React Developer jobs in Germany. Collect the job title, company, location, salary, and Easy Apply status for the top 20 listings.",
  },
  {
    label: "Track remote PM roles",
    category: "Jobs",
    agent_type: "browser",
    target_url: "https://www.linkedin.com/jobs",
    prompt:
      "Find remote Product Manager roles posted in the last week, capturing company, location, seniority, and salary range.",
  },
  {
    label: "Compare iPhone prices",
    category: "E-commerce",
    agent_type: "monitoring",
    target_url: "https://www.google.com/shopping",
    prompt:
      "Compare the iPhone 15 Pro Max price across Amazon, Best Buy, and Apple, and report the cheapest in-stock option.",
  },
  {
    label: "Monitor a product's stock",
    category: "E-commerce",
    agent_type: "monitoring",
    target_url: "https://www.amazon.com",
    prompt:
      "Track the price and stock availability of the target product and report any changes since the last check.",
  },
  {
    label: "Extract Google results",
    category: "Data",
    agent_type: "extraction",
    target_url: "https://www.google.com/search",
    prompt:
      "Search Google for 'best AI browser automation tools 2026' and extract the top 10 organic results with title, URL, and snippet.",
  },
  {
    label: "Scrape a directory table",
    category: "Data",
    agent_type: "extraction",
    target_url: "https://example.com/listings",
    prompt:
      "Open the target directory, paginate through all pages, and extract every listing into a clean structured table.",
  },
  {
    label: "Summarize Product Hunt",
    category: "Social",
    agent_type: "research",
    target_url: "https://www.producthunt.com",
    prompt:
      "Open Product Hunt, find the top AI tools launched this week, and summarize what each one does in one line.",
  },
  {
    label: "Round up trending threads",
    category: "Social",
    agent_type: "research",
    target_url: "https://news.ycombinator.com",
    prompt:
      "Find the top trending discussions about AI agents today and summarize the key takeaways with links.",
  },
  {
    label: "Find SaaS founders",
    category: "Lead Gen",
    agent_type: "extraction",
    target_url: "https://www.crunchbase.com",
    prompt:
      "Find SaaS startup founders matching my ICP and collect their name, company, email, and source for outreach.",
  },
  {
    label: "Extract team emails",
    category: "Lead Gen",
    agent_type: "extraction",
    target_url: "https://example.com/team",
    prompt:
      "Crawl the target website and extract all publicly available email addresses along with the page they were found on.",
  },
];

export interface PromptHelperProps {
  onPick: (example: PromptExample) => void;
  className?: string;
}

export function PromptHelper({ onPick, className }: PromptHelperProps) {
  const [category, setCategory] = React.useState<string>("All");

  const filtered =
    category === "All"
      ? PROMPT_EXAMPLES
      : PROMPT_EXAMPLES.filter((e) => e.category === category);

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex items-center gap-2 text-sm font-medium text-foreground">
        <Wand2 className="h-4 w-4 text-violet-300" />
        Prompt Helper
      </div>

      {/* Category filter chips */}
      <div className="flex flex-wrap gap-1.5">
        {PROMPT_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={cn(
              "rounded-full border px-2.5 py-1 text-xs font-medium transition-colors",
              category === cat
                ? "border-violet-400/50 bg-violet-500/20 text-violet-200"
                : "border-white/10 text-muted-foreground hover:border-white/20 hover:text-foreground"
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Example chips */}
      <div className="space-y-2">
        {filtered.map((example) => (
          <button
            key={example.label}
            type="button"
            onClick={() => onPick(example)}
            className="group flex w-full items-start gap-2.5 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5 text-left transition-all hover:border-violet-400/40 hover:bg-violet-500/[0.06]"
          >
            <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-violet-300/70 transition-colors group-hover:text-violet-300" />
            <div className="min-w-0">
              <p className="text-xs font-medium text-foreground">{example.label}</p>
              <p className="mt-0.5 line-clamp-2 text-[11px] text-muted-foreground">
                {example.prompt}
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

export default PromptHelper;
