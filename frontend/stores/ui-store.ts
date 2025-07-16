/**
 * stores/ui-store.ts — small UI-state store (sidebar collapse).
 *
 * Persisted so the sidebar stays collapsed/expanded across reloads.
 */

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export interface UIState {
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  setSidebar: (value: boolean) => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set, get) => ({
      sidebarCollapsed: false,
      toggleSidebar: () => set({ sidebarCollapsed: !get().sidebarCollapsed }),
      setSidebar: (value: boolean) => set({ sidebarCollapsed: value }),
    }),
    {
      name: "abc-ui",
      storage: createJSONStorage(() => localStorage),
    }
  )
);

/**
 * Alias export — some components import `useUiStore` (lowercase "i").
 * Kept in sync with the canonical `useUIStore` so either import works.
 */
export const useUiStore = useUIStore;
