export interface IRealTimeEmitter {
  emitToIncident(incidentId: number, event: string, payload: unknown): void;
  emitToUser(userId: string, event: string, payload: unknown): void;
}

export class NoOpRealTimeEmitter implements IRealTimeEmitter {
  emitToIncident(): void {}
  emitToUser(): void {}
}
