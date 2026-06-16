import { useEffect } from "react";
import { useAppSelector } from "../../hooks/useAppSelector";
import { applyThemeToDocument, persistTheme } from "../../theme/theme";

/** Keeps `document.documentElement` and `localStorage` in sync with Redux theme. */
export function ThemeSync() {
  const theme = useAppSelector((s) => s.ui.theme);
  useEffect(() => {
    applyThemeToDocument(theme);
    persistTheme(theme);
  }, [theme]);
  return null;
}
