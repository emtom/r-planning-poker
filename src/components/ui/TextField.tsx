import { useId, type InputHTMLAttributes, type Ref } from "react";

import { cn } from "@/lib/cn";

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  /** Helper text shown below the input. */
  hint?: string;
  /** Validation message. Marks the input invalid when set. */
  error?: string | null;
  ref?: Ref<HTMLInputElement>;
}

/** A labelled text input with optional hint and error message. */
export function TextField({
  label,
  hint,
  error,
  id,
  className,
  ...props
}: TextFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={inputId} className="text-sm font-medium text-foreground">
        {label}
      </label>
      <input
        id={inputId}
        aria-describedby={describedBy}
        aria-invalid={error ? true : undefined}
        className={cn(
          "h-12 w-full rounded-control border border-border bg-surface px-4 text-base text-foreground",
          "transition-colors placeholder:text-muted-foreground/70",
          "focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none",
          error && "border-danger",
          className,
        )}
        {...props}
      />
      {error ? (
        <p id={errorId} className="text-sm font-medium text-danger">
          {error}
        </p>
      ) : null}
      {hint ? (
        <p id={hintId} className="text-xs text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
