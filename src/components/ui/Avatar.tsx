import { cn } from "@/lib/cn";

type AvatarSize = "sm" | "md";

interface AvatarProps {
  name: string;
  /** Stable seed (usually the participant id) used to pick a color. */
  seed: string;
  size?: AvatarSize;
  /** Draw a ring to highlight the current participant. */
  highlighted?: boolean;
  className?: string;
}

/** Friendly, saturated palette. The seed picks a color deterministically. */
const PALETTE = [
  "bg-rose-500",
  "bg-amber-600",
  "bg-emerald-600",
  "bg-sky-600",
  "bg-violet-500",
  "bg-fuchsia-600",
  "bg-teal-600",
  "bg-orange-600",
] as const;

const sizes: Record<AvatarSize, string> = {
  sm: "size-8 text-xs",
  md: "size-11 text-sm",
};

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts.at(0) ?? "";
  const last = parts.at(-1) ?? "";
  if (parts.length === 0) return "?";
  if (parts.length === 1) return first.slice(0, 2).toUpperCase();
  return (first.charAt(0) + last.charAt(0)).toUpperCase();
}

function colorFor(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }
  return PALETTE[Math.abs(hash) % PALETTE.length] ?? PALETTE[0];
}

export function Avatar({
  name,
  seed,
  size = "md",
  highlighted = false,
  className,
}: AvatarProps) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid shrink-0 place-items-center rounded-full font-bold text-white shadow-sm select-none",
        sizes[size],
        colorFor(seed),
        highlighted && "ring-2 ring-primary ring-offset-2 ring-offset-surface",
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}
