import type { Server } from "socket.io";
import jwt from "jsonwebtoken";
import { extractAuthToken } from "../auth/auth-token.js";
import { getEnv } from "../config/env.js";
import type { Role } from "@prisma/client";
import { technicianCanAccessIncident } from "../domain/incident-access.js";
import { prisma } from "../lib/prisma.js";

interface JwtBody {
  sub: string;
  role: Role;
  email: string;
}

function canAccessIncident(
  role: Role,
  userId: string,
  incident: { creatorId: string; technicianId: string | null }
): boolean {
  if (role === "ADMIN") return true;
  if (role === "EMPLOYEE" && incident.creatorId === userId) return true;
  if (role === "TECHNICIAN" && technicianCanAccessIncident(incident, userId)) return true;
  return false;
}

export function registerSocketServer(io: Server): void {
  io.use((socket, next) => {
    try {
      const token = extractAuthToken({
        cookieHeader: socket.handshake.headers.cookie,
        handshakeAuthToken: socket.handshake.auth?.token as string | undefined,
      });
      if (!token) {
        next(new Error("Unauthorized"));
        return;
      }
      const payload = jwt.verify(token, getEnv().JWT_SECRET) as JwtBody;
      socket.data.userId = payload.sub;
      socket.data.role = payload.role;
      next();
    } catch {
      next(new Error("Unauthorized"));
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.data.userId as string;
    const role = socket.data.role as Role;
    void socket.join(`user:${userId}`);

    socket.on("joinIncident", async (payload: { incidentId: number }, cb?: (err?: string) => void) => {
      if (!payload?.incidentId) {
        cb?.("invalid");
        return;
      }
      const incident = await prisma.incident.findUnique({
        where: { id: payload.incidentId },
        select: { id: true, creatorId: true, technicianId: true },
      });
      if (!incident) {
        cb?.("not_found");
        return;
      }
      if (!canAccessIncident(role, userId, incident)) {
        cb?.("forbidden");
        return;
      }
      void socket.join(`incident:${payload.incidentId}`);
      cb?.();
    });

    socket.on("leaveIncident", (payload: { incidentId: number }) => {
      if (!payload?.incidentId) return;
      void socket.leave(`incident:${payload.incidentId}`);
    });
  });
}
