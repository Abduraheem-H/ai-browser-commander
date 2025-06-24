import * as React from "react";

import { cn } from "@/lib/utils";
import { STATUS_STYLES } from "@/lib/constants";
import type { TaskStatus } from "@/types";

export interface StatusBadgeProps {
  status: TaskStatus;
  /** Show the leading pulse/dot. Defaults to true. */
  showDot?: boolean;
  className?: string;
}

/**
 * Task status pill driven by the pinned STATUS_STYLES map from "@/lib/constants".
 */
export function StatusBadge({
  status,
  showDot = true,
  className,
}: StatusBadgeProps) {
  const style = STATUS_STYLES[status] ?? STATUS_STYLES.pending;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium",
        style.className,
        className
      )}
    >
      {showDot && (
        <span className={cn("h-1.5 w-1.5 rounded-full", style.dot)} />
      )}
      {style.label}
    </span>
  );
}
