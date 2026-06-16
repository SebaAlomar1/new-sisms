import axios from "axios";

/** Resolve API base URL: in the browser prefer same-origin `/api` (Vite/nginx proxy). */
export function resolveApiBaseUrl(): string | undefined {
  const raw = import.meta.env.VITE_API_URL;
  const trimmed = typeof raw === "string" ? raw.trim().replace(/\/+$/, "") : "";

  if (typeof window === "undefined") {
    return trimmed || undefined;
  }

  // Dev: always relative so requests stay on :5173 and never open :4000 in the address bar.
  if (import.meta.env.DEV) {
    return undefined;
  }

  if (!trimmed) {
    return undefined;
  }

  try {
    const configured = new URL(trimmed, window.location.origin);
    if (configured.origin === window.location.origin) {
      return undefined;
    }
    return trimmed;
  } catch {
    return undefined;
  }
}

export const api = axios.create({
  baseURL: resolveApiBaseUrl(),
  withCredentials: true,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
    "X-Requested-With": "XMLHttpRequest",
  },
});
