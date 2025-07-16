"use client";

/**
 * hooks/use-agents.ts — agent catalog queries (list + single).
 *
 * Both queries fall back to the seed-matching mock agents on error.
 */

import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api";
import { mockAgents } from "@/lib/mock";
import type { Agent } from "@/types";

export function useAgents() {
  return useQuery<Agent[]>({
    queryKey: ["agents"],
    queryFn: async () => {
      try {
        const agents = await api.agents.list();
        return agents.length ? agents : mockAgents;
      } catch {
        return mockAgents;
      }
    },
    placeholderData: mockAgents,
  });
}

export function useAgent(slug: string | undefined) {
  return useQuery<Agent | null>({
    queryKey: ["agents", slug],
    enabled: !!slug,
    queryFn: async () => {
      try {
        return await api.agents.get(slug as string);
      } catch {
        return mockAgents.find((a) => a.slug === slug) ?? null;
      }
    },
  });
}
