import type { RemoteAppConfig } from "@geoheritage/types";
import { Router } from "express";
import { EnteService } from "../services/EnteService.ts";
import { gameRules } from "../config/env.ts";

const config: RemoteAppConfig = {
  geofence: gameRules.geofence,
  sync: { retryIntervalMs: 15000, maxBatch: 50 },
  nearbyRadiusMeters: 5000,
  map: {
    styleUrl: process.env.MAP_STYLE_URL ?? "https://tiles.openfreemap.org/styles/liberty",
    tileHosts: ["tiles.openfreemap.org"],
    offlineZoom: [12, 18],
  },
  version: "1",
};

export const publicRoutes = Router();

publicRoutes.get("/ente/:qrCodeId", async (req, res) => {
  res.json(await EnteService.lookupEnteByQrCode(req.params.qrCodeId));
});

publicRoutes.get("/config", (_req, res) => {
  res.json(config);
});
