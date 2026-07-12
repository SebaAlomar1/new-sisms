import { useTranslation } from "react-i18next";
import { CityDropdown } from "./CityDropdown";

type CitySelectFieldProps = {
  id?: string;
  cityId: string;
  onCityChange: (cityId: string) => void;
  hint?: string;
  /** Show popover only after submit was attempted without a city. */
  showValidation?: boolean;
};

export function CitySelectField({
  id = "city-select",
  cityId,
  onCityChange,
  hint,
  showValidation = false,
}: CitySelectFieldProps) {
  const { t } = useTranslation();
  const missingCity = !cityId?.trim();
  const showPopover = showValidation && missingCity;

  return (
    <div className="portal-auth-field">
      <label htmlFor={id}>{t("city.selectLabel")}</label>
      <div className="portal-field-popover-wrap">
        <CityDropdown
          id={id}
          variant="auth"
          value={cityId}
          onChange={onCityChange}
          invalid={showPopover}
          ariaDescribedBy={showPopover ? `${id}-popover` : undefined}
        />
        {showPopover ? (
          <div className="portal-field-popover" role="alert" id={`${id}-popover`}>
            {t("city.selectCurrentRequired")}
          </div>
        ) : null}
      </div>

      {hint && !showPopover ? (
        <p className="mt-1 text-xs text-text-muted">{hint}</p>
      ) : null}
    </div>
  );
}
