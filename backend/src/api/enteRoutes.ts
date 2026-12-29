import { Router } from "express";
import { randomBytes } from "node:crypto";
import path from "node:path";
import multer from "multer";
import { z } from "zod";
import { env } from "../config/env.ts";
import { requireApprovedEnte, requireAuth, requireRole } from "../middleware/auth.ts";
import { validate } from "../middleware/validate.ts";
import { EnteService } from "../services/EnteService.ts";
import { ProfileService } from "../services/ProfileService.ts";
import { RouteService } from "../services/RouteService.ts";
import { badRequest } from "../utils/errors.ts";
import type { EnteRouteDraft } from "@geoheritage/types";

// Le bozze possono essere incomplete: la completezza si controlla alla pubblicazione (EnteService.assertComplete).
const option = z.object({ id: z.string().min(1).max(40), label: z.string().trim().max(160) });
const challenge = z.discriminatedUnion("type", [
  z.object({
    id: z.string().optional(),
    type: z.literal("quiz"),
    points: z.number().int().min(0).max(500),
    question: z.string().trim().max(300),
    options: z.array(option).max(6),
    correctOptionId: z.string(),
    timeLimitSeconds: z.number().int().min(5).max(120),
    explanation: z.object({ title: z.string().max(120), text: z.string().max(600) }).optional(),
    mascotHint: z.string().max(140).optional(),
  }),
  z.object({
    id: z.string().optional(),
    type: z.literal("detail"),
    points: z.number().int().min(0).max(500),
    instruction: z.string().trim().max(200),
    viewfinderHint: z.string().max(80),
    referenceImageUrl: z.string().max(300),
    similarityThreshold: z.number().min(0.2).max(0.95),
    mascotHint: z.string().max(140).optional(),
  }),
  z.object({
    id: z.string().optional(),
    type: z.literal("chronology"),
    points: z.number().int().min(0).max(500),
    instruction: z.string().trim().max(200),
    items: z.array(option).max(8),
    mascotHint: z.string().max(140).optional(),
  }),
  z.object({ id: z.string().optional(), type: z.literal("photo"), points: z.number().int().min(0).max(500), instruction: z.string().trim().max(200), mascotHint: z.string().max(140).optional() }),
]);
const stop = z.object({
  id: z.string().optional(),
  order: z.number().optional(),
  name: z.string().trim().min(1).max(80),
  shortName: z.string().trim().max(24).default(""),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  color: z.enum(["secondary", "primary", "yellow", "coral", "navy"]).default("secondary"),
  landmarkType: z.enum(["square", "arch", "basilica", "cathedral", "castle", "campus"]).default("square"),
  imageUrl: z.string().max(300).optional(),
  story: z.object({
    title: z.string().max(120).default(""),
    text: z.string().max(4000).default(""),
    funFact: z.string().max(400).optional(),
    audioUrl: z.string().max(300).optional(),
    audioDurationSeconds: z.number().optional(),
  }),
  challenges: z.array(challenge).max(4),
  card: z.object({ title: z.string().max(40), imageUrl: z.string().max(300).optional(), year: z.string().max(30).optional() }),
  arrivalPoints: z.number().int().min(0).max(500).default(30),
});
const draftSchema = z.object({
  title: z.string().trim().min(3).max(80),
  description: z.string().trim().max(600).default(""),
  area: z.string().trim().max(80).default(""),
  imageUrl: z.string().max(300).optional(),
  difficulty: z.enum(["facile", "media", "difficile"]),
  durationMinutes: z.number().int().min(10).max(600),
  stops: z.array(stop).max(15),
  finale: z.object({
    type: z.enum(["chest", "boss", "inventory", "chest_boss"]),
    points: z.number().int().min(0).max(1000),
    bossName: z.string().max(60).optional(),
    bossQuestions: z.array(z.object({ id: z.string().optional(), question: z.string().trim().max(300), options: z.array(option).max(6), correctOptionId: z.string() })).max(8).optional(),
  }),
});

const upload = multer({
  storage: multer.diskStorage({
    destination: env.mediaDir,
    filename: (_req, file, cb) => cb(null, `${randomBytes(12).toString("hex")}${path.extname(file.originalname).toLowerCase().slice(0, 6)}`),
  }),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => cb(null, /^(image\/(png|jpe?g|webp|svg\+xml)|audio\/(mpeg|mp4|ogg|webm|aac))$/.test(file.mimetype)),
});

export const enteRoutes = Router()
  .use(requireAuth, requireRole("ente"))
  /** Stato della candidatura: accessibile anche agli enti in attesa. */
  .get("/status", async (req, res) => res.json(await ProfileService.me(req.user!)))
  .use(requireApprovedEnte)
  .get("/dashboard", async (req, res) => res.json(await EnteService.dashboard(req.user!)))
  .get("/routes", async (req, res) => res.json(await EnteService.routes(req.user!)))
  .post("/routes", validate(draftSchema), async (req, res) => res.status(201).json(await EnteService.saveRoute(req.user!, req.body as EnteRouteDraft)))
  .get("/routes/:id", async (req, res) => res.json(await EnteService.getRoute(req.user!, String(req.params.id))))
  .put("/routes/:id", validate(draftSchema), async (req, res) => res.json(await EnteService.saveRoute(req.user!, req.body as EnteRouteDraft, String(req.params.id))))
  .delete("/routes/:id", async (req, res) => {
    await EnteService.deleteRoute(req.user!, String(req.params.id));
    res.status(204).end();
  })
  .post("/routes/:id/publish", validate(z.object({ publish: z.boolean() })), async (req, res) => res.json(await EnteService.publish(req.user!, String(req.params.id), req.body.publish)))
  /** Anteprima: lo stesso pacchetto che riceverà il giocatore. */
  .get("/routes/:id/preview", async (req, res) => {
    await EnteService.ownedRoute(req.user!, String(req.params.id));
    res.json(await RouteService.package(String(req.params.id), true));
  })
  .get("/qrcodes", async (req, res) => res.json(await EnteService.qrCodes(req.user!)))
  .get("/qrcodes/stats", async (req, res) => res.json(await EnteService.qrStats(req.user!)))
  .post("/qrcodes", validate(z.object({ label: z.string().trim().min(2).max(60), placement: z.string().trim().max(80).default("") })), async (req, res) =>
    res.status(201).json(await EnteService.createQr(req.user!, req.body.label, req.body.placement)),
  )
  .patch("/qrcodes/:id", validate(z.object({ label: z.string().trim().min(2).max(60).optional(), placement: z.string().trim().max(80).optional() })), async (req, res) =>
    res.json(await EnteService.updateQr(req.user!, String(req.params.id), req.body)),
  )
  .get("/players", async (req, res) => res.json(await EnteService.players(req.user!)))
  .post("/media", upload.single("file"), (req, res) => {
    if (!req.file) throw badRequest("FILE_INVALID", "Formato non supportato (immagini PNG/JPG/WebP/SVG o audio) o file oltre 8 MB.");
    res.status(201).json({ url: `/media/${req.file.filename}` });
  });
