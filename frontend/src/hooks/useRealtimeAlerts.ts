import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { useAppSelector } from "./useAppSelector";
import { adminZoneForUser } from "../utils/authPaths";
import { isNotificationDashboardPath, shouldShowNotificationToast } from "../utils/notificationScope";
import { useSocket } from "../socket/SocketProvider";
import { playNotificationSound } from "../utils/notificationSound";

export type ToastAlert = {
  id: string;
  message: string;
  incidentId?: number;
  type?: string;
};

type NotificationPayload = {
  message?: string;
  incidentId?: number;
  type?: string;
  sound?: boolean;
};

function shouldPlaySound(payload?: NotificationPayload): boolean {
  return payload?.sound !== false;
}

/** Real-time notifications: invalidate caches, optional sound, toast banner. */
export function useRealtimeAlerts(enabled = true) {
  const { socket, connected } = useSocket();
  const qc = useQueryClient();
  const location = useLocation();
  const user = useAppSelector((s) => s.auth.user);
  const isSystemAdmin = user ? adminZoneForUser(user) === "system" : false;
  const onDashboard = user ? isNotificationDashboardPath(location.pathname, user) : false;
  const [toasts, setToasts] = useState<ToastAlert[]>([]);

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  useEffect(() => {
    if (!enabled || !socket || !connected) return;

    const invalidateDashboard = () => {
      void qc.invalidateQueries({ queryKey: ["notifications"] });
      void qc.invalidateQueries({ queryKey: ["cities"] });
      void qc.invalidateQueries({ queryKey: ["incidents"] });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
      void qc.invalidateQueries({ queryKey: ["dashboardSummary"] });
      void qc.invalidateQueries({ queryKey: ["slaPolicy"] });
      void qc.invalidateQueries({ queryKey: ["slaStats"] });
    };

    const invalidateCityRequests = () => {
      void qc.invalidateQueries({ queryKey: ["cityRequests"] });
    };

    const pushToast = (payload: NotificationPayload) => {
      if (!payload.message) return;
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      setToasts((prev) =>
        [{ id, message: payload.message!, incidentId: payload.incidentId, type: payload.type }, ...prev].slice(0, 5)
      );
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((x) => x.id !== id));
      }, 8000);
    };

    const onNotification = (payload: NotificationPayload) => {
      if (onDashboard) {
        invalidateDashboard();
      }
      if (!user || !shouldShowNotificationToast(user, location.pathname, payload)) return;
      if (shouldPlaySound(payload)) playNotificationSound();
      pushToast(payload);
    };

    const onIncidentCreated = () => {
      if (onDashboard) invalidateDashboard();
    };

    const onIncidentUpdated = () => {
      if (onDashboard) invalidateDashboard();
    };

    const onCityRequest = () => {
      invalidateCityRequests();
      playNotificationSound();
    };

    const onCitiesUpdated = () => {
      void qc.invalidateQueries({ queryKey: ["cities"] });
      if (isSystemAdmin) invalidateCityRequests();
    };

    socket.on("notification:new", onNotification);
    socket.on("incident:created", onIncidentCreated);
    socket.on("incident:updated", onIncidentUpdated);
    socket.on("cities:updated", onCitiesUpdated);

    if (isSystemAdmin) {
      socket.on("city-request:new", onCityRequest);
      socket.on("city-request:resolved", onCityRequest);
    }

    return () => {
      socket.off("notification:new", onNotification);
      socket.off("incident:created", onIncidentCreated);
      socket.off("incident:updated", onIncidentUpdated);
      socket.off("cities:updated", onCitiesUpdated);
      socket.off("city-request:new", onCityRequest);
      socket.off("city-request:resolved", onCityRequest);
    };
  }, [socket, connected, enabled, isSystemAdmin, onDashboard, location.pathname, user, qc]);

  return { toasts, dismissToast };
}
