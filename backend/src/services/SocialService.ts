import type { Types } from "mongoose";
import type { Friend, FriendRequest, LeaderboardEntry } from "@geoheritage/types";
import type { UserDoc } from "../data/models/User.ts";
import { RouteModel } from "../data/models/Route.ts";
import { UserRepository } from "../data/repositories/UserRepository.ts";
import { RunRepository, ScoreRepository } from "../data/repositories/RunRepository.ts";
import { SocialRepository } from "../data/repositories/SocialRepository.ts";
import { AppError, notFound } from "../utils/errors.ts";
import { levelFromXp } from "./levels.ts";

const pub = (u: UserDoc) => ({ id: String(u._id), nickname: u.nickname, avatarSeed: u.avatarSeed, level: levelFromXp(u.xp ?? 0).level });

/** Lunedì 00:00 UTC della settimana corrente. */
function weekStart() {
  const d = new Date();
  const day = (d.getUTCDay() + 6) % 7;
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() - day);
  return d;
}

export const SocialService = {
  async friends(user: UserDoc): Promise<Friend[]> {
    const friends = (await UserRepository.findManyByIds(user.friends ?? [])) as unknown as UserDoc[];
    const active = await RunRepository.activeByUsers(friends.map((f) => f._id), new Date(Date.now() - 30 * 60 * 1000));
    const routes = await RouteModel.find({ _id: { $in: active.map((r) => r.routeId) } }, { title: 1 });
    return friends
      .map((f) => {
        const run = active.find((r) => String(r.userId) === String(f._id));
        const title = run ? routes.find((r) => String(r._id) === String(run.routeId))?.title : undefined;
        return {
          ...pub(f),
          points: f.totalPoints ?? 0,
          isPlaying: Boolean(run),
          ...(title ? { currentRouteTitle: title } : {}),
          ...(f.lastActiveAt ? { lastSeenAt: f.lastActiveAt.toISOString() } : {}),
        };
      })
      .sort((a, b) => Number(b.isPlaying) - Number(a.isPlaying) || b.points - a.points);
  },

  async requests(user: UserDoc): Promise<FriendRequest[]> {
    const reqs = await SocialRepository.pendingFor(user._id);
    const senders = (await UserRepository.findManyByIds(reqs.map((r) => r.from))) as unknown as UserDoc[];
    return reqs.flatMap((r) => {
      const s = senders.find((u) => String(u._id) === String(r.from));
      return s ? [{ id: String(r._id), from: { ...pub(s), points: s.totalPoints ?? 0 }, createdAt: r.createdAt.toISOString() }] : [];
    });
  },

  async sendRequest(user: UserDoc, nickname: string) {
    const target = await UserRepository.findByNickname(nickname);
    if (!target || target.role !== "player") throw notFound("Giocatore");
    if (String(target._id) === String(user._id)) throw new AppError(400, "SELF", "Non puoi aggiungere te stesso!");
    if ((user.friends ?? []).some((f) => String(f) === String(target._id)))
      throw new AppError(409, "ALREADY_FRIENDS", "Siete già amici.");
    const existing = await SocialRepository.findBetween(user._id, target._id as Types.ObjectId);
    if (existing) {
      // Se l'altro aveva già chiesto l'amicizia, la richiesta incrociata la accetta.
      if (String(existing.to) === String(user._id)) return this.answer(user, String(existing._id), true);
      return { status: "pending" as const };
    }
    await SocialRepository.create(user._id, target._id as Types.ObjectId);
    return { status: "pending" as const };
  },

  async answer(user: UserDoc, requestId: string, accept: boolean) {
    const req = await SocialRepository.findById(requestId);
    if (!req || String(req.to) !== String(user._id) || req.status !== "pending") throw notFound("Richiesta");
    await SocialRepository.setStatus(req._id, accept ? "accepted" : "declined");
    if (accept) await UserRepository.addFriendship(req.from, req.to);
    return { status: accept ? ("accepted" as const) : ("declined" as const) };
  },

  async leaderboard(user: UserDoc, period: "week" | "all", scope: "all" | "friends"): Promise<LeaderboardEntry[]> {
    const since = period === "week" ? weekStart() : null;
    const ids = scope === "friends" ? [user._id, ...(user.friends ?? [])] : null;
    const rows = await ScoreRepository.leaderboard(since, ids as Types.ObjectId[] | null, 50);
    const users = (await UserRepository.findManyByIds(rows.map((r) => r._id))) as unknown as UserDoc[];
    const out: LeaderboardEntry[] = rows.flatMap((r, i) => {
      const u = users.find((x) => String(x._id) === String(r._id));
      return u && u.role === "player" ? [{ rank: i + 1, user: pub(u), points: r.points, isMe: String(u._id) === String(user._id) }] : [];
    });
    if (!out.some((e) => e.isMe)) {
      const mine = await ScoreRepository.pointsOf(user._id, since);
      const above = (await ScoreRepository.leaderboard(since, ids as Types.ObjectId[] | null, 10_000)).filter((r) => r.points > mine).length;
      out.push({ rank: above + 1, user: pub(user), points: mine, isMe: true });
    }
    return out;
  },
};
