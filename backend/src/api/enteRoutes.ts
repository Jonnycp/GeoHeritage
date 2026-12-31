import type { Request, RequestHandler } from "express";
import { mkdirSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { resolve } from "node:path";
import { Router } from "express";
import multer from "multer";
import { Types } from "mongoose";
import { z } from "zod";
import type { EnteRouteDraft } from "@geoheritage/types";
import { EnteService } from "../services/EnteService.ts";
import { badRequest } from "../utils/errors.ts";
import { parseEnteRouteDraft, parsePublishRequest } from "./enteSchemas.ts";

const createQrSchema = z.object({
  label: z.string().trim().min(1).max(80),
  placement: z.string().trim().min(1).max(120),
});
const updateQrSchema = z
  .object({
    label: z.string().trim().min(1).max(80).optional(),
    placement: z.string().trim().min(1).max(120).optional(),
    isPrimary: z.boolean().optional(),
  })
  .refine((patch) => Object.keys(patch).length > 0);

const mediaExtensions: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "audio/mpeg": ".mp3",
  "audio/mp4": ".m4a",
  "audio/ogg": ".ogg",
  "audio/webm": ".webm",
  "audio/aac": ".aac",
};
const mediaDirectory = resolve(process.env.MEDIA_DIR ?? "media");
mkdirSync(mediaDirectory, { recursive: true });
const upload = multer({
  storage: multer.diskStorage({
    destination: mediaDirectory,
    filename: (_req, file, callback) => {
      const extension = mediaExtensions[file.mimetype];
      if (!extension) return callback(new Error("Formato file non supportato."), "");
      callback(null, `${randomUUID()}${extension}`);
    },
  }),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => callback(null, Object.hasOwn(mediaExtensions, file.mimetype)),
});

export interface EnteRouteAuthorization {
  requireApprovedEnte: RequestHandler;
  resolveEnteId: (request: Request) => Types.ObjectId;
}

export function createEnteRoutes(authorization: EnteRouteAuthorization) {
  const router = Router();
  router.use(authorization.requireApprovedEnte);

  router.get("/dashboard", async (req, res) => {
    res.json(await EnteService.dashboard(authorization.resolveEnteId(req)));
  });

  router.get("/routes", async (req, res) => {
    res.json(await EnteService.routes(authorization.resolveEnteId(req)));
  });

  router.post("/routes", async (req, res) => {
    const draft: EnteRouteDraft = parseEnteRouteDraft(req.body);
    res.status(201).json(await EnteService.createRoute(authorization.resolveEnteId(req), draft));
  });

  router.get("/routes/:id", async (req, res) => {
    res.json(await EnteService.route(authorization.resolveEnteId(req), req.params.id));
  });

  router.put("/routes/:id", async (req, res) => {
    const draft: EnteRouteDraft = parseEnteRouteDraft(req.body);
    res.json(await EnteService.saveRoute(authorization.resolveEnteId(req), req.params.id, draft));
  });

  router.delete("/routes/:id", async (req, res) => {
    await EnteService.deleteRoute(authorization.resolveEnteId(req), req.params.id);
    res.status(204).end();
  });

  router.post("/routes/:id/publish", async (req, res) => {
    const { publish } = parsePublishRequest(req.body);
    res.json(await EnteService.publishRoute(authorization.resolveEnteId(req), req.params.id, publish));
  });

  router.get("/routes/:id/preview", async (req, res) => {
    res.json(await EnteService.preview(authorization.resolveEnteId(req), req.params.id));
  });

  router.get("/qrcodes", async (req, res) => {
    res.json(await EnteService.qrCodes(authorization.resolveEnteId(req)));
  });

  router.get("/qrcodes/stats", async (req, res) => {
    res.json(await EnteService.qrStats(authorization.resolveEnteId(req)));
  });

  router.post("/qrcodes", async (req, res) => {
    const result = createQrSchema.safeParse(req.body);
    if (!result.success) throw badRequest("VALIDATION_ERROR", "Dati del QR non validi.", result.error.issues);
    res.status(201).json(await EnteService.createQrCode(authorization.resolveEnteId(req), result.data));
  });

  router.patch("/qrcodes/:id", async (req, res) => {
    const result = updateQrSchema.safeParse(req.body);
    if (!result.success) throw badRequest("VALIDATION_ERROR", "Modifica QR non valida.", result.error.issues);
    res.json(await EnteService.updateQrCode(authorization.resolveEnteId(req), req.params.id, result.data));
  });

  router.delete("/qrcodes/:id", async (req, res) => {
    await EnteService.deleteQrCode(authorization.resolveEnteId(req), req.params.id);
    res.status(204).end();
  });

  router.get("/players", async (req, res) => {
    res.json(await EnteService.players(authorization.resolveEnteId(req)));
  });

  router.post(
    "/media",
    (req, res, next) => {
      upload.single("file")(req, res, (error) => {
        if (error instanceof multer.MulterError) {
          return next(badRequest("INVALID_MEDIA", error.message));
        }
        next(error);
      });
    },
    (req, res, next) => {
      if (!req.file) return next(badRequest("INVALID_MEDIA", "Carica un'immagine o un file audio valido."));
      const baseUrl = process.env.PUBLIC_APP_URL?.replace(/\/$/, "") ?? "";
      res.status(201).json({ url: `${baseUrl}/media/${req.file.filename}` });
    },
  );

  return router;
}
