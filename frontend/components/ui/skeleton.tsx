import * as React from "react";

import { cn } from "@/lib/utils";

function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-xl bg-secondary/50",
        className
      )}
      {...props}
    >
      {/* Shimmer sweep — `.animate-shimmer` (globals.css) supplies the moving
          gradient + animation; pinned to an absolute overlay so it sweeps
          across the skeleton surface. */}
      <span className="absolute inset-0 animate-shimmer" />
    </div>
  );
}

export { Skeleton };
