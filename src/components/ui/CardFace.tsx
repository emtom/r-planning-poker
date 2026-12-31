import { isSpecialCard, type Card } from "@/domain/decks";
import { cn } from "@/lib/cn";

type CardSize = "sm" | "md";

interface CardFaceProps {
  value?: Card;
  /** Show the patterned back instead of the value (vote cast, not yet revealed). */
  faceDown?: boolean;
  /** Render an empty placeholder slot (no vote yet). */
  empty?: boolean;
  /** Emphasize as the active selection. */
  selected?: boolean;
  size?: CardSize;
  className?: string;
}

const sizes: Record<CardSize, string> = {
  sm: "h-16 w-12 text-lg",
  md: "h-24 w-16 text-2xl",
};

/**
 * The shared playing-card visual. Three mutually exclusive modes:
 * empty placeholder, face-down back, or a face-up value.
 */
export function CardFace({
  value,
  faceDown = false,
  empty = false,
  selected = false,
  size = "md",
  className,
}: CardFaceProps) {
  const base = cn(
    "grid place-items-center rounded-2xl border font-bold transition-all duration-200",
    sizes[size],
    className,
  );

  if (empty) {
    return (
      <span
        className={cn(
          base,
          "border-2 border-dashed border-border/80 bg-surface-muted/40 text-muted-foreground/40",
        )}
      >
        <span className="size-1.5 rounded-full bg-current" />
      </span>
    );
  }

  if (faceDown) {
    return (
      <span
        className={cn(
          base,
          "border-transparent bg-linear-to-br from-primary to-accent shadow-md shadow-primary/25",
        )}
      >
        <span className="size-5 rounded-full border-2 border-white/60" />
      </span>
    );
  }

  return (
    <span
      className={cn(
        base,
        selected
          ? "-translate-y-1 border-primary bg-primary text-primary-foreground shadow-lg shadow-primary/30"
          : "border-border bg-surface text-foreground shadow-sm",
        value && isSpecialCard(value) && !selected && "text-accent",
      )}
    >
      {value}
    </span>
  );
}
