import { MapPin } from "lucide-react";
import { useTranslation } from "react-i18next";
import { cityLabel, useCities } from "../../api/hooks/useCities";
import { useAppSelector } from "../../hooks/useAppSelector";

type CityNameDisplayProps = {
  className?: string;
  compact?: boolean;
  variant?: "default" | "header";
};

/** Read-only city label — staff, citizen, and technician dashboards. */
export function CityNameDisplay({ className = "", compact = false, variant = "default" }: CityNameDisplayProps) {
  const { t, i18n } = useTranslation();
  const selectedCityId = useAppSelector((s) => s.city.selectedCityId);
  const citiesQuery = useCities();
  const selectedCity = citiesQuery.data?.find((c) => c.id === selectedCityId);
  const name = selectedCity ? cityLabel(selectedCity, i18n.language) : null;

  const isHeader = variant === "header";

  return (
    <div
      className={
        isHeader
          ? `dashboard-header-chip ${className}`.trim()
          : `inline-flex max-w-full items-center gap-2 rounded-xl border border-border/60 bg-surface/80 px-3 py-2 ${
              compact ? "text-sm" : ""
            } ${className}`.trim()
      }
      aria-label={t("city.currentLabel")}
    >
      <MapPin className={`shrink-0 text-primary ${isHeader ? "h-3.5 w-3.5" : "h-4 w-4"}`} aria-hidden />
      {!compact && !isHeader ? (
        <span className="text-xs font-medium text-text-muted">{t("city.currentLabel")}</span>
      ) : null}
      <span className={`truncate font-semibold ${isHeader ? "dashboard-header-chip__value" : "text-text-main"}`}>
        {name ?? (citiesQuery.isLoading ? t("city.loading") : t("city.notSelected"))}
      </span>
    </div>
  );
}
