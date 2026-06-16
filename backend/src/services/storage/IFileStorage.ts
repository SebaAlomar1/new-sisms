import type { Express } from "express";

export interface IFileStorage {
  saveForIncident(
    incidentId: number,
    file: Express.Multer.File
  ): Promise<{ relativePath: string; mime: string }>;
  read(relativePath: string): Promise<{ buffer: Buffer; mime: string }>;
}
