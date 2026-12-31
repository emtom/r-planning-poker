import type { HTMLAttributes, Ref } from "react";

import { cn } from "@/lib/cn";

interface SurfaceProps extends HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement>;
}

/**
 * A rounded, elevated tile that follows the design system's roundness.
 * Padding is fixed at the standard 1.5rem (p-6) so that controls using
 * `rounded-control` stay concentric with the tile's corners.
 */
export function Surface({ className, ...props }: SurfaceProps) {
  return (
    <div
      className={cn(
        "rounded-tile border border-border bg-surface/80 p-6 shadow-xl shadow-primary/5 backdrop-blur-sm",
        className,
      )}
      {...props}
    />
  );
}
