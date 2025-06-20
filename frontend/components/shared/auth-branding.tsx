"use client";

/**
 * Shared branding panel used by both the login and register screens.
 *
 * Lives in `components/` (not inside an `app/` page file) because Next.js App
 * Router page modules may only export a `default` component plus a fixed set of
 * special exports — exporting an extra named component from a page is a build
 * error.
 */

import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";

import { Logo } from "@/components/shared/logo";

const FEATURES = [
  "Describe a goal in plain English — the agent does the browsing",
  "Watch every step live: reasoning, screenshots & extracted data",
  "Export results to CSV, Excel or JSON in one click",
  "Trigger automations via webhooks, schedules or the API",
];

export function BrandingPanel() {
  return (
    <div className="relative hidden overflow-hidden border-r border-white/[0.06] lg:flex">
      {/* Animated glows */}
      <div className="pointer-events-none absolute inset-0">
        <motion.div
          className="absolute -left-24 top-10 h-80 w-80 rounded-full bg-violet-600/30 blur-3xl"
          animate={{ y: [0, 24, 0], opacity: [0.5, 0.8, 0.5] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute -right-16 bottom-10 h-72 w-72 rounded-full bg-blue-600/30 blur-3xl"
          animate={{ y: [0, -28, 0], opacity: [0.4, 0.7, 0.4] }}
          transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
        />
        <div
          className="absolute inset-0 opacity-[0.4]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)",
            backgroundSize: "44px 44px",
          }}
        />
      </div>

      <div className="relative z-10 flex flex-1 flex-col justify-between p-12">
        <Logo />

        <div className="max-w-md">
          <motion.h2
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-balance text-4xl font-bold leading-tight tracking-tight text-foreground"
          >
            Describe your goal.{" "}
            <span className="gradient-text">Watch AI browse</span> &amp; get it
            done.
          </motion.h2>
          <p className="mt-4 text-base text-muted-foreground">
            A premium command center for autonomous browser agents — plan, run
            and monitor automations from one beautiful console.
          </p>

          <ul className="mt-8 space-y-3">
            {FEATURES.map((feature, i) => (
              <motion.li
                key={feature}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: 0.15 + i * 0.08 }}
                className="flex items-start gap-3 text-sm text-foreground/90"
              >
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-violet-400" />
                <span>{feature}</span>
              </motion.li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()} AI Browser Commander. Built for operators.
        </p>
      </div>
    </div>
  );
}
