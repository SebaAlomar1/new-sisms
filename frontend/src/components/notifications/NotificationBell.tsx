import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, Check } from "lucide-react";
import { useNotifications, useMarkNotificationRead } from "../../api/hooks/useSystem";
import { useAppSelector } from "../../hooks/useAppSelector";
import { homePathForUser, incidentPathForUser } from "../../utils/authPaths";
import { isNotificationDashboardPath } from "../../utils/notificationScope";
import { formatApiError } from "../../utils/formatApiError";
import { iconBtn, incidentTitleLink, mutedText, textError } from "../../theme/classes";

type NotificationRow = {
  id: number;
  message: string;
  type: string;
  createdAt: string;
  incident?: { id: number; title: string } | null;
};

type PanelPosition = {
  top: number;
  left: number;
  width: number;
};

function incidentPath(user: { role: string; email: string } | null | undefined, incidentId: number): string {
  if (!user?.role) return `/user/incidents/${incidentId}`;
  return incidentPathForUser(
    { role: user.role as "EMPLOYEE" | "TECHNICIAN" | "ADMIN", email: user.email ?? "" },
    incidentId
  );
}

function formatBadgeCount(count: number): string {
  if (count > 99) return "99+";
  if (count > 9) return "9+";
  return String(count);
}

function computePanelPosition(anchor: HTMLElement): PanelPosition {
  const rect = anchor.getBoundingClientRect();
  const width = Math.min(320, window.innerWidth - 16);
  const isRtl = getComputedStyle(document.documentElement).direction === "rtl";
  const left = isRtl
    ? Math.max(8, Math.min(rect.left, window.innerWidth - width - 8))
    : Math.max(8, Math.min(rect.right - width, window.innerWidth - width - 8));

  return {
    top: rect.bottom + 8,
    left,
    width,
  };
}

export function NotificationBell({ buttonClassName }: { buttonClassName?: string }) {
  const { t } = useTranslation();
  const location = useLocation();
  const user = useAppSelector((s) => s.auth.user);
  const showInContext = user ? isNotificationDashboardPath(location.pathname, user) : false;
  const anchorRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [panelPos, setPanelPos] = useState<PanelPosition | null>(null);
  const notes = useNotifications({ enabled: Boolean(user) && showInContext });
  const markRead = useMarkNotificationRead();
  const rows = (notes.data ?? []) as NotificationRow[];
  const count = rows.length;
  const btnClass = buttonClassName ?? iconBtn;

  const close = useCallback(() => setOpen(false), []);

  const toggle = useCallback(() => {
    setOpen((wasOpen) => {
      const next = !wasOpen;
      if (next) {
        void notes.refetch();
      }
      return next;
    });
  }, [notes]);

  useLayoutEffect(() => {
    if (!open || !anchorRef.current) {
      setPanelPos(null);
      return;
    }

    const update = () => {
      if (anchorRef.current) {
        setPanelPos(computePanelPosition(anchorRef.current));
      }
    };

    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [open]);

  useLayoutEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, close]);

  const panel =
    open && panelPos
      ? createPortal(
          <AnimatePresence>
            <>
              <motion.button
                type="button"
                className="notification-bell__backdrop"
                aria-label={t("common.close")}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                onClick={close}
              />
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label={t("notifications.title")}
                initial={{ opacity: 0, y: -8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.98 }}
                transition={{ duration: 0.18 }}
                className="notification-bell__panel notification-bell__panel--portal"
                style={{
                  top: panelPos.top,
                  left: panelPos.left,
                  width: panelPos.width,
                }}
              >
                <p className="mb-2 text-sm font-semibold text-text-main">{t("notifications.title")}</p>
                {notes.isLoading ? <p className={mutedText}>{t("notifications.loading")}</p> : null}
                {notes.isError ? (
                  <p className={textError}>{formatApiError(notes.error, t)}</p>
                ) : null}
                {!notes.isLoading && !notes.isError && rows.length === 0 ? (
                  <p className={mutedText}>{t("notifications.empty")}</p>
                ) : null}
                <ul className="max-h-64 space-y-2 overflow-y-auto">
                  {rows.map((n) => (
                    <li
                      key={n.id}
                      className="rounded-lg border border-border-subtle bg-bg-secondary/60 p-2 text-sm"
                    >
                      <p className="text-text-main">{n.message}</p>
                      <p className={`mt-1 text-xs ${mutedText}`}>
                        {new Date(n.createdAt).toLocaleString()}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {n.incident ? (
                          <Link
                            to={incidentPath(user, n.incident.id)}
                            className={`block max-w-full text-xs font-semibold ${incidentTitleLink}`}
                            onClick={close}
                            title={n.incident.title}
                          >
                            {n.incident.title?.trim() ? n.incident.title : "—"}
                          </Link>
                        ) : null}
                        <button
                          type="button"
                          className="inline-flex items-center gap-1 text-xs font-medium text-text-secondary hover:text-text-main"
                          disabled={markRead.isPending}
                          onClick={() => markRead.mutate(n.id)}
                        >
                          <Check className="h-3 w-3" aria-hidden />
                          {t("notifications.markRead")}
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
                <Link
                  to={user ? homePathForUser(user) : "/user"}
                  className="mt-3 block text-center text-xs font-medium text-primary hover:underline"
                  onClick={close}
                >
                  {t("notifications.viewDashboard")}
                </Link>
              </motion.div>
            </>
          </AnimatePresence>,
          document.body
        )
      : null;

  if (!showInContext) return null;

  return (
    <div className="notification-bell" ref={anchorRef}>
      <button
        type="button"
        className={btnClass}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={t("notifications.bell", { count })}
        onClick={(e) => {
          e.stopPropagation();
          toggle();
        }}
      >
        <Bell aria-hidden />
      </button>
      {count > 0 ? (
        <span
          className={`notification-bell__badge${count > 9 ? " notification-bell__badge--wide" : ""}`}
          aria-hidden
        >
          {formatBadgeCount(count)}
        </span>
      ) : null}
      {panel}
    </div>
  );
}
