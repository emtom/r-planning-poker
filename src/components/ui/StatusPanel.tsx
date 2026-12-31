import type { ReactNode } from "react";

import { Surface } from "@/components/ui/Surface";
import { SpinnerIcon } from "@/components/ui/icons";

interface StatusPanelProps {
  title: string;
  description?: string;
  /** Buttons or links under the text. */
  actions?: ReactNode;
}

/** A centered message for empty, error and not-found states. */
export function StatusPanel({ title, description, actions }: StatusPanelProps) {
  return (
    <Surface className="flex w-full max-w-md flex-col items-center gap-4 text-center">
      <h1 className="text-2xl font-bold tracking-tight text-foreground">
        {title}
      </h1>
      {description ? (
        <p className="text-pretty text-muted-foreground">{description}</p>
      ) : null}
      {actions ? (
        <div className="flex flex-wrap justify-center gap-3">{actions}</div>
      ) : null}
    </Surface>
  );
}

/** A spinner with an accessible label for loading states. */
export function LoadingIndicator({ label }: { label: string }) {
  return (
    <div
      role="status"
      className="flex items-center gap-3 text-muted-foreground"
    >
      <SpinnerIcon className="motion-safe:animate-spin" />
      <span>{label}</span>
    </div>
  );
}
