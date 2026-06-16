import { useTranslation } from "react-i18next";
import type { UseFormRegisterReturn } from "react-hook-form";
import { isCityNotListed } from "../../constants/city";
import { input } from "../../theme/classes";
import { Label } from "../ui/Label";
import { CityDropdown } from "./CityDropdown";

type CitySelectFieldProps = {
  id?: string;
  cityId: string;
  onCityChange: (cityId: string) => void;
  requestedCityRegister?: UseFormRegisterReturn<"requestedCityName">;
  existingCityNotice?: string | null;
  hint?: string;
  /** Show popover only after submit was attempted without a city. */
  showValidation?: boolean;
};

export function CitySelectField({
  id = "city-select",
  cityId,
  onCityChange,
  requestedCityRegister,
  existingCityNotice,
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
          showNotListedOption
          invalid={showPopover}
          ariaDescribedBy={showPopover ? `${id}-popover` : undefined}
        />
        {showPopover ? (
          <div className="portal-field-popover" role="alert" id={`${id}-popover`}>
            {t("city.selectCurrentRequired")}
          </div>
        ) : null}
      </div>

      {isCityNotListed(cityId) && requestedCityRegister ? (
        <div className="mt-3 space-y-1.5">
          <Label htmlFor="requested-city-name">{t("city.requestedCityName")}</Label>
          <input
            id="requested-city-name"
            className={input}
            {...requestedCityRegister}
            placeholder={t("city.requestedCityPlaceholder")}
            autoComplete="address-level2"
          />
          <p className="text-xs text-text-muted">{t("city.notListedHint")}</p>
        </div>
      ) : null}

      {existingCityNotice ? (
        <p className="portal-alert portal-alert--info mt-3" role="status">
          {existingCityNotice}
        </p>
      ) : null}

      {hint && !isCityNotListed(cityId) && !showPopover && !existingCityNotice ? (
        <p className="mt-1 text-xs text-text-muted">{hint}</p>
      ) : null}
    </div>
  );
}
