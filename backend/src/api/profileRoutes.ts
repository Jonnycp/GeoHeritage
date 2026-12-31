import { Router } from "express";
import { z } from "zod";
import { requireAuth, requireRole } from "../middleware/auth.ts";
import { validate } from "../middleware/validate.ts";
import { ProfileService } from "../services/ProfileService.ts";
import { SocialService } from "../services/SocialService.ts";

export const profileRoutes = Router()
  .use(requireAuth, requireRole("player"))
  .get("/me/profile", async (req, res) => res.json(await ProfileService.stats(req.user!)))
  .get("/me/cards", async (req, res) => res.json(await ProfileService.cards(req.user!)))
  .get("/me/diary", async (req, res) => res.json(await ProfileService.diary(req.user!)))
  .get(
    "/leaderboard",
    validate(z.object({ period: z.enum(["week", "all"]).default("week"), scope: z.enum(["all", "friends"]).default("all") }), "query"),
    async (req, res) => {
      const q = req.query as { period: "week" | "all"; scope: "all" | "friends" };
      res.json(await SocialService.leaderboard(req.user!, q.period, q.scope));
    },
  )
  .get("/friends", async (req, res) => res.json(await SocialService.friends(req.user!)))
  .get("/friends/requests", async (req, res) => res.json(await SocialService.requests(req.user!)))
  .post("/friends/requests", validate(z.object({ nickname: z.string().trim().min(3).max(16) })), async (req, res) => {
    res.status(201).json(await SocialService.sendRequest(req.user!, req.body.nickname));
  })
  .post("/friends/requests/:id/:action", async (req, res) => {
    const action = req.params.action;
    if (action !== "accept" && action !== "decline") return res.status(404).end();
    res.json(await SocialService.answer(req.user!, String(req.params.id), action === "accept"));
  });
