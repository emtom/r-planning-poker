import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "outline";
export type ButtonSize = "sm" | "md" | "lg" | "xl";

const base =
  "inline-flex items-center justify-center gap-2 rounded-control font-semibold " +
  "transition-[transform,background-color,color,box-shadow] duration-150 " +
  "motion-safe:active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 " +
  "focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring";

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:bg-primary-hover",
  secondary:
    "bg-surface text-foreground border border-border hover:bg-surface-muted",
  ghost: "text-muted-foreground hover:bg-surface-muted hover:text-foreground",
  outline:
    "bg-surface text-primary border-2 border-primary shadow-md shadow-primary/10 hover:bg-surface-muted",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-9 px-3 text-sm",
  md: "h-11 px-5 text-sm",
  lg: "h-13 px-7 text-base",
  xl: "h-20 px-8 text-base",
};

interface ButtonStyleOptions {
  variant: ButtonVariant;
  size: ButtonSize;
  className?: string | undefined;
}

/** Shared by `Button` and `ButtonLink`, so both look the same. */
export function buttonClasses({
  variant,
  size,
  className,
}: ButtonStyleOptions): string {
  return cn(base, variants[variant], sizes[size], className);
}
