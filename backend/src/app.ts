import fs from "node:fs";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./config/env.ts";
import { authRoutes } from "./api/authRoutes.ts";
import { createEnteRoutes, type EnteRouteAuthorization } from "./api/enteRoutes.ts";
import { profileRoutes } from "./api/profileRoutes.ts";
import { publicRoutes } from "./api/publicRoutes.ts";
import { requireApprovedEnte, requireAuth, requireRole } from "./middleware/auth.ts";
import { errorHandler, notFoundHandler } from "./middleware/errors.ts";
import { sanitize } from "./middleware/validate.ts";
import { AppError } from "./utils/errors.ts";
import { routeRoutes } from "./api/routeRoutes.ts";
import { syncRoutes } from "./api/syncRoutes.ts";

export function createApp() {
  fs.mkdirSync(env.mediaDir, { recursive: true });
  const app = express();
  const enteAuth = express.Router().use(requireAuth, requireRole("ente"), requireApprovedEnte);
  const enteAuthorization: EnteRouteAuthorization = {
    requireApprovedEnte: enteAuth,
    resolveEnteId: (request) => {
      if (!request.user) throw new AppError(401, "UNAUTHORIZED", "Accesso richiesto.");
      return request.user._id;
    },
  };

  app.set("trust proxy", 1);
  app.disable("x-powered-by");
  app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
  app.use(
    cors({
      origin: (origin, cb) =>
        cb(
          null,
          !origin ||
            origin === env.publicAppUrl ||
            (!env.isProduction && /^https?:\/\/(localhost|127\.0\.0\.1|192\.168\.|10\.)/.test(origin)),
        ),
    }),
  );
  app.use(express.json({ limit: "1mb" }));
  app.use(sanitize);
  app.use("/media", express.static(env.mediaDir, { maxAge: "30d", immutable: true }));

  app.get("/health", (_req, res) => {
    res.status(200).json({ status: "ok" });
  });
  app.use("/api", publicRoutes);
  app.use("/api/auth", authRoutes);
  app.use("/api/ente", createEnteRoutes(enteAuthorization));
  app.use("/api/routes", routeRoutes);
  app.use("/api/sync", syncRoutes);
  app.use("/api", profileRoutes);
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}