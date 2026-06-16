import { Moon, Sun } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useAppDispatch, useAppSelector } from "../../hooks/useAppSelector";
import { toggleTheme } from "../../store/uiSlice";
import { iconBtn } from "../../theme/layoutClasses";

type ThemeToggleProps = {
  className?: string;
  "aria-label"?: string;
  title?: string;
};

export function ThemeToggle({ className, "aria-label": ariaLabel, title }: ThemeToggleProps) {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const mode = useAppSelector((s) => s.ui.theme);
  const isDark = mode === "dark";

  return (
    <button
      type="button"
      className={className ?? iconBtn}
      onClick={() => dispatch(toggleTheme())}
      aria-pressed={isDark}
      aria-label={ariaLabel ?? (isDark ? t("theme.switchToLight") : t("theme.switchToDark"))}
      title={title ?? (isDark ? t("theme.lightMode") : t("theme.darkMode"))}
    >
      {isDark ? (
        <Sun className="h-4 w-4" aria-hidden strokeWidth={2} />
      ) : (
        <Moon className="h-4 w-4" aria-hidden strokeWidth={2} />
      )}
    </button>
  );
}
