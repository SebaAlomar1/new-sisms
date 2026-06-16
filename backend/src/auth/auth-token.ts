export const AUTH_COOKIE_NAME = "sisms_token";

export function parseCookieHeader(header: string | undefined): Record<string, string> {
  if (!header) return {};
  const out: Record<string, string> = {};
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) out[key] = decodeURIComponent(val);
  }
  return out;
}

export function extractBearerToken(authHeader: string | undefined): string | null {
  if (!authHeader?.startsWith("Bearer ")) return null;
  const token = authHeader.slice("Bearer ".length).trim();
  return token || null;
}

export function extractAuthToken(input: {
  cookieHeader?: string;
  authorizationHeader?: string;
  handshakeAuthToken?: string;
}): string | null {
  const fromHandshake = input.handshakeAuthToken?.trim();
  if (fromHandshake) return fromHandshake;

  const cookies = parseCookieHeader(input.cookieHeader);
  const fromCookie = cookies[AUTH_COOKIE_NAME];
  if (fromCookie) return fromCookie;

  return extractBearerToken(input.authorizationHeader);
}

export function jwtExpiresInToMs(expiresIn: string): number {
  const match = /^(\d+)([smhd])?$/i.exec(expiresIn.trim());
  if (!match) return 7 * 24 * 60 * 60 * 1000;
  const n = Number.parseInt(match[1]!, 10);
  const unit = (match[2] ?? "s").toLowerCase();
  const multipliers: Record<string, number> = {
    s: 1000,
    m: 60_000,
    h: 3_600_000,
    d: 86_400_000,
  };
  return n * (multipliers[unit] ?? 1000);
}
