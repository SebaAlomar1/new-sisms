import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Settings } from "lucide-react";
import {
  useSlaPolicy,
  useUpdateSlaPolicy,
  type SlaPolicy,
} from "../../api/hooks/useSlaPolicy";
import { useAppSelector } from "../../hooks/useAppSelector";
import { cityLabel, useCities } from "../../api/hooks/useCities";
import { CityResolutionStatsPanel } from "../../components/dashboard/CityResolutionStatsPanel";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Label } from "../../components/ui/Label";
import { formatApiError } from "../../utils/formatApiError";
import {
  alertSuccess,
  cardPadding,
  mutedText,
  pageLead,
  pageTitle,
  sectionIconPrimary,
  sectionTitle,
  textError,
} from "../../theme/classes";

type Form = Omit<SlaPolicy, "updatedAt" | "cityId">;

export function AdminSlaSettingsPage() {
  const { t, i18n } = useTranslation();
  const cityId = useAppSelector((s) => s.city.selectedCityId);
  const citiesQuery = useCities();
  const selectedCity = citiesQuery.data?.find((c) => c.id === cityId);

  const q = useSlaPolicy(cityId);
  const update = useUpdateSlaPolicy(cityId);
  const { register, handleSubmit, reset, formState } = useForm<Form>();

  useEffect(() => {
    if (q.data) {
      reset({
        highPriorityDays: q.data.highPriorityDays,
        mediumPriorityDays: q.data.mediumPriorityDays,
        lowPriorityDays: q.data.lowPriorityDays,
      });
    }
  }, [q.data, reset]);

  const onSubmit = handleSubmit(async (values) => {
    await update.mutateAsync(values);
  });

  if (cityId == null) {
    return (
      <div className="mx-auto max-w-2xl">
        <p className={mutedText}>{t("city.selectRequired")}</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className={`flex items-center gap-2 ${pageTitle}`}>
          <Settings className={sectionIconPrimary} aria-hidden />
          {t("adminSla.title")}
        </h1>
        <p className={pageLead}>{t("adminSla.lead")}</p>
        {selectedCity ? (
          <p className={`mt-2 font-medium ${mutedText}`}>
            {t("adminSla.cityScope", { city: cityLabel(selectedCity, i18n.language) })}
          </p>
        ) : null}
        <p className={`mt-2 ${mutedText}`}>{t("adminSla.existingNote")}</p>
      </div>

      {q.isLoading ? <p className={mutedText}>{t("adminSla.loading")}</p> : null}
      {q.isError ? (
        <p className={textError}>{t("adminSla.error", { message: formatApiError(q.error, t) })}</p>
      ) : null}

      {q.data ? (
        <form className={`${cardPadding} space-y-4`} onSubmit={onSubmit}>
          <h2 className={sectionTitle}>{t("adminSla.resolutionDays")}</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <Label htmlFor="highPriorityDays">{t("adminSla.daysHigh")}</Label>
              <Input
                id="highPriorityDays"
                type="number"
                min={1}
                placeholder="2"
                {...register("highPriorityDays", { valueAsNumber: true })}
              />
            </div>
            <div>
              <Label htmlFor="mediumPriorityDays">{t("adminSla.daysMedium")}</Label>
              <Input
                id="mediumPriorityDays"
                type="number"
                min={1}
                placeholder="3"
                {...register("mediumPriorityDays", { valueAsNumber: true })}
              />
            </div>
            <div>
              <Label htmlFor="lowPriorityDays">{t("adminSla.daysLow")}</Label>
              <Input
                id="lowPriorityDays"
                type="number"
                min={1}
                placeholder="7"
                {...register("lowPriorityDays", { valueAsNumber: true })}
              />
            </div>
          </div>

          {update.isSuccess ? <p className={alertSuccess}>{t("adminSla.saved")}</p> : null}
          {update.isError ? (
            <p className={textError}>{t("adminSla.saveError", { message: formatApiError(update.error, t) })}</p>
          ) : null}

          <Button type="submit" disabled={formState.isSubmitting || update.isPending}>
            {update.isPending ? t("adminSla.saving") : t("adminSla.save")}
          </Button>
          <p className={mutedText}>
            {t("adminSla.lastUpdated", { time: new Date(q.data.updatedAt).toLocaleString() })}
          </p>
        </form>
      ) : null}

      <CityResolutionStatsPanel cityId={cityId} />
    </div>
  );
}
