import { Clock, LogOut, MapPin } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { signOut } from "../../api/authSession";
import { useAppDispatch } from "../../hooks/useAppSelector";
import { Button } from "../ui/Button";

type Props = {
  requestedCityName: string;
};

export function CityRequestWaitingPanel({ requestedCityName }: Props) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  return (
    <div className="space-y-5 rounded-2xl border-2 border-amber-400/50 bg-gradient-to-br from-amber-500/10 via-bg-card to-orange-500/5 p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-400">
          <Clock className="h-5 w-5" aria-hidden />
        </span>
        <div className="space-y-3 text-sm leading-relaxed text-text-main">
          <p>{t("cityRequestWaiting.messageLine1")}</p>
          <p>{t("cityRequestWaiting.messageLine2")}</p>
          <p>{t("cityRequestWaiting.messageLine3")}</p>
        </div>
      </div>

      {requestedCityName ? (
        <div className="flex items-center gap-2 rounded-xl border border-amber-400/30 bg-amber-500/8 px-3 py-2 text-sm">
          <MapPin className="h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400" aria-hidden />
          <span className="text-text-secondary">
            {t("cityRequestWaiting.requestedCity")}:{" "}
            <strong className="text-text-main">{requestedCityName}</strong>
          </span>
        </div>
      ) : null}

      <p className="text-xs text-text-muted">{t("cityRequestWaiting.pollingHint")}</p>

      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="gap-1.5 text-text-secondary"
        onClick={() => void signOut(dispatch).then(() => navigate("/login", { replace: true }))}
      >
        <LogOut className="h-4 w-4" aria-hidden />
        {t("cityRequestWaiting.signOut")}
      </Button>
    </div>
  );
}
