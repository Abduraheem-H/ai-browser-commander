"use client";

/**
 * hooks/use-api-keys.ts — API-key list query + create/delete mutations.
 *
 * The list falls back to a couple of mock keys on error. The create mutation
 * returns the plaintext key once (the Settings page reveals it in a dialog).
 */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api, type ApiKeyCreatePayload } from "@/lib/api";
import type { ApiKey, ApiKeyCreated } from "@/types";

const mockApiKeys: ApiKey[] = [
  {
    id: "50000000-0000-4000-8000-000000000001",
    name: "Production CI",
    masked: "abc_7f3a...c2e9",
    key_prefix: "abc_7f3a9c",
    scopes: ["tasks:read", "tasks:write"],
    created_at: new Date(Date.now() - 30 * 86_400_000).toISOString(),
    last_used: new Date(Date.now() - 4 * 3_600_000).toISOString(),
    active: true,
  },
  {
    id: "50000000-0000-4000-8000-000000000002",
    name: "Zapier Integration",
    masked: "abc_b81d...4f60",
    key_prefix: "abc_b81d4f",
    scopes: ["tasks:write"],
    created_at: new Date(Date.now() - 12 * 86_400_000).toISOString(),
    last_used: null,
    active: true,
  },
];

export function useApiKeys() {
  return useQuery<ApiKey[]>({
    queryKey: ["api-keys"],
    queryFn: async () => {
      try {
        return await api.apikeys.list();
      } catch {
        return mockApiKeys;
      }
    },
    placeholderData: mockApiKeys,
  });
}

export function useCreateApiKey() {
  const qc = useQueryClient();
  return useMutation<ApiKeyCreated, Error, ApiKeyCreatePayload>({
    mutationFn: async (payload) => api.apikeys.create(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["api-keys"] });
    },
  });
}

export function useDeleteApiKey() {
  const qc = useQueryClient();
  return useMutation<{ ok: boolean }, Error, string>({
    mutationFn: async (id) => api.apikeys.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["api-keys"] });
    },
  });
}
