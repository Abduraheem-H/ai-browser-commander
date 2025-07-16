/**
 * stores/auth-store.ts — authentication state (zustand + persist).
 *
 * Persists only `{ token, user }` to localStorage under "abc-auth". Exposes
 * login / register / logout / loadMe actions that talk to the REST API, plus a
 * `hydrated` flag the (app) layout uses to avoid flashing the login screen
 * before the persisted token has been rehydrated.
 */

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

import { api, ApiError } from "@/lib/api";
import type { User } from "@/types";

interface AuthState {
  user: User | null;
  token: string | null;
  /** True once persisted state has finished rehydrating from storage. */
  hydrated: boolean;

  login: (email: string, password: string) => Promise<User>;
  register: (email: string, password: string, full_name: string) => Promise<User>;
  logout: () => void;
  loadMe: () => Promise<User | null>;
  setHydrated: (value: boolean) => void;
  /** Convenience: whether a token is present. */
  isAuthenticated: () => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      hydrated: false,

      async login(email, password) {
        const res = await api.auth.login(email, password);
        set({ token: res.access_token, user: res.user });
        return res.user;
      },

      async register(email, password, full_name) {
        const res = await api.auth.register(email, password, full_name);
        set({ token: res.access_token, user: res.user });
        return res.user;
      },

      logout() {
        set({ token: null, user: null });
      },

      async loadMe() {
        const token = get().token;
        if (!token) return null;
        try {
          const user = await api.auth.me();
          set({ user });
          return user;
        } catch (err) {
          // An expired / invalid token returns 401 — clear it.
          if (err instanceof ApiError && err.status === 401) {
            set({ token: null, user: null });
          }
          return null;
        }
      },

      setHydrated(value) {
        set({ hydrated: value });
      },

      isAuthenticated() {
        return !!get().token;
      },
    }),
    {
      name: "abc-auth",
      storage: createJSONStorage(() => localStorage),
      // Persist only credentials, never the derived/transient flags.
      partialize: (state) => ({ token: state.token, user: state.user }),
      onRehydrateStorage: () => (state) => {
        // Runs after rehydration completes (state may be undefined on error).
        state?.setHydrated(true);
      },
    }
  )
);
