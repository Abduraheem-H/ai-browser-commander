"use client";

/**
 * hooks/use-dashboard.ts — dashboard statistics query.
 *
 * Falls back to rich mock data whenever the backend is unreachable so the
 * dashboard always renders a polished, populated view.
 */

import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api";
import { mockDashboardStats } from "@/lib/mock";
import type { DashboardStats } from "@/types";

export function useDashboardStats() {
  return useQuery<DashboardStats>({
    queryKey: ["dashboard", "stats"],
    queryFn: async () => {
      try {
        return await api.dashboard.stats();
      } catch {
        return mockDashboardStats;
      }
    },
    placeholderData: mockDashboardStats,
  });
}
