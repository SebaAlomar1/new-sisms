import fs from "node:fs/promises";
import path from "node:path";
import type { Express } from "express";
import type { IFileStorage } from "./IFileStorage.js";

export class LocalFileStorage implements IFileStorage {
  constructor(private readonly rootDir: string) {}

  resolveAbsolute(relativePath: string): string {
    const normalized = relativePath.replace(/\\/g, "/").replace(/^\/+/, "");
    const withoutPrefix = normalized.startsWith("uploads/")
      ? normalized.slice("uploads/".length)
      : normalized;
    const full = path.join(this.rootDir, withoutPrefix);
    const resolvedRoot = path.resolve(this.rootDir);
    const resolvedFull = path.resolve(full);
    if (!resolvedFull.startsWith(resolvedRoot)) {
      throw new Error("Invalid file path");
    }
    return resolvedFull;
  }

  async read(relativePath: string): Promise<{ buffer: Buffer; mime: string }> {
    const full = this.resolveAbsolute(relativePath);
    const buffer = await fs.readFile(full);
    return { buffer, mime: "application/octet-stream" };
  }

  async saveForIncident(
    incidentId: number,
    file: Express.Multer.File
  ): Promise<{ relativePath: string; mime: string }> {
    const dir = path.join(this.rootDir, String(incidentId));
    await fs.mkdir(dir, { recursive: true });
    const safeName = `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const full = path.join(dir, safeName);
    await fs.writeFile(full, file.buffer);
    const relativePath = path.join("uploads", String(incidentId), safeName).replace(/\\/g, "/");
    return { relativePath, mime: file.mimetype };
  }
}
