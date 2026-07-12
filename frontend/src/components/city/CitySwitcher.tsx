import { useTranslation } from "react-i18next";
import { cityLabel, useCities } from "../../api/hooks/useCities";
import { useAppDispatch, useAppSelector } from "../../hooks/useAppSelector";
import { clearSelectedCity, setSelectedCity } from "../../store/citySlice";
import { canAddCityForUser } from "../../utils/cityDisplayMode";
import { AddCityButton } from "./AddCityButton";
import { CityDropdown } from "./CityDropdown";

type CitySwitcherProps = {
  className?: string;
  compact?: boolean;
  showAddCity?: boolean;
  inHeader?: boolean;
};

export function CitySwitcher({
  className = "",
  compact = false,
  showAddCity = false,
  inHeader = false,
}: CitySwitcherProps) {
  const { t, i18n } = useTranslation();
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const selectedCityId = useAppSelector((s) => s.city.selectedCityId);
  const allowAddCity = showAddCity && canAddCityForUser(user);
  const citiesQuery = useCities();

  const onChange = (value: string) => {
    if (!value.trim()) {
      dispatch(clearSelectedCity());
      return;
    }
    const id = Number(value);
    if (Number.isFinite(id) && id > 0) {
      dispatch(setSelectedCity(id));
    }
  };

  const selectedCity = citiesQuery.data?.find((c) => c.id === selectedCityId);

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`.trim()}>
      <CityDropdown
        variant="dashboard"
        compact={compact}
        inHeader={inHeader}
        value={selectedCityId != null ? String(selectedCityId) : ""}
        onChange={onChange}
        disabled={citiesQuery.isLoading || (citiesQuery.data?.length ?? 0) === 0}
      />
      {allowAddCity ? <AddCityButton /> : null}
      {selectedCity && !compact ? (
        <span className="hidden text-xs text-text-muted sm:inline">
          {t("city.dashboardFor", { city: cityLabel(selectedCity, i18n.language) })}
        </span>
      ) : null}
    </div>
  );
}
