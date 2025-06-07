"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

/**
 * Root entry point. Immediately redirects to /dashboard. The (app) layout
 * owns the auth guard and will bounce unauthenticated users to /login.
 *
 * A lightweight inline loader is rendered while the redirect happens so this
 * page has zero cross-slice import dependencies and is always runnable.
 */
export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/dashboard");
  }, [router]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4">
      <div className="relative">
        <div className="absolute inset-0 -z-10 animate-pulse-glow rounded-full" />
        <Loader2 className="h-8 w-8 animate-spin text-violet-400" />
      </div>
      <p className="text-sm text-muted-foreground">
        Loading <span className="gradient-text font-semibold">AI Browser Commander</span>…
      </p>
    </div>
  );
}
