import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { z } from "zod";
import { validate } from "../middleware/validate.ts";
import { requireAuth } from "../middleware/auth.ts";
import { AuthService } from "../services/AuthService.ts";
import { ProfileService } from "../services/ProfileService.ts";

const email = z.string().trim().toLowerCase().email().max(120);
const nickname = z.string().trim().min(3).max(16).regex(/^[\p{L}\p{N} _.-]+$/u, "Caratteri non ammessi");

const requestSchema = z.object({
  email,
  /** Se presente, si verifica prima che email/nickname siano liberi. */
  signup: z.object({ nickname: nickname.optional() }).optional(),
});

const verifySchema = z.object({
  email,
  code: z.string().regex(/^\d{6}$/),
  player: z.object({ nickname, enteCode: z.string().trim().min(3).max(40) }).optional(),
  ente: z
    .object({
      name: z.string().trim().min(3).max(80),
      city: z.string().trim().min(2).max(60),
      address: z.string().trim().min(3).max(120),
      vatNumber: z.string().trim().regex(/^[A-Za-z0-9]{11,16}$/, "Partita IVA o codice fiscale non valido"),
      phone: z.string().trim().max(30).optional(),
      website: z.string().trim().url().max(200).optional().or(z.literal("").transform(() => undefined)),
    })
    .optional(),
});

/** Anti-botting sugli OTP: massimo 8 richieste ogni 15 minuti per IP. */
const otpLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 8, standardHeaders: true, legacyHeaders: false });

export const authRoutes = Router()
  .post("/otp/request", otpLimiter, validate(requestSchema), async (req, res) => {
    const body = req.body as z.infer<typeof requestSchema>;
    if (body.signup) await AuthService.precheckSignup(body.email, body.signup.nickname);
    await AuthService.requestOtp(body.email);
    res.status(202).json({ ok: true });
  })
  .post("/otp/verify", otpLimiter, validate(verifySchema), async (req, res) => {
    const body = req.body as z.infer<typeof verifySchema>;
    const session = await AuthService.verifyOtp(body.email, body.code, {
      ...(body.player ? { player: body.player } : {}),
      ...(body.ente ? { ente: body.ente } : {}),
      ...(req.headers["user-agent"] ? { userAgent: req.headers["user-agent"] } : {}),
    });
    res.json(session);
  })
  .get("/me", requireAuth, async (req, res) => {
    res.json(await ProfileService.me(req.user!));
  })
  .post("/logout", requireAuth, async (req, res) => {
    await AuthService.logout(req.auth!.sid);
    res.status(204).end();
  });
