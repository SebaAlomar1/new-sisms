import type { Server as SocketServer } from "socket.io";
import type { IRealTimeEmitter } from "./IRealTimeEmitter.js";

export class SocketIoEmitter implements IRealTimeEmitter {
  constructor(private readonly io: SocketServer) {}

  emitToIncident(incidentId: number, event: string, payload: unknown): void {
    this.io.to(`incident:${incidentId}`).emit(event, payload);
  }

  emitToUser(userId: string, event: string, payload: unknown): void {
    this.io.to(`user:${userId}`).emit(event, payload);
  }
}
