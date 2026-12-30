import type { Types } from "mongoose";
import type { CollectedCard, DiaryEntry, IllustrationKind, Me, ProfileStats } from "@geoheritage/types";
import type { UserDoc } from "../data/models/User.ts";
import { UserRepository } from "../data/repositories/UserRepository.ts";
import { RunRepository } from "../data/repositories/RunRepository.ts";
import { RouteModel } from "../data/models/Route.ts";
import { RouteRepository } from "../data/repositories/RouteRepository.ts";
import { BADGES } from "./BadgeCatalog.ts";
import { levelFromXp, streak } from "./levels.ts";

const NEW_BADGE_MS = 3 * 24 * 3600 * 1000;

export const ProfileService = {
  async me(user: UserDoc): Promise<Me> {
    const lv = levelFromXp(user.xp ?? 0);
    let homeEnte: Me["homeEnte"];
    if (user.homeEnteId) {
      const e = await UserRepository.findById(user.homeEnteId);
      if (e) homeEnte = { id: String(e._id), name: e.ente?.name ?? e.nickname, ...(e.userImageUrl ? { userImageUrl: e.userImageUrl } : {}) };
    }
    return {
      id: String(user._id),
      email: user.email,
      nickname: user.nickname,
      ...(user.userImageUrl ? { userImageUrl: user.userImageUrl } : {}),
      role: user.role as Me["role"],
      level: lv.level,
      xp: user.xp ?? 0,
      xpLevelStart: lv.start,
      xpForNextLevel: lv.next,
      totalPoints: user.totalPoints ?? 0,
      ...(homeEnte ? { homeEnte } : {}),
      ...(user.ente
        ? {
            ente: {
              name: user.ente.name,
              city: user.ente.city,
              address: user.ente.address,
              vatNumber: user.ente.vatNumber,
              status: user.ente.status as "pending" | "approved" | "rejected",
              ...(user.ente.phone ? { phone: user.ente.phone } : {}),
              ...(user.ente.website ? { website: user.ente.website } : {}),
              ...(user.ente.rejectionReason ? { rejectionReason: user.ente.rejectionReason } : {}),
            },
          }
        : {}),
      createdAt: (user as unknown as { createdAt: Date }).createdAt?.toISOString?.() ?? new Date().toISOString(),
    };
  },

  async stats(user: UserDoc): Promise<ProfileStats> {
    const runs = await RunRepository.byUser(user._id);
    const friends = await UserRepository.findManyByIds(user.friends ?? []);
    const active = await RunRepository.activeByUsers(
      friends.map((f) => f._id as Types.ObjectId),
      new Date(Date.now() - 30 * 60 * 1000),
    );
    const owned = new Map((user.badges ?? []).map((b) => [b.id, b.unlockedAt]));
    return {
      streakDays: streak(user.activeDays ?? []),
      routesCompleted: runs.filter((r) => r.status === "completed").length,
      stopsCompleted: runs.reduce((n, r) => n + r.completedStopIds.length, 0),
      totalPoints: user.totalPoints ?? 0,
      badges: BADGES.map((b) => {
        const at = owned.get(b.id);
        return {
          ...b,
          ...(at ? { unlockedAt: at.toISOString(), isNew: Date.now() - at.getTime() < NEW_BADGE_MS } : {}),
        };
      }),
      friendsCount: friends.length,
      friendsPlayingNow: new Set(active.map((r) => String(r.userId))).size,
      friendPreview: friends.slice(0, 4).map((f) => ({ id: String(f._id), nickname: f.nickname, ...(f.userImageUrl ? { userImageUrl: f.userImageUrl } : {}) })),
    };
  },

  /** Collezione carte: carte sbloccate + carte bloccate dei percorsi iniziati. */
  async cards(user: UserDoc): Promise<CollectedCard[]> {
    const runs = await RunRepository.byUser(user._id);
    const routeIds = [...new Set(runs.map((r) => String(r.routeId)))];
    const routes = await RouteModel.find({ _id: { $in: routeIds } });
    const counts = await RunRepository.stopCompletionCounts(routes.map((r) => r._id));
    const players = await RunRepository.playersOfRoutes(routes.map((r) => r._id));
    const cards: CollectedCard[] = [];
    for (const route of routes) {
      const myRuns = runs.filter((r) => String(r.routeId) === String(route._id));
      const done = new Map<string, Date>();
      for (const run of myRuns) for (const s of run.completedStopIds) if (!done.has(s)) done.set(s, run.lastEventAt ?? run.startedAt);
      const total = players.find((p) => String(p._id) === String(route._id))?.users ?? 1;
      for (const stop of route.stops) {
        const n = counts.find((c) => String(c._id.routeId) === String(route._id) && c._id.stopId === stop.id)?.n ?? 0;
        const at = done.get(stop.id);
        cards.push({
          id: `${route._id}:${stop.id}`,
          routeId: String(route._id),
          routeTitle: route.title,
          stopId: stop.id,
          title: stop.card?.title || stop.shortName || stop.name || "",
          ...(stop.card?.imageUrl || stop.imageUrl ? { imageUrl: (stop.card?.imageUrl || stop.imageUrl) as string } : {}),
          landmarkType: (stop.landmarkType ?? "square") as IllustrationKind,
          ...(stop.card?.year ? { year: stop.card.year } : {}),
          ...(at ? { collectedAt: at.toISOString() } : {}),
          rarityPercent: Math.round((n / Math.max(1, total)) * 100),
          favorite: false,
          locked: !at,
        });
      }
    }
    return cards;
  },

  /** Diario: una voce per partita (le foto restano sul dispositivo del giocatore). */
  async diary(user: UserDoc): Promise<DiaryEntry[]> {
    const runs = await RunRepository.byUser(user._id);
    const routes = await RouteModel.find({ _id: { $in: runs.map((r) => r.routeId) } }, { title: 1, stops: 1 });
    return runs
      .filter((r) => r.status !== "abandoned")
      .map((r) => {
        const route = routes.find((x) => String(x._id) === String(r.routeId));
        return {
          runId: String(r._id),
          routeId: String(r.routeId),
          routeTitle: route?.title ?? "Percorso",
          date: r.startedAt.toISOString(),
          status: r.status === "completed" ? "completed" : "in_progress",
          stopsDone: r.completedStopIds.length,
          stopsTotal: route?.stops.length ?? 0,
          ...(r.finishedAt ? { durationSeconds: Math.round((r.finishedAt.getTime() - r.startedAt.getTime()) / 1000) } : {}),
          points: r.points,
          photos: [],
        } satisfies DiaryEntry;
      });
  },

  routeTitle: async (id: string) => (await RouteRepository.findById(id))?.title,
};
