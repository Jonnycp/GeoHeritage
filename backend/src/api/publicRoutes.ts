import type { RemoteAppConfig } from "@geoheritage/types";
import { Router } from "express";
import { EnteService } from "../services/EnteService.ts";
import { gameRules } from "../config/env.ts";

const config: RemoteAppConfig = {
  geofence: gameRules.geofence,
  sync: { retryIntervalMs: 30_000, maxBatch: 50 },
  nearbyRadiusMeters: gameRules.nearbyRadiusMeters,
  map: {
    styleUrl: process.env.MAP_STYLE_URL ?? "https://tiles.openfreemap.org/styles/liberty",
    tileHosts: ["tiles.openfreemap.org"],
    offlineZoom: [13, 17],
  },
  version: "1",
};

const RESERVED_ENTE_PATHS = new Set(["dashboard", "routes", "qrcodes", "players", "media"]);

export const publicRoutes = Router();

publicRoutes.get("/ente/:qrCodeId", async (req, res, next) => {
  if (RESERVED_ENTE_PATHS.has(req.params.qrCodeId)) return next();
  res.json(await EnteService.lookupEnteByQrCode(req.params.qrCodeId));
});

publicRoutes.get("/config", (_req, res) => {
  res.json(config);
});
