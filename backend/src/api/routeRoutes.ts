import { Router } from "express";
import { z } from "zod";
import type { Types } from "mongoose";
import { requireAuth } from "../middleware/auth.ts";
import { validate } from "../middleware/validate.ts";
import { RouteService } from "../services/RouteService.ts";
import { gameRules } from "../config/env.ts";

const nearbySchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
  radius: z.coerce.number().min(100).max(50_000).default(gameRules.nearbyRadiusMeters),
  filter: z.enum(["all", "new", "friends"]).default("all"),
});

export const routeRoutes = Router()
  .use(requireAuth)
  .get("/nearby", validate(nearbySchema, "query"), async (req, res) => {
    const q = req.query as unknown as z.infer<typeof nearbySchema>;
    res.json(await RouteService.nearby(q.lat, q.lng, q.radius, q.filter, (req.user!.friends ?? []) as Types.ObjectId[]));
  })
  .get("/", validate(z.object({ ids: z.string().max(2000) }), "query"), async (req, res) => {
    res.json(await RouteService.byIds(String(req.query.ids).split(",").filter(Boolean)));
  })
  .get("/:id", async (req, res) => {
    res.json(await RouteService.summary(String(req.params.id)));
  })
  /** Pacchetto culturale per il gioco offline. */
  .get("/:id/package", async (req, res) => {
    res.json(await RouteService.package(String(req.params.id)));
  });
