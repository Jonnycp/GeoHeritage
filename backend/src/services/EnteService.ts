import { createHash, randomBytes, randomUUID } from "node:crypto";
import type {
  ChallengeDefinition,
  EnteChallengeDraft,
  EnteDashboard,
  EnteFinaleDraft,
  EnteRouteDraft,
  EnteRouteRow,
  EnteStopDraft,
  FinaleDefinition,
  RoutePackage,
  Stop,
} from "@geoheritage/types";
import { Types } from "mongoose";
import { RouteModel } from "../data/models/Route.ts";
import { RunModel } from "../data/models/Run.ts";
import { UserModel } from "../data/models/User.ts";
import { parseEnteRouteDraft } from "../api/enteSchemas.ts";
import { AppError, badRequest, notFound } from "../utils/errors.ts";

type RouteDocument = NonNullable<Awaited<ReturnType<typeof findOwnedRoute>>>;

interface DailyPlays {
  _id: string;
  plays: number;
  players: number;
}

interface DailyCompletions {
  _id: string;
  completed: number;
  averagePoints: number;
}

function utcDayStart(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

function dayKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function percentChange(current: number, previous: number): number {
  if (previous === 0) return current === 0 ? 0 : 100;
  return Math.round(((current - previous) / previous) * 100);
}

function requireId(id: string | undefined, field: string): string {
  if (id) return id;
  throw new AppError(500, "INVALID_ROUTE_DATA", `Identificativo mancante: ${field}.`);
}

function requireObjectId(id: string): Types.ObjectId {
  if (!Types.ObjectId.isValid(id)) throw notFound("Percorso");
  return new Types.ObjectId(id);
}

async function findOwnedRoute(enteId: Types.ObjectId, routeId: string) {
  return RouteModel.findOne({ _id: requireObjectId(routeId), enteId }).exec();
}

function normalizedDraft(draft: EnteRouteDraft): EnteRouteDraft {
  const stops: EnteStopDraft[] = draft.stops.map((stop) => ({
    ...stop,
    id: stop.id ?? randomUUID(),
    challenges: stop.challenges.map((challenge) => ({
      ...challenge,
      id: challenge.id ?? randomUUID(),
    })),
  }));
  const finale: EnteFinaleDraft = {
    ...draft.finale,
    bossQuestions: draft.finale.bossQuestions?.map((question) => ({
      ...question,
      id: question.id ?? randomUUID(),
    })),
  };
  return { ...draft, stops, finale };
}

function answerHash(salt: string, id: string, answer: string): string {
  return createHash("sha256").update(`${salt}:${id}:${answer}`).digest("hex");
}

function withAnswerHashes(draft: EnteRouteDraft, salt: string) {
  const stops = draft.stops.map((stop) => ({
    ...stop,
    challenges: stop.challenges.map((challenge) => {
      const id = requireId(challenge.id, "sfida");
      if (challenge.type === "quiz") {
        return { ...challenge, answerHash: answerHash(salt, id, challenge.correctOptionId) };
      }
      if (challenge.type === "chronology") {
        const order = JSON.stringify(challenge.items.map((item) => item.id));
        return { ...challenge, answerHash: answerHash(salt, id, order) };
      }
      return challenge;
    }),
  }));
  const bossQuestions = draft.finale.bossQuestions?.map((question) => ({
    ...question,
    answerHash: answerHash(
      salt,
      requireId(question.id, "domanda finale"),
      question.correctOptionId,
    ),
  }));
  return { stops, finale: { ...draft.finale, bossQuestions } };
}

function haversineDistanceKm(a: EnteStopDraft, b: EnteStopDraft): number {
  const radians = (degrees: number) => (degrees * Math.PI) / 180;
  const latDelta = radians(b.lat - a.lat);
  const lngDelta = radians(b.lng - a.lng);
  const halfChord =
    Math.sin(latDelta / 2) ** 2 +
    Math.cos(radians(a.lat)) * Math.cos(radians(b.lat)) * Math.sin(lngDelta / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(halfChord), Math.sqrt(1 - halfChord));
}

function draftDistanceKm(stops: EnteStopDraft[]): number {
  return stops.slice(1).reduce((distance, stop, index) => {
    const previous = stops[index];
    return previous ? distance + haversineDistanceKm(previous, stop) : distance;
  }, 0);
}

function toRouteRow(route: RouteDocument): EnteRouteRow {
  return {
    id: route._id.toString(),
    title: route.title,
    status: route.status,
    plays: route.plays,
    completionRate: route.plays === 0 ? 0 : Math.round((route.completions / route.plays) * 100),
    rating: route.ratingsCount === 0 ? null : route.ratingSum / route.ratingsCount,
    updatedAt: route.updatedAt.toISOString(),
  };
}

function toDraft(route: RouteDocument): EnteRouteDraft {
  return parseEnteRouteDraft({
    ...route.toObject(),
    id: route._id.toString(),
    status: route.status,
    updatedAt: route.updatedAt.toISOString(),
  });
}

function toPlayerChallenge(challenge: EnteChallengeDraft, salt: string): ChallengeDefinition {
  const id = requireId(challenge.id, "sfida");
  switch (challenge.type) {
    case "quiz":
      return {
        id,
        type: challenge.type,
        points: challenge.points,
        question: challenge.question,
        options: challenge.options,
        timeLimitSeconds: challenge.timeLimitSeconds,
        answerHash: answerHash(salt, id, challenge.correctOptionId),
        ...(challenge.explanation ? { explanation: challenge.explanation } : {}),
        ...(challenge.mascotHint ? { mascotHint: challenge.mascotHint } : {}),
      };
    case "detail":
      return { ...challenge, id };
    case "chronology":
      return {
        id,
        type: challenge.type,
        points: challenge.points,
        instruction: challenge.instruction,
        items: challenge.items,
        answerHash: answerHash(salt, id, JSON.stringify(challenge.items.map((item) => item.id))),
        ...(challenge.mascotHint ? { mascotHint: challenge.mascotHint } : {}),
      };
    case "photo":
      return { ...challenge, id };
  }
}

function toPlayerFinale(finale: EnteFinaleDraft, salt: string): FinaleDefinition {
  const result: FinaleDefinition = { type: finale.type, points: finale.points };
  if (finale.type === "boss" || finale.type === "chest_boss") {
    result.boss = {
      name: finale.bossName?.trim() || "Guardiano",
      questions: (finale.bossQuestions ?? []).map((question) => {
        const id = requireId(question.id, "domanda finale");
        return {
          id,
          question: question.question,
          options: question.options,
          answerHash: answerHash(salt, id, question.correctOptionId),
        };
      }),
    };
  }
  return result;
}

function playerPackage(route: RouteDocument, draft: EnteRouteDraft, enteName: string, avatarSeed: string): RoutePackage {
  if (draft.stops.length === 0) throw badRequest("ROUTE_NOT_PREVIEWABLE", "Aggiungi almeno una tappa per visualizzare l'anteprima.");

  const stops: Stop[] = draft.stops.map((stop) => ({
    ...stop,
    id: requireId(stop.id, "tappa"),
    challenges: stop.challenges.map((challenge) => toPlayerChallenge(challenge, route.answerSalt)),
  }));
  const latitudes = stops.map((stop) => stop.lat);
  const longitudes = stops.map((stop) => stop.lng);
  const bbox: RoutePackage["bbox"] = [
    Math.min(...longitudes),
    Math.min(...latitudes),
    Math.max(...longitudes),
    Math.max(...latitudes),
  ];
  const mediaUrls = [
    draft.imageUrl,
    ...stops.flatMap((stop) => [
      stop.imageUrl,
      stop.story.audioUrl,
      stop.card.imageUrl,
      ...stop.challenges.flatMap((challenge) =>
        challenge.type === "detail" ? [challenge.referenceImageUrl] : [],
      ),
    ]),
  ].filter((url): url is string => Boolean(url));

  const packageData: Omit<RoutePackage, "sizeBytesEstimate"> = {
    id: route._id.toString(),
    title: draft.title,
    description: draft.description,
    ...(draft.imageUrl ? { imageUrl: draft.imageUrl } : {}),
    area: draft.area,
    ente: { id: route.enteId.toString(), name: enteName, avatarSeed },
    durationMinutes: draft.durationMinutes,
    distanceKm: route.distanceKm,
    difficulty: draft.difficulty,
    rating: route.ratingsCount === 0 ? 0 : route.ratingSum / route.ratingsCount,
    ratingsCount: route.ratingsCount,
    plays: route.plays,
    recentPlayers: [],
    ...(route.badge ? { badge: route.badge } : {}),
    stopsCount: stops.length,
    stops,
    finale: toPlayerFinale(draft.finale, route.answerSalt),
    answerSalt: route.answerSalt,
    mediaUrls: [...new Set(mediaUrls)],
    bbox,
    version: route.version,
    ...(route.publishedAt ? { publishedAt: route.publishedAt.toISOString() } : {}),
  };
  return {
    ...packageData,
    sizeBytesEstimate: Buffer.byteLength(JSON.stringify(packageData)),
  };
}

export const EnteService = {
  async dashboard(enteId: Types.ObjectId): Promise<EnteDashboard> {
    const routes = await RouteModel.find({ enteId }).sort({ updatedAt: -1 }).exec();
    const routeIds = routes.map((route) => route._id);
    const today = utcDayStart(new Date());
    const weekStart = new Date(today);
    weekStart.setUTCDate(weekStart.getUTCDate() - 6);
    const emptyPlaysLast7Days: EnteDashboard["playsLast7Days"] = [];
    for (let offset = 6; offset >= 0; offset--) {
      const date = new Date(today);
      date.setUTCDate(date.getUTCDate() - offset);
      emptyPlaysLast7Days.push({ day: dayKey(date), plays: 0 });
    }

    if (routeIds.length === 0) {
      return {
        playersToday: 0,
        playersTodayDelta: 0,
        routesCompleted: 0,
        routesCompletedDelta: 0,
        avgPoints: 0,
        avgPointsDelta: 0,
        rating: 0,
        ratingsCount: 0,
        playsLast7Days: emptyPlaysLast7Days,
        leaderboard: [],
        routes: [],
      };
    }

    const yesterday = new Date(today);
    yesterday.setUTCDate(yesterday.getUTCDate() - 1);

    const [playsByDay, completionsByDay, leaders] = await Promise.all([
      RunModel.aggregate<DailyPlays>([
        { $match: { routeId: { $in: routeIds }, startedAt: { $gte: weekStart } } },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$startedAt", timezone: "UTC" } },
            plays: { $sum: 1 },
            users: { $addToSet: "$userId" },
          },
        },
        { $project: { plays: 1, players: { $size: "$users" } } },
      ]),
      RunModel.aggregate<DailyCompletions>([
        {
          $match: {
            routeId: { $in: routeIds },
            status: "completed",
            finishedAt: { $gte: yesterday },
          },
        },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$finishedAt", timezone: "UTC" } },
            completed: { $sum: 1 },
            averagePoints: { $avg: "$points" },
          },
        },
      ]),
      RunModel.aggregate<{ _id: Types.ObjectId; points: number }>([
        { $match: { routeId: { $in: routeIds }, status: "completed" } },
        { $group: { _id: "$userId", points: { $sum: "$points" } } },
        { $sort: { points: -1 } },
        { $limit: 5 },
      ]),
    ]);

    const playByDate = new Map(playsByDay.map((entry) => [entry._id, entry]));
    const completionByDate = new Map(completionsByDay.map((entry) => [entry._id, entry]));
    const todayKey = dayKey(today);
    const yesterdayKey = dayKey(yesterday);
    const todayPlays = playByDate.get(todayKey);
    const yesterdayPlays = playByDate.get(yesterdayKey);
    const todayCompletions = completionByDate.get(todayKey);
    const yesterdayCompletions = completionByDate.get(yesterdayKey);
    const ratingsCount = routes.reduce((sum, route) => sum + route.ratingsCount, 0);
    const ratingSum = routes.reduce((sum, route) => sum + route.ratingSum, 0);
    const leaderUsers = await UserModel.find({ _id: { $in: leaders.map((leader) => leader._id) } })
      .select("nickname avatarSeed")
      .lean()
      .exec();
    const usersById = new Map(leaderUsers.map((user) => [user._id.toString(), user]));

    const playsLast7Days = emptyPlaysLast7Days.map((entry) => ({
      ...entry,
      plays: playByDate.get(entry.day)?.plays ?? 0,
    }));

    return {
      playersToday: todayPlays?.players ?? 0,
      playersTodayDelta: percentChange(todayPlays?.players ?? 0, yesterdayPlays?.players ?? 0),
      routesCompleted: todayCompletions?.completed ?? 0,
      routesCompletedDelta: percentChange(
        todayCompletions?.completed ?? 0,
        yesterdayCompletions?.completed ?? 0,
      ),
      avgPoints: Math.round(todayCompletions?.averagePoints ?? 0),
      avgPointsDelta: percentChange(
        todayCompletions?.averagePoints ?? 0,
        yesterdayCompletions?.averagePoints ?? 0,
      ),
      rating: ratingsCount === 0 ? 0 : ratingSum / ratingsCount,
      ratingsCount,
      playsLast7Days,
      leaderboard: leaders.flatMap((leader) => {
        const user = usersById.get(leader._id.toString());
        return user ? [{ nickname: user.nickname, avatarSeed: user.avatarSeed, points: leader.points }] : [];
      }),
      routes: routes.map(toRouteRow),
    };
  },

  async routes(enteId: Types.ObjectId): Promise<EnteRouteRow[]> {
    const routes = await RouteModel.find({ enteId }).sort({ updatedAt: -1 }).exec();
    return routes.map(toRouteRow);
  },

  async route(enteId: Types.ObjectId, routeId: string): Promise<EnteRouteDraft> {
    const route = await findOwnedRoute(enteId, routeId);
    if (!route) throw notFound("Percorso");
    return toDraft(route);
  },

  async createRoute(enteId: Types.ObjectId, input: EnteRouteDraft): Promise<EnteRouteDraft> {
    const draft = normalizedDraft(input);
    const answerSalt = randomBytes(32).toString("base64url");
    const route = await RouteModel.create({
      enteId,
      title: draft.title,
      description: draft.description,
      area: draft.area,
      imageUrl: draft.imageUrl,
      difficulty: draft.difficulty,
      durationMinutes: draft.durationMinutes,
      status: "draft",
      version: 1,
      answerSalt,
      stops: draft.stops,
      finale: draft.finale,
      distanceKm: draftDistanceKm(draft.stops),
      ...(draft.stops.length > 0
        ? { location: { type: "MultiPoint", coordinates: draft.stops.map((stop) => [stop.lng, stop.lat]) } }
        : {}),
    });
    return toDraft(route);
  },

  async saveRoute(
    enteId: Types.ObjectId,
    routeId: string,
    input: EnteRouteDraft,
  ): Promise<EnteRouteDraft> {
    const current = await findOwnedRoute(enteId, routeId);
    if (!current) throw notFound("Percorso");

    const draft = normalizedDraft(input);
    const location =
      draft.stops.length > 0
        ? { type: "MultiPoint", coordinates: draft.stops.map((stop) => [stop.lng, stop.lat]) }
        : undefined;
    const updated = await RouteModel.findOneAndUpdate(
      { _id: current._id, enteId },
      {
        $set: {
          title: draft.title,
          description: draft.description,
          area: draft.area,
          imageUrl: draft.imageUrl,
          difficulty: draft.difficulty,
          durationMinutes: draft.durationMinutes,
          status: "draft",
          answerSalt: randomBytes(32).toString("base64url"),
          stops: draft.stops,
          finale: draft.finale,
          distanceKm: draftDistanceKm(draft.stops),
          ...(location ? { location } : {}),
        },
        $unset: { ...(location ? {} : { location: 1 }), publishedAt: 1 },
        $inc: { version: 1 },
      },
      { new: true, runValidators: true },
    ).exec();
    if (!updated) throw notFound("Percorso");
    return toDraft(updated);
  },

  async deleteRoute(enteId: Types.ObjectId, routeId: string): Promise<void> {
    const route = await findOwnedRoute(enteId, routeId);
    if (!route) throw notFound("Percorso");
    if (await RunModel.exists({ routeId: route._id })) {
      throw badRequest("ROUTE_HAS_RUNS", "Non puoi eliminare un percorso già giocato.");
    }
    await route.deleteOne();
  },

  async publishRoute(
    enteId: Types.ObjectId,
    routeId: string,
    publish: boolean,
  ): Promise<EnteRouteDraft> {
    const route = await findOwnedRoute(enteId, routeId);
    if (!route) throw notFound("Percorso");
    if (publish && route.stops.length === 0) {
      throw badRequest("ROUTE_NOT_PUBLISHABLE", "Aggiungi almeno una tappa prima di pubblicare.");
    }

    const update = publish
      ? (() => {
          const answerSalt = randomBytes(32).toString("base64url");
          return {
            $set: {
              status: "published",
              publishedAt: new Date(),
              answerSalt,
              ...withAnswerHashes(toDraft(route), answerSalt),
            },
            $inc: { version: 1 },
          };
        })()
      : {
          $set: { status: "draft" },
          $unset: { publishedAt: 1 },
          $inc: { version: 1 },
        };
    const updated = await RouteModel.findOneAndUpdate({ _id: route._id, enteId }, update, {
      new: true,
      runValidators: true,
    }).exec();
    if (!updated) throw notFound("Percorso");
    return toDraft(updated);
  },

  async preview(enteId: Types.ObjectId, routeId: string): Promise<RoutePackage> {
    const route = await findOwnedRoute(enteId, routeId);
    if (!route) throw notFound("Percorso");
    const user = await UserModel.findById(enteId).select("ente avatarSeed").lean().exec();
    if (!user?.ente) throw new AppError(409, "ENTE_PROFILE_MISSING", "Profilo ente non disponibile.");
    return playerPackage(route, toDraft(route), user.ente.name, user.avatarSeed);
  },
};
