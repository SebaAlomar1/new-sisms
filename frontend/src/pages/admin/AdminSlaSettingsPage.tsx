import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { FlaskConical, Settings } from "lucide-react";
import {
  useSlaPolicy,
  useUpdateSlaPolicy,
  type SlaPolicy,
} from "../../api/hooks/useSlaPolicy";
import { useAppSelector } from "../../hooks/useAppSelector";
import { cityLabel, useCities } from "../../api/hooks/useCities";
import { departmentLabel, useServiceDepartments } from "../../api/hooks/useDepartments";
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
  select,
  textError,
} from "../../theme/classes";

type Form = Omit<SlaPolicy, "updatedAt" | "cityId" | "testModeEnabled">;

export function AdminSlaSettingsPage() {
  const { t, i18n } = useTranslation();
  const cityId = useAppSelector((s) => s.city.selectedCityId);
  const citiesQuery = useCities();
  const selectedCity = citiesQuery.data?.find((c) => c.id === cityId);
  const departments = useServiceDepartments(cityId);
  const [serviceDepartmentId, setServiceDepartmentId] = useState<number | null>(null);

  const q = useSlaPolicy(cityId);
  const update = useUpdateSlaPolicy(cityId);
  const { register, handleSubmit, reset, formState } = useForm<Form>();
  const [testModeEnabled, setTestModeEnabled] = useState(false);
  const [testModeSaving, setTestModeSaving] = useState(false);

  useEffect(() => {
    setServiceDepartmentId(null);
  }, [cityId]);

  useEffect(() => {
    const list = departments.data;
    if (!list?.length) return;
    setServiceDepartmentId((prev) => {
      if (prev != null && list.some((d) => d.id === prev)) return prev;
      return list[0]!.id;
    });
  }, [departments.data]);

  useEffect(() => {
    if (q.data) {
      reset({
        highPriorityDays: q.data.highPriorityDays,
        mediumPriorityDays: q.data.mediumPriorityDays,
        lowPriorityDays: q.data.lowPriorityDays,
      });
      setTestModeEnabled(Boolean(q.data.testModeEnabled));
    }
  }, [q.data, reset]);

  const onSubmit = handleSubmit(async (values) => {
    await update.mutateAsync({
      highPriorityDays: values.highPriorityDays,
      mediumPriorityDays: values.mediumPriorityDays,
      lowPriorityDays: values.lowPriorityDays,
      testModeEnabled,
    });
  });

  const toggleTestMode = async () => {
    if (!q.data) return;
    const next = !testModeEnabled;
    setTestModeEnabled(next);
    setTestModeSaving(true);
    try {
      await update.mutateAsync({
        highPriorityDays: q.data.highPriorityDays,
        mediumPriorityDays: q.data.mediumPriorityDays,
        lowPriorityDays: q.data.lowPriorityDays,
        testModeEnabled: next,
      });
    } catch {
      setTestModeEnabled(!next);
    } finally {
      setTestModeSaving(false);
    }
  };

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

      <div className={cardPadding}>
        <Label htmlFor="sla-department">{t("adminSla.departmentFilter")}</Label>
        <select
          id="sla-department"
          className={`${select} mt-1.5`}
          value={serviceDepartmentId ?? ""}
          onChange={(e) => {
            const v = e.target.value;
            setServiceDepartmentId(v ? Number(v) : null);
          }}
          disabled={departments.isLoading || !departments.data?.length}
          aria-label={t("adminSla.departmentFilter")}
        >
          {!departments.data?.length ? (
            <option value="">{t("adminSla.departmentLoading")}</option>
          ) : (
            departments.data.map((d) => (
              <option key={d.id} value={d.id}>
                {departmentLabel(d, i18n.language)}
              </option>
            ))
          )}
        </select>
        <p className={`mt-2 text-xs ${mutedText}`}>{t("adminSla.departmentFilterHint")}</p>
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

          <div
            className={`rounded-2xl border p-4 ${
              testModeEnabled
                ? "border-amber-400/50 bg-amber-50/80 dark:border-amber-500/40 dark:bg-amber-950/30"
                : "border-border/60 bg-bg-secondary/40"
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="flex items-center gap-2 text-sm font-semibold text-text-main">
                  <FlaskConical className="h-4 w-4 text-amber-600 dark:text-amber-400" aria-hidden />
                  {t("adminSla.testModeTitle")}
                </p>
                <p className={`mt-1 text-xs ${mutedText}`}>{t("adminSla.testModeLead")}</p>
                <p
                  className={`mt-2 text-xs font-medium ${
                    testModeEnabled ? "text-amber-800 dark:text-amber-200" : mutedText
                  }`}
                >
                  {testModeEnabled ? t("adminSla.testModeOnHint") : t("adminSla.testModeOffHint")}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={testModeEnabled}
                aria-label={t("adminSla.testModeTitle")}
                disabled={testModeSaving || update.isPending}
                onClick={() => void toggleTestMode()}
                className={`relative h-7 w-12 shrink-0 rounded-full transition-colors disabled:opacity-60 ${
                  testModeEnabled ? "bg-amber-500" : "bg-border"
                }`}
              >
                <span
                  className={`absolute top-0.5 start-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform ${
                    testModeEnabled ? "translate-x-5 rtl:-translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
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

      <CityResolutionStatsPanel cityId={cityId} serviceDepartmentId={serviceDepartmentId} />
    </div>
  );
}
