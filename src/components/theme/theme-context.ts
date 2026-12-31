import { createContext } from "react";

import { STORAGE_KEYS } from "@/lib/storage-keys";

/** User-selectable theme preference. */
export type Theme = "light" | "dark" | "system";

/** The theme actually applied after resolving "system". */
export type ResolvedTheme = "light" | "dark";

export interface ThemeContextValue {
  /** The user's preference. */
  theme: Theme;
  /** The concrete theme currently shown. */
  resolvedTheme: ResolvedTheme;
  setTheme: (theme: Theme) => void;
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);

export const THEME_STORAGE_KEY = STORAGE_KEYS.theme;
