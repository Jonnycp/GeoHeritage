import { Router } from "express";
import { z } from "zod";
import { env, gameRules } from "../config/env.ts";
import type { RemoteAppConfig } from "@geoheritage/types";
import { validate } from "../middleware/validate.ts";
import { EnteService } from "../services/EnteService.ts";

const config: RemoteAppConfig = {
  geofence: gameRules.geofence,
  sync: { retryIntervalMs: 30_000, maxBatch: 50 },
  nearbyRadiusMeters: gameRules.nearbyRadiusMeters,
  map: {
    styleUrl: "https://tiles.openfreemap.org/styles/liberty",
    tileHosts: ["tiles.openfreemap.org"],
    offlineZoom: [13, 17],
  },
  version: "1.0.0",
};

export const publicRoutes = Router()
  .get("/health", (_req, res) => res.json({ ok: true, time: Date.now() }))
  /** Parametri runtime per l'AppConfigManager (Singleton) del client. */
  .get("/config", (_req, res) => {
    res.set("Cache-Control", "public, max-age=300");
    res.json(config);
  })
  .get("/entes/qr/:code", validate(z.object({ code: z.string().trim().min(3).max(40) }), "params"), async (req, res) => {
    res.json(await EnteService.lookupQr(String(req.params.code)));
  })
  .get("/app-url", (_req, res) => res.json({ url: env.publicAppUrl }));
