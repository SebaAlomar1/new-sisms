/** Public URL for an attachment — authenticated download when uploads are protected. */
export function attachmentDownloadUrl(incidentId: number, attachmentId: number): string {
  const path = `/api/incidents/${incidentId}/attachments/${attachmentId}/file`;
  const API_BASE =
    typeof import.meta.env.VITE_API_URL === "string" && import.meta.env.VITE_API_URL.trim() !== ""
      ? import.meta.env.VITE_API_URL.trim().replace(/\/+$/, "")
      : "";
  return API_BASE ? `${API_BASE}${path}` : path;
}

/** @deprecated Prefer attachmentDownloadUrl for protected deployments. */
export function attachmentPublicUrl(filePath: string): string {
  const normalized = filePath.replace(/\\/g, "/").replace(/^\/+/, "");
  const pathOnApi = normalized.startsWith("uploads/") ? `/${normalized}` : `/uploads/${normalized}`;
  const API_BASE =
    typeof import.meta.env.VITE_API_URL === "string" && import.meta.env.VITE_API_URL.trim() !== ""
      ? import.meta.env.VITE_API_URL.trim().replace(/\/+$/, "")
      : "";
  return API_BASE ? `${API_BASE}${pathOnApi}` : pathOnApi;
}

export function attachmentUrl(
  incidentId: number,
  attachment: { id: number; filePath: string }
): string {
  const protectedDefault =
    import.meta.env.VITE_PROTECT_UPLOADS === "true" || import.meta.env.PROD;
  return protectedDefault
    ? attachmentDownloadUrl(incidentId, attachment.id)
    : attachmentPublicUrl(attachment.filePath);
}

export function attachmentDisplayName(filePath: string): string {
  const base = filePath.replace(/\\/g, "/").split("/").pop() ?? "file";
  const withoutTimestamp = base.replace(/^\d+-/, "");
  return withoutTimestamp || base;
}

export function isImageMime(mime: string): boolean {
  return mime.startsWith("image/");
}

export function isImageFile(file: File): boolean {
  return file.type.startsWith("image/");
}
