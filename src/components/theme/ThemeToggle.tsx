import { cn } from "@/lib/cn";
import { MonitorIcon, MoonIcon, SunIcon } from "@/components/ui/icons";
import type { Theme } from "@/components/theme/theme-context";
import { useTheme } from "@/components/theme/useTheme";

const OPTIONS: readonly {
  value: Theme;
  label: string;
  Icon: typeof SunIcon;
}[] = [
  { value: "light", label: "Light", Icon: SunIcon },
  { value: "dark", label: "Dark", Icon: MoonIcon },
  { value: "system", label: "System", Icon: MonitorIcon },
];

/**
 * Segmented control for choosing light / dark / system themes.
 * A group of toggle buttons: each one says with `aria-pressed` if it is on.
 */
export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <div
      role="group"
      aria-label="Color theme"
      className="inline-flex items-center gap-1 rounded-full border border-border bg-surface/70 p-1 backdrop-blur-sm"
    >
      {OPTIONS.map(({ value, label, Icon }) => {
        const active = theme === value;
        return (
          <button
            key={value}
            type="button"
            aria-pressed={active}
            aria-label={label}
            title={label}
            onClick={() => {
              setTheme(value);
            }}
            className={cn(
              "grid size-9 place-items-center rounded-full transition-colors",
              "focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none",
              active
                ? "bg-primary text-primary-foreground shadow-md shadow-primary/25"
                : "text-muted-foreground hover:bg-surface-muted hover:text-foreground",
            )}
          >
            <Icon />
          </button>
        );
      })}
    </div>
  );
}
