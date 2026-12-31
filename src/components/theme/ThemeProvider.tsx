import { useEffect, useState, type ReactNode } from "react";

import {
  THEME_STORAGE_KEY,
  ThemeContext,
  type ResolvedTheme,
  type Theme,
} from "@/components/theme/theme-context";
import { readItem, writeItem } from "@/lib/safe-storage";

const MEDIA_QUERY = "(prefers-color-scheme: dark)";

function getSystemTheme(): ResolvedTheme {
  if (typeof window === "undefined") return "light";
  return window.matchMedia(MEDIA_QUERY).matches ? "dark" : "light";
}

function readStoredTheme(): Theme {
  if (typeof window === "undefined") return "system";
  const stored = readItem(window.localStorage, THEME_STORAGE_KEY);
  return stored === "light" || stored === "dark" || stored === "system"
    ? stored
    : "system";
}

function resolveTheme(theme: Theme): ResolvedTheme {
  return theme === "system" ? getSystemTheme() : theme;
}

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const [theme, setThemeState] = useState<Theme>(readStoredTheme);
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>(() =>
    resolveTheme(readStoredTheme()),
  );

  // Keep the resolved theme in sync with the preference and OS changes.
  useEffect(() => {
    const applyResolved = () => {
      const next = resolveTheme(theme);
      setResolvedTheme(next);
      document.documentElement.classList.toggle("dark", next === "dark");
    };

    applyResolved();

    if (theme !== "system") return;

    const media = window.matchMedia(MEDIA_QUERY);
    media.addEventListener("change", applyResolved);
    return () => {
      media.removeEventListener("change", applyResolved);
    };
  }, [theme]);

  const setTheme = (next: Theme) => {
    setThemeState(next);
    writeItem(window.localStorage, THEME_STORAGE_KEY, next);
  };

  return (
    <ThemeContext value={{ theme, resolvedTheme, setTheme }}>
      {children}
    </ThemeContext>
  );
}
