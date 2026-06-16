import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { useAppSelector } from "./useAppSelector";
import { isNotificationDashboardPath } from "../utils/notificationScope";
import { useSocket } from "../socket/SocketProvider";

/** Refresh incident lists when assignment/status events arrive on the user channel. */
export function useIncidentsQueueRealtime(enabled = true) {
  const { socket, connected } = useSocket();
  const qc = useQueryClient();
  const location = useLocation();
  const user = useAppSelector((s) => s.auth.user);
  const onDashboard = user ? isNotificationDashboardPath(location.pathname, user) : false;

  useEffect(() => {
    if (!enabled || !socket || !connected) return;

    const refresh = () => {
      if (!onDashboard) return;
      void qc.invalidateQueries({ queryKey: ["incidents"] });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
      void qc.invalidateQueries({ queryKey: ["dashboardSummary"] });
    };

    socket.on("incident:updated", refresh);
    socket.on("incident:created", refresh);

    return () => {
      socket.off("incident:updated", refresh);
      socket.off("incident:created", refresh);
    };
  }, [socket, connected, enabled, onDashboard, qc]);
}
