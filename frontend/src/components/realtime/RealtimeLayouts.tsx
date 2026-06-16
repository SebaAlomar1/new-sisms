import type { ReactNode } from "react";
import { useIncidentsQueueRealtime } from "../../hooks/useIncidentsQueueRealtime";
import { useRealtimeAlerts } from "../../hooks/useRealtimeAlerts";
import { NotificationToastStack } from "../notifications/NotificationToastStack";

/** Subscribes to socket alerts: sounds, toasts, cache refresh. */
export function RealtimeShell({ children }: { children: ReactNode }) {
  useIncidentsQueueRealtime(true);
  const { toasts, dismissToast } = useRealtimeAlerts(true);
  return (
    <>
      {children}
      <NotificationToastStack toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}
