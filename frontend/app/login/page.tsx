"use client";

/**
 * Login — premium split-screen auth.
 *
 *  - LEFT: branding panel (Logo, tagline, feature checklist, animated glow).
 *  - RIGHT: glass form card with email + password, a gradient "Sign in" button
 *    and a prominent "Use demo account" button that fills the demo credentials
 *    (demo@aibrowser.dev / password123) and logs straight in.
 *
 * On success we push to /dashboard. Errors surface both inline and as a toast.
 */

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { ArrowRight, Loader2, Lock, Mail, Sparkles } from "lucide-react";

import { useAuthStore } from "@/stores/auth-store";
import { Logo } from "@/components/shared/logo";
import { BrandingPanel } from "@/components/shared/auth-branding";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const DEMO_EMAIL = "demo@aibrowser.dev";
const DEMO_PASSWORD = "password123";

export default function LoginPage() {
  const router = useRouter();
  const login = useAuthStore((s) => s.login);
  const hydrated = useAuthStore((s) => s.hydrated);
  const token = useAuthStore((s) => s.token);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Already authenticated → skip the form.
  useEffect(() => {
    if (hydrated && token) {
      router.replace("/dashboard");
    }
  }, [hydrated, token, router]);

  async function signIn(withEmail: string, withPassword: string) {
    setLoading(true);
    setError(null);
    try {
      await login(withEmail, withPassword);
      toast.success("Signed in", { description: "Welcome back, Commander." });
      router.push("/dashboard");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unable to sign in. Try again.";
      setError(message);
      toast.error("Sign in failed", { description: message });
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !password) {
      setError("Please enter your email and password.");
      return;
    }
    void signIn(email, password);
  }

  function handleDemo() {
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);
    void signIn(DEMO_EMAIL, DEMO_PASSWORD);
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Branding panel */}
      <BrandingPanel />

      {/* Form card */}
      <div className="flex items-center justify-center px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="w-full max-w-md"
        >
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>

          <div className="glass-panel p-8">
            <div className="mb-6">
              <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                Sign in
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Welcome back to your AI command center.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@company.com"
                    className="pl-10"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <button
                    type="button"
                    className="text-xs text-violet-300 transition-colors hover:text-violet-200"
                    onClick={() =>
                      toast.info("Demo mode", {
                        description: "Use the demo account button to sign in.",
                      })
                    }
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="password"
                    type="password"
                    autoComplete="current-password"
                    placeholder="••••••••"
                    className="pl-10"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={loading}
                  />
                </div>
              </div>

              {error && (
                <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
                  {error}
                </p>
              )}

              <Button
                type="submit"
                variant="gradient"
                size="lg"
                className="w-full"
                disabled={loading}
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    Sign in
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </Button>
            </form>

            <div className="my-6 flex items-center gap-3">
              <span className="h-px flex-1 bg-white/[0.08]" />
              <span className="text-xs uppercase tracking-wider text-muted-foreground">
                or
              </span>
              <span className="h-px flex-1 bg-white/[0.08]" />
            </div>

            <Button
              type="button"
              variant="outline"
              size="lg"
              className="w-full border-violet-500/30 bg-violet-500/[0.06] text-violet-200 hover:bg-violet-500/[0.12] hover:text-violet-100"
              onClick={handleDemo}
              disabled={loading}
            >
              <Sparkles className="h-4 w-4" />
              Use demo account
            </Button>
            <p className="mt-2 text-center text-xs text-muted-foreground">
              {DEMO_EMAIL} · {DEMO_PASSWORD}
            </p>

            <p className="mt-6 text-center text-sm text-muted-foreground">
              Don&apos;t have an account?{" "}
              <Link
                href="/register"
                className="font-medium text-violet-300 transition-colors hover:text-violet-200"
              >
                Create one
              </Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
