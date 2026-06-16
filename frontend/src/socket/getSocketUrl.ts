/** Socket.IO URL — same origin in dev (Vite proxies `/socket.io`). */
export function getSocketUrl(): string {
  const fromEnv = import.meta.env.VITE_SOCKET_URL as string | undefined;
  if (fromEnv?.trim()) return fromEnv.trim();
  if (typeof window !== "undefined") return window.location.origin;
  return "";
}
