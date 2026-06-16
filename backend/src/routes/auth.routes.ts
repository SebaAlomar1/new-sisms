import type { Request, Response, NextFunction } from "express";
import { Router } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { clearAuthCookie, setAuthCookie } from "../auth/auth-cookies.js";
import { AuthService } from "../services/auth.service.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { validateBody } from "../middleware/validate.middleware.js";

const citizenRegisterSchema = z.object({
  fullName: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(8),
  cityId: z.coerce.number().int().positive().optional(),
});

const staffRegisterSchema = z.object({
  fullName: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(8),
  department: z.string().min(1),
  employeeNumber: z.string().min(1),
});

/** @deprecated legacy body — department ignored; use /register/citizen */
const registerSchema = z.object({
  fullName: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(8),
  department: z.string().min(1).optional(),
  cityId: z.coerce.number().int().positive().optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  cityId: z.coerce.number().int().positive().optional(),
});

const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

const resetPasswordSchema = z.object({
  token: z.string().min(1),
  password: z.string().min(8),
});

const verifyEmailSchema = z.object({
  token: z.string().min(1),
});

export function createAuthRouter(authService: AuthService): Router {
  const router = Router();
  const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 200 });
  const strictLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 30 });

  router.post(
    "/register/citizen",
    limiter,
    validateBody(citizenRegisterSchema),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const result = await authService.registerCitizen(req.body);
        setAuthCookie(res, result.token);
        res.status(201).json({ user: result.user });
      } catch (e) {
        next(e);
      }
    }
  );

  router.post(
    "/register/staff",
    limiter,
    validateBody(staffRegisterSchema),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const result = await authService.registerStaff(req.body);
        setAuthCookie(res, result.token);
        res.status(201).json({ user: result.user });
      } catch (e) {
        next(e);
      }
    }
  );

  router.post(
    "/register",
    limiter,
    validateBody(registerSchema),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const result = await authService.registerCitizen(req.body);
        setAuthCookie(res, result.token);
        res.status(201).json({ user: result.user });
      } catch (e) {
        next(e);
      }
    }
  );

  router.post(
    "/login",
    limiter,
    validateBody(loginSchema),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const body = req.body as z.infer<typeof loginSchema>;
        const result = await authService.login(body.email, body.password, body.cityId);
        setAuthCookie(res, result.token);
        res.json({ user: result.user });
      } catch (e) {
        next(e);
      }
    }
  );

  router.post(
    "/forgot-password",
    strictLimiter,
    validateBody(forgotPasswordSchema),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        await authService.requestPasswordReset(req.body.email);
        res.json({ ok: true });
      } catch (e) {
        next(e);
      }
    }
  );

  router.post(
    "/reset-password",
    strictLimiter,
    validateBody(resetPasswordSchema),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        await authService.resetPassword(req.body.token, req.body.password);
        res.json({ ok: true });
      } catch (e) {
        next(e);
      }
    }
  );

  router.post(
    "/verify-email",
    strictLimiter,
    validateBody(verifyEmailSchema),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const result = await authService.verifyEmail(req.body.token);
        res.json(result);
      } catch (e) {
        next(e);
      }
    }
  );

  router.post(
    "/resend-verification",
    authMiddleware,
    strictLimiter,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const result = await authService.resendVerificationEmail(req.user!.sub);
        res.json(result);
      } catch (e) {
        next(e);
      }
    }
  );

  router.post("/logout", (_req: Request, res: Response) => {
    clearAuthCookie(res);
    res.status(204).send();
  });

  return router;
}
