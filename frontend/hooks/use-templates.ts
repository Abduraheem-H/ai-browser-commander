"use client";

/**
 * hooks/use-templates.ts — template catalog queries (list + single) and the
 * "create task from template" mutation.
 *
 * Queries fall back to the seed-matching mock templates on error. The mutation
 * falls back to a mock task derived from the template so the UI can still
 * navigate to a live (simulated) execution page when the backend is offline.
 */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api";
import { mockTemplates } from "@/lib/mock";
import type { Task, Template } from "@/types";

function filterByCategory(templates: Template[], category?: string): Template[] {
  if (!category || category === "All") return templates;
  if (category === "Popular") return templates.filter((t) => t.popular);
  return templates.filter((t) => t.category === category);
}

export function useTemplates(category?: string) {
  return useQuery<Template[]>({
    queryKey: ["templates", category ?? "all"],
    queryFn: async () => {
      try {
        const templates = await api.templates.list(category);
        return templates.length ? templates : filterByCategory(mockTemplates, category);
      } catch {
        return filterByCategory(mockTemplates, category);
      }
    },
    placeholderData: filterByCategory(mockTemplates, category),
  });
}

export function useTemplate(slug: string | undefined) {
  return useQuery<Template | null>({
    queryKey: ["templates", "single", slug],
    enabled: !!slug,
    queryFn: async () => {
      try {
        return await api.templates.get(slug as string);
      } catch {
        return mockTemplates.find((t) => t.slug === slug) ?? null;
      }
    },
  });
}

export interface CreateTaskFromTemplateVars {
  slug: string;
  inputs?: Record<string, unknown>;
  auto_run?: boolean;
}

export function useCreateTaskFromTemplate() {
  const qc = useQueryClient();
  return useMutation<Task, Error, CreateTaskFromTemplateVars>({
    mutationFn: async ({ slug, inputs = {}, auto_run = true }) => {
      return api.templates.createTask(slug, inputs, auto_run);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tasks"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}
