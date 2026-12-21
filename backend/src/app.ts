import fs from "node:fs";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { env } from "./config/env.ts";
import { errorHandler, notFoundHandler } from "./middleware/errors.ts";
import { sanitize } from "./middleware/validate.ts";
import { authRoutes } from "./api/authRoutes.ts";
import { publicRoutes } from "./api/publicRoutes.ts";
import { routeRoutes } from "./api/routeRoutes.ts";
import { syncRoutes } from "./api/syncRoutes.ts";
import { profileRoutes } from "./api/profileRoutes.ts";
import { enteRoutes } from "./api/enteRoutes.ts";

/**
 * Livello API (routing HTTP) dell'architettura a livelli:
 * api/* -> services/* (logica di business) -> data/repositories/* (DAO/ODM Mongoose).
 */
export function createApp() {
  fs.mkdirSync(env.mediaDir, { recursive: true });
  const app = express();
  app.set("trust proxy", 1);
  app.disable("x-powered-by");
  app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
  app.use(
    cors({
      origin: (origin, cb) =>
        cb(null, !origin || origin === env.publicAppUrl || (!env.isProduction && /^https?:\/\/(localhost|127\.0\.0\.1|192\.168\.|10\.)/.test(origin))),
    }),
  );
  app.use(express.json({ limit: "1mb" }));
  app.use(sanitize);
  // Rate limit globale anti-DoS (in produzione anche su NGINX).
  app.use("/api", rateLimit({ windowMs: 60 * 1000, limit: 300, standardHeaders: true, legacyHeaders: false }));

  app.use("/media", express.static(env.mediaDir, { maxAge: "30d", immutable: true }));
  app.use("/api", publicRoutes);
  app.use("/api/auth", authRoutes);
  app.use("/api/routes", routeRoutes);
  app.use("/api/sync", syncRoutes);
  app.use("/api/ente", enteRoutes);
  app.use("/api", profileRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
