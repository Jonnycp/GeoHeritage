import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { z } from "zod";
import { requireAuth, requireRole } from "../middleware/auth.ts";
import { validate } from "../middleware/validate.ts";
import { SyncService } from "../services/SyncService.ts";
import type { SyncRequest } from "@geoheritage/types";

const location = z.object({
  lat: z.number(),
  lng: z.number(),
  accuracy: z.number(),
  timestamp: z.number(),
  speed: z.number().nullable().optional(),
});
const answer = z.discriminatedUnion("type", [
  z.object({ type: z.literal("quiz"), optionId: z.string().nullable(), timedOut: z.boolean() }),
  z.object({ type: z.literal("detail"), similarity: z.number().min(0).max(1), matched: z.boolean() }),
  z.object({ type: z.literal("chronology"), order: z.array(z.string()).max(20) }),
  z.object({ type: z.literal("photo"), taken: z.boolean() }),
]);
const payload = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("RUN_STARTED"), routeId: z.string() }),
  z.object({ kind: z.literal("STOP_REACHED"), routeId: z.string(), stopId: z.string() }),
  z.object({ kind: z.literal("CHALLENGE_COMPLETED"), routeId: z.string(), stopId: z.string(), challengeId: z.string(), answer, elapsedMs: z.number().min(0) }),
  z.object({ kind: z.literal("STOP_COMPLETED"), routeId: z.string(), stopId: z.string() }),
  z.object({
    kind: z.literal("FINALE_COMPLETED"),
    routeId: z.string(),
    answers: z.object({ order: z.array(z.string()).max(30).optional(), boss: z.array(z.object({ questionId: z.string(), optionId: z.string() })).max(20).optional() }),
    livesLeft: z.number().min(0).max(10),
  }),
  z.object({ kind: z.literal("ROUTE_RATED"), routeId: z.string(), rating: z.number().int().min(1).max(5) }),
  z.object({ kind: z.literal("RUN_ABANDONED"), routeId: z.string() }),
]);
const syncSchema = z.object({
  deviceId: z.string().max(64),
  signature: z.string().regex(/^[0-9a-f]{64}$/),
  events: z
    .array(z.object({ id: z.string().uuid(), runId: z.string().uuid(), createdAt: z.number(), location: location.optional(), payload }))
    .min(1)
    .max(50),
});

/** Rate limit dedicato all'endpoint di sincronizzazione (anti-botting). */
const syncLimiter = rateLimit({ windowMs: 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false });

export const syncRoutes = Router()
  .use(requireAuth, requireRole("player"))
  .post("/", syncLimiter, async (req, res, next) => {
    // La firma HMAC va verificata sul JSON originale degli eventi: validiamo senza trasformare.
    const parsed = syncSchema.safeParse(req.body);
    if (!parsed.success) return validate(syncSchema)(req, res, next);
    res.json(await SyncService.process(req.user!, req.auth!.syncKey, req.body as SyncRequest));
  });
