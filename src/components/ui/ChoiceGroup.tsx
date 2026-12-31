import { useId, type ReactNode } from "react";

import { cn } from "@/lib/cn";

export interface ChoiceOption<T extends string> {
  value: T;
  label: string;
  /** Secondary line under the label. */
  description?: ReactNode;
  icon?: ReactNode;
}

interface ChoiceGroupProps<T extends string> {
  legend: string;
  value: T;
  options: readonly ChoiceOption<T>[];
  onChange: (value: T) => void;
  /** Number of columns from the `sm` breakpoint up. One column below it. */
  columns?: 2 | 3;
}

const columnClasses = {
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-3",
} as const;

/**
 * A single-choice group built on native radio inputs, so keyboard and
 * screen reader support come from the browser.
 */
export function ChoiceGroup<T extends string>({
  legend,
  value,
  options,
  onChange,
  columns = 2,
}: ChoiceGroupProps<T>) {
  const name = useId();

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-sm font-medium text-foreground">
        {legend}
      </legend>
      <div className={cn("grid grid-cols-1 gap-2", columnClasses[columns])}>
        {options.map((option) => (
          <label
            key={option.value}
            className={cn(
              "flex cursor-pointer items-start gap-3 rounded-control border border-border bg-surface px-4 py-3",
              "transition-colors hover:bg-surface-muted",
              "has-checked:border-primary has-checked:bg-primary/8",
              "has-focus-visible:ring-3 has-focus-visible:ring-ring",
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={option.value === value}
              onChange={() => {
                onChange(option.value);
              }}
              className="sr-only"
            />
            {option.icon ? (
              <span className="mt-0.5 shrink-0 text-primary">
                {option.icon}
              </span>
            ) : null}
            <span className="flex min-w-0 flex-col gap-0.5">
              <span className="text-sm font-semibold text-foreground">
                {option.label}
              </span>
              {option.description ? (
                <span className="text-xs text-muted-foreground">
                  {option.description}
                </span>
              ) : null}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
