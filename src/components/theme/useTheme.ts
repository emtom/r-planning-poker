import { useContext } from "react";

import {
  ThemeContext,
  type ThemeContextValue,
} from "@/components/theme/theme-context";

/** Access the active theme and the setter. Must be used within ThemeProvider. */
export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
