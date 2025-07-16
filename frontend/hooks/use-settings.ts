"use client";

/**
 * hooks/use-settings.ts — app settings query + update mutation.
 *
 * Settings fall back to the demo user's defaults on error. Updating settings
 * also patches the persisted user in the auth store so provider/theme changes
 * are reflected immediately across the app.
 */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api, type AppSettings, type SettingsUpdatePayload } from "@/lib/api";
import { useAuthStore } from "@/stores/auth-store";

const fallbackSettings: AppSettings = {
  browser_provider: "demo",
  theme: "dark",
  notify_email: true,
  app_name: "AI Browser Commander",
};

export function useSettings() {
  return useQuery<AppSettings>({
    queryKey: ["settings"],
    queryFn: async () => {
      try {
        return await api.settings.get();
      } catch {
        return fallbackSettings;
      }
    },
    placeholderData: fallbackSettings,
  });
}

export function useUpdateSettings() {
  const qc = useQueryClient();
  return useMutation<AppSettings, Error, SettingsUpdatePayload>({
    mutationFn: async (payload) => api.settings.update(payload),
    onSuccess: (data) => {
      qc.setQueryData(["settings"], data);
      // Keep the persisted user in sync so the rest of the UI reflects changes.
      const user = useAuthStore.getState().user;
      if (user) {
        useAuthStore.setState({
          user: {
            ...user,
            browser_provider: data.browser_provider,
            theme: data.theme,
            notify_email: data.notify_email,
          },
        });
      }
    },
  });
}
