import express from "express";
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
  const app = express();
  const enteAuth = express.Router().use(requireAuth, requireRole("ente"), requireApprovedEnte);
  const enteAuthorization: EnteRouteAuthorization = {
    requireApprovedEnte: enteAuth,
    resolveEnteId: (request) => {
      if (!request.user) throw new AppError(401, "UNAUTHORIZED", "Accesso richiesto.");
      return request.user._id;
    },
  };

  app.use(express.json());
  app.use(sanitize);

  app.get("/health", (_req, res) => {
    res.status(200).json({ status: "ok" });
  });
  app.use("/api", publicRoutes);
  app.use("/api/auth", authRoutes);
  app.use("/api", profileRoutes);
  app.use("/api/ente", createEnteRoutes(enteAuthorization));
  app.use("/api/routes", routeRoutes);
  app.use("/api/sync", syncRoutes);
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}