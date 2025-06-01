"use client";

/**
 * (app) route-group layout — the AUTH GUARD for every authenticated page.
 *
 * Behaviour:
 *  - While the persisted auth store has not rehydrated yet, render a full-page
 *    loader (we cannot trust `token` until hydration completes, otherwise we'd
 *    flash the login screen for already-signed-in users).
 *  - Once hydrated, if there is no token, replace the route with /login.
 *  - When authenticated, refresh the current user (loadMe) and render the
 *    persistent <AppShell> around the page content.
 */

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";

import { useAuthStore } from "@/stores/auth-store";
import { AppShell } from "@/components/layout/app-shell";
import { PageLoader } from "@/components/shared/loading";

export default function AppLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const hydrated = useAuthStore((s) => s.hydrated);
  const token = useAuthStore((s) => s.token);
  const loadMe = useAuthStore((s) => s.loadMe);

  // Bounce unauthenticated visitors once the store has rehydrated.
  useEffect(() => {
    if (hydrated && !token) {
      router.replace("/login");
    }
  }, [hydrated, token, router]);

  // Refresh the profile from the backend when authenticated.
  useEffect(() => {
    if (hydrated && token) {
      loadMe();
    }
  }, [hydrated, token, loadMe]);

  // Wait for hydration, or while redirecting an unauthenticated visitor.
  if (!hydrated || !token) {
    return <PageLoader />;
  }

  return <AppShell>{children}</AppShell>;
}
