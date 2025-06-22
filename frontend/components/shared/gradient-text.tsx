import * as React from "react";

import { cn } from "@/lib/utils";

export interface GradientTextProps
  extends React.HTMLAttributes<HTMLSpanElement> {
  as?: React.ElementType;
}

/**
 * Renders text with the pinned `.gradient-text` neon gradient. Defaults to a
 * <span> but can render as any element via `as` (e.g. `as="h1"`).
 */
export function GradientText({
  className,
  as: Comp = "span",
  children,
  ...props
}: GradientTextProps) {
  return (
    <Comp className={cn("gradient-text", className)} {...props}>
      {children}
    </Comp>
  );
}
