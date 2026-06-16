import { MapPin, MapPinPlus, XCircle } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  useApproveCityRequest,
  useCityRequests,
  useRejectCityRequest,
} from "../../api/hooks/useCityRequests";
import { Button } from "../ui/Button";
import { Skeleton } from "../ui/Skeleton";
import { formatApiError } from "../../utils/formatApiError";

export function CityRequestsPanel() {
  const { t } = useTranslation();
  const requests = useCityRequests();
  const approve = useApproveCityRequest();
  const reject = useRejectCityRequest();
  const rows = requests.data ?? [];
  const busyId =
    approve.isPending && approve.variables != null
      ? approve.variables
      : reject.isPending && reject.variables != null
        ? reject.variables
        : null;

  return (
    <section
      className="rounded-2xl border-2 border-amber-400/50 bg-gradient-to-br from-amber-500/8 via-bg-card to-orange-500/5 p-4 shadow-sm sm:p-5"
      aria-labelledby="city-requests-heading"
    >
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-400">
          <MapPinPlus className="h-5 w-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id="city-requests-heading" className="text-base font-bold text-amber-900 dark:text-amber-200">
            {t("cityRequests.title")}
          </h2>
          <p className="text-xs text-text-muted">{t("cityRequests.subtitle")}</p>
        </div>
        {rows.length > 0 ? (
          <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-xs font-semibold text-amber-800 dark:text-amber-300">
            {rows.length}
          </span>
        ) : null}
      </div>

      {requests.isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-24 w-full rounded-xl" />
          <Skeleton className="h-24 w-full rounded-xl" />
        </div>
      ) : null}

      {requests.isError ? (
        <p className="text-sm text-danger">{formatApiError(requests.error, t)}</p>
      ) : null}

      {!requests.isLoading && !requests.isError && rows.length === 0 ? (
        <p className="rounded-xl border border-dashed border-amber-400/40 bg-amber-500/5 px-4 py-6 text-center text-sm text-text-muted">
          {t("cityRequests.empty")}
        </p>
      ) : null}

      {!requests.isLoading && !requests.isError && rows.length > 0 ? (
        <ul className="space-y-3">
          {rows.map((row) => {
            const isBusy = busyId === row.id;
            return (
              <li
                key={row.id}
                className="rounded-xl border-2 border-amber-400/35 bg-bg-card/90 p-4 shadow-sm ring-1 ring-amber-500/10"
              >
                <div className="flex flex-wrap items-start gap-3">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-500/12 text-amber-700 dark:text-amber-400">
                    <MapPin className="h-4 w-4" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="text-sm font-semibold text-text-main">
                      {t("cityRequests.userLabel")}:{" "}
                      <span className="font-bold text-amber-900 dark:text-amber-200">
                        {row.requester.fullName}
                      </span>
                    </p>
                    <p className="text-sm text-text-secondary">
                      {t("cityRequests.cityLabel")}:{" "}
                      <span className="font-semibold text-text-main">{row.requestedCityName}</span>
                    </p>
                    <p className="text-xs text-text-muted">
                      {t("cityRequests.timeLabel")}: {new Date(row.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2 border-t border-amber-400/20 pt-3">
                  <Button
                    type="button"
                    size="sm"
                    className="gap-1.5 bg-emerald-600 font-semibold hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                    disabled={isBusy}
                    onClick={() => approve.mutate(row.id)}
                  >
                    <MapPinPlus className="h-3.5 w-3.5" aria-hidden />
                    {approve.isPending && approve.variables === row.id
                      ? t("cityRequests.approving")
                      : t("cityRequests.approve")}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="gap-1.5 font-semibold text-danger hover:bg-danger/10 hover:text-danger"
                    disabled={isBusy}
                    onClick={() => reject.mutate(row.id)}
                  >
                    <XCircle className="h-3.5 w-3.5" aria-hidden />
                    {reject.isPending && reject.variables === row.id
                      ? t("cityRequests.rejecting")
                      : t("cityRequests.reject")}
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      ) : null}
    </section>
  );
}
