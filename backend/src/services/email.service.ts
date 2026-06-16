import { getEnv } from "../config/env.js";

export type EmailPayload = {
  to: string;
  subject: string;
  text: string;
  link: string;
};

/** Sends auth emails — logs link in dev/test; optional SMTP hook via APP_PUBLIC_URL. */
export class EmailService {
  constructor(private readonly publicAppUrl: string) {}

  async send(payload: EmailPayload): Promise<{ devLink?: string }> {
    const env = getEnv();
    const body = `${payload.text}\n\n${payload.link}`;

    if (env.NODE_ENV === "production") {
      // Production deployments should wire SMTP or a transactional provider here.
      console.info(`[EmailService] To=${payload.to} Subject=${payload.subject}`);
    } else {
      console.info(`[EmailService] To=${payload.to}\nSubject=${payload.subject}\n${body}`);
    }

    return env.NODE_ENV === "production" ? {} : { devLink: payload.link };
  }

  verifyEmailLink(rawToken: string): string {
    return `${this.publicAppUrl}/verify-email?token=${encodeURIComponent(rawToken)}`;
  }

  resetPasswordLink(rawToken: string): string {
    return `${this.publicAppUrl}/reset-password?token=${encodeURIComponent(rawToken)}`;
  }
}

export function resolvePublicAppUrl(): string {
  const fromEnv = process.env.APP_PUBLIC_URL?.trim();
  if (fromEnv) return fromEnv.replace(/\/+$/, "");
  const cors = process.env.CORS_ORIGINS?.split(",")[0]?.trim();
  return cors || "http://localhost:5173";
}
