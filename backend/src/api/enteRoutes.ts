import type { Request, RequestHandler } from "express";
import { Router } from "express";
import { Types } from "mongoose";
import type { EnteRouteDraft } from "@geoheritage/types";
import { EnteService } from "../services/EnteService.ts";
import { parseEnteRouteDraft, parsePublishRequest } from "./enteSchemas.ts";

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

  return router;
}
