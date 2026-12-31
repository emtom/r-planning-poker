import { cn } from "@/lib/cn";

interface LogoProps {
  className?: string;
  /** Hide the wordmark and show only the mark. */
  iconOnly?: boolean;
  /** Hide the wordmark below the `sm` breakpoint to save header space. */
  collapseOnMobile?: boolean;
}

/** Planning Poker brand mark: a friendly fanned card stack. */
export function Logo({
  className,
  iconOnly = false,
  collapseOnMobile = false,
}: LogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span className="grid size-9 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/30">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
          <rect
            x="4"
            y="6"
            width="10"
            height="14"
            rx="2.5"
            transform="rotate(-10 9 13)"
            fill="currentColor"
            opacity="0.55"
          />
          <rect
            x="10"
            y="4"
            width="10"
            height="14"
            rx="2.5"
            transform="rotate(8 15 11)"
            fill="currentColor"
          />
        </svg>
      </span>
      {iconOnly ? null : (
        <span
          className={cn(
            "text-lg font-bold tracking-tight text-foreground",
            collapseOnMobile && "max-sm:hidden",
          )}
        >
          Planning Poker
        </span>
      )}
    </span>
  );
}
