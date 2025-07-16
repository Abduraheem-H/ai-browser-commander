"use client";

/**
 * hooks/use-webhooks.ts — webhook list query + create/delete mutations.
 *
 * The list falls back to a small set of mock webhooks on error so the Bots &
 * Webhooks page always shows something. Mutations invalidate the list on success.
 */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api, API_BASE, type WebhookCreatePayload } from "@/lib/api";
import type { Webhook } from "@/types";

const mockWebhooks: Webhook[] = [
  {
    id: "40000000-0000-4000-8000-000000000001",
    user_id: "00000000-0000-4000-8000-000000000001",
    name: "Telegram Job Alerts",
    target_type: "telegram",
    token: "demo-telegram-token-7f3a9c2e",
    active: true,
    default_prompt: "Search LinkedIn for new React Developer jobs in Germany and report Easy Apply roles.",
    default_target_url: "https://www.linkedin.com/jobs",
    created_at: new Date(Date.now() - 6 * 86_400_000).toISOString(),
    last_triggered: new Date(Date.now() - 2 * 3_600_000).toISOString(),
    trigger_count: 47,
    trigger_url: `${API_BASE}/api/webhooks/run-task?token=demo-telegram-token-7f3a9c2e`,
  },
  {
    id: "40000000-0000-4000-8000-000000000002",
    user_id: "00000000-0000-4000-8000-000000000001",
    name: "Price Drop Watcher",
    target_type: "generic",
    token: "demo-generic-token-b81d4f60",
    active: true,
    default_prompt: "Check the iPhone 15 Pro Max price across stores and alert on any drop.",
    default_target_url: "https://www.amazon.com",
    created_at: new Date(Date.now() - 3 * 86_400_000).toISOString(),
    last_triggered: null,
    trigger_count: 0,
    trigger_url: `${API_BASE}/api/webhooks/run-task?token=demo-generic-token-b81d4f60`,
  },
];

export function useWebhooks() {
  return useQuery<Webhook[]>({
    queryKey: ["webhooks"],
    queryFn: async () => {
      try {
        return await api.webhooks.list();
      } catch {
        return mockWebhooks;
      }
    },
    placeholderData: mockWebhooks,
  });
}

export function useCreateWebhook() {
  const qc = useQueryClient();
  return useMutation<Webhook, Error, WebhookCreatePayload>({
    mutationFn: async (payload) => api.webhooks.create(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["webhooks"] });
    },
  });
}

export function useDeleteWebhook() {
  const qc = useQueryClient();
  return useMutation<{ ok: boolean }, Error, string>({
    mutationFn: async (id) => api.webhooks.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["webhooks"] });
    },
  });
}
