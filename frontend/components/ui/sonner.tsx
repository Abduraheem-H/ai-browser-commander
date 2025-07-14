"use client";

import { Toaster as Sonner, type ToasterProps } from "sonner";

/**
 * Toaster pre-configured for the app's dark, glassy theme.
 * Used in app/providers.tsx. Forced to dark to match the platform.
 */
const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="dark"
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:glass-card group-[.toaster]:text-foreground group-[.toaster]:border-white/10 group-[.toaster]:shadow-lg",
          description: "group-[.toast]:text-muted-foreground",
          actionButton:
            "group-[.toast]:gradient-primary group-[.toast]:text-white",
          cancelButton:
            "group-[.toast]:bg-secondary group-[.toast]:text-secondary-foreground",
          success: "group-[.toaster]:text-emerald-300",
          error: "group-[.toaster]:text-red-300",
          warning: "group-[.toaster]:text-amber-300",
          info: "group-[.toaster]:text-blue-300",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
