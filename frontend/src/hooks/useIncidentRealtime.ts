import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useSocket } from "../socket/SocketProvider";

/** Join incident room and refresh detail/list when server pushes updates. */
export function useIncidentRealtime(incidentId: number | null) {
  const { socket, connected } = useSocket();
  const qc = useQueryClient();

  useEffect(() => {
    if (!socket || !connected || incidentId == null) return;

    const invalidate = () => {
      void qc.invalidateQueries({ queryKey: ["incident", incidentId] });
      void qc.invalidateQueries({ queryKey: ["incidents"] });
    };

    socket.emit("joinIncident", { incidentId });

    socket.on("comment:created", invalidate);
    socket.on("incident:updated", invalidate);

    return () => {
      socket.emit("leaveIncident", { incidentId });
      socket.off("comment:created", invalidate);
      socket.off("incident:updated", invalidate);
    };
  }, [socket, connected, incidentId, qc]);

  return { connected };
}
