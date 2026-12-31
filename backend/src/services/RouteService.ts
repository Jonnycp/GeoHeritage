import { Types } from "mongoose";
import type {
  ChallengeDefinition,
  EnteRouteDraft,
  FinaleDefinition,
  RoutePackage,
  RouteSummary,
  Stop,
} from "@geoheritage/types";
import { RouteModel, type ChallengeDoc, type RouteDoc, type StopDoc } from "../data/models/Route.ts";
import { RunModel } from "../data/models/Run.ts";
import { RouteRepository } from "../data/repositories/RouteRepository.ts";
import { UserRepository } from "../data/repositories/UserRepository.ts";
import { answerHash, randomToken, sha256 } from "../utils/crypto.ts";
import { bbox, pathLengthKm } from "../utils/geo.ts";
import { notFound } from "../utils/errors.ts";
import { gameRules } from "../config/env.ts";

/** Converte "1087", "XII sec.", "XIII secolo" in un anno confrontabile. */
export function parseYear(label?: string | null): number {
  if (!label) return Number.MAX_SAFE_INTEGER;
  const digits = label.match(/\d{3,4}/);
  if (digits) return Number(digits[0]);
  const roman = label.toUpperCase().match(/\b([IVXLC]+)\b/);
  if (!roman?.[1]) return Number.MAX_SAFE_INTEGER;
  const map: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100 };
  let n = 0;
  const s = roman[1];
  for (let i = 0; i < s.length; i++) {
    const v = map[s[i]!]!;
    const next = map[s[i + 1] ?? ""] ?? 0;
    n += v < next ? -v : v;
  }
  return (n - 1) * 100 + 50;
}

/** Ordine corretto del forziere: tappe dalla più antica alla più recente. */
export const chestOrder = (stops: StopDoc[]) =>
  [...stops].sort((a, b) => parseYear(a.card?.year) - parseYear(b.card?.year)).map((s) => s.id);

/** Rimescolamento deterministico (stesso seed => stesso ordine). */
export function seededShuffle<T>(items: T[], seed: string): T[] {
  const out = [...items];
  let h = parseInt(sha256(seed).slice(0, 8), 16);
  for (let i = out.length - 1; i > 0; i--) {
    h = (h * 1103515245 + 12345) >>> 0;
    const j = h % (i + 1);
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  // Evita di consegnare la soluzione già ordinata.
  if (out.length > 1 && out.every((x, i) => x === items[i])) out.push(out.shift()!);
  return out;
}

function toChallenge(route: RouteDoc, c: ChallengeDoc): ChallengeDefinition {
  const base = { id: c.id, points: c.points ?? 50, ...(c.mascotHint ? { mascotHint: c.mascotHint } : {}) };
  switch (c.type) {
    case "quiz":
      return {
        ...base,
        type: "quiz",
        question: c.question ?? "",
        options: (c.options ?? []).map((o) => ({ id: o.id ?? "", label: o.label ?? "" })),
        timeLimitSeconds: c.timeLimitSeconds ?? 20,
        answerHash: answerHash(route.answerSalt, c.id, c.correctOptionId ?? ""),
        ...(c.explanation?.title ? { explanation: { title: c.explanation.title, text: c.explanation.text ?? "" } } : {}),
      };
    case "detail":
      return {
        ...base,
        type: "detail",
        instruction: c.instruction ?? "",
        viewfinderHint: c.viewfinderHint ?? "Centra il dettaglio nel mirino",
        referenceImageUrl: c.referenceImageUrl ?? "",
        similarityThreshold: c.similarityThreshold ?? 0.5,
      };
    case "chronology": {
      const items = (c.items ?? []).map((o) => ({ id: o.id ?? "", label: o.label ?? "" }));
      return {
        ...base,
        type: "chronology",
        instruction: c.instruction ?? "Metti in ordine dal più antico al più recente",
        items: seededShuffle(items, `${route.answerSalt}${c.id}`),
        answerHash: answerHash(route.answerSalt, c.id, items.map((i) => i.id).join(",")),
      };
    }
    default:
      return { ...base, type: "photo", instruction: c.instruction ?? "Scatta una foto ricordo!" };
  }
}

function toStop(route: RouteDoc, s: StopDoc): Stop {
  return {
    id: s.id,
    order: s.order ?? 0,
    name: s.name ?? "",
    shortName: s.shortName || s.name || "",
    lat: s.lat ?? 0,
    lng: s.lng ?? 0,
    color: (s.color ?? "secondary") as Stop["color"],
    landmarkType: (s.landmarkType ?? "square") as Stop["landmarkType"],
    ...(s.imageUrl ? { imageUrl: s.imageUrl } : {}),
    story: {
      title: s.story?.title ?? s.name ?? "",
      text: s.story?.text ?? "",
      ...(s.story?.funFact ? { funFact: s.story.funFact } : {}),
      ...(s.story?.audioUrl ? { audioUrl: s.story.audioUrl } : {}),
      ...(s.story?.audioDurationSeconds ? { audioDurationSeconds: s.story.audioDurationSeconds } : {}),
    },
    challenges: (s.challenges ?? []).map((c) => toChallenge(route, c)),
    card: {
      title: s.card?.title || s.shortName || s.name || "",
      ...(s.card?.imageUrl ? { imageUrl: s.card.imageUrl } : {}),
      ...(s.card?.year ? { year: s.card.year } : {}),
    },
    arrivalPoints: s.arrivalPoints ?? 30,
  };
}

function toFinale(route: RouteDoc): FinaleDefinition {
  const f = route.finale;
  const type = (f?.type ?? "chest") as FinaleDefinition["type"];
  const def: FinaleDefinition = { type, points: f?.points ?? 100 };
  if (type === "chest" || type === "chest_boss" || type === "inventory")
    def.chest = {
      instruction: "Rimetti in ordine le carte che hai raccolto, dalla più antica alla più recente.",
      answerHash: answerHash(route.answerSalt, "chest", chestOrder(route.stops).join(",")),
      maxAttempts: 3,
    };
  if ((type === "boss" || type === "chest_boss") && f?.bossQuestions?.length)
    def.boss = {
      name: f.bossName || "Il Guardiano",
      questions: f.bossQuestions.map((q) => ({
        id: q.id ?? "",
        question: q.question ?? "",
        options: (q.options ?? []).map((o) => ({ id: o.id ?? "", label: o.label ?? "" })),
        answerHash: answerHash(route.answerSalt, q.id ?? "", q.correctOptionId ?? ""),
      })),
    };
  return def;
}

async function enteInfo(ids: Types.ObjectId[]) {
  const users = await UserRepository.findManyByIds(ids);
  return new Map(users.map((u) => [String(u._id), { id: String(u._id), name: u.ente?.name ?? u.nickname, ...(u.userImageUrl ? { userImageUrl: u.userImageUrl } : {}) }]));
}

/** Ultimi giocatori distinti per percorso (pillola avatar della card). */
async function recentPlayers(routeIds: Types.ObjectId[]) {
  const rows = await RunModel.aggregate<{ _id: Types.ObjectId; users: Types.ObjectId[] }>([
    { $match: { routeId: { $in: routeIds } } },
    { $sort: { startedAt: -1 } },
    { $group: { _id: "$routeId", users: { $addToSet: "$userId" } } },
    { $project: { users: { $slice: ["$users", 3] } } },
  ]);
  const all = rows.flatMap((r) => r.users);
  const users = await UserRepository.findManyByIds(all);
  const images = new Map(users.map((u) => [String(u._id), u.userImageUrl]));
  return new Map(
    rows.map((r) => [
      String(r._id),
      r.users.map((u) => {
        const userImageUrl = images.get(String(u));
        return { id: String(u), ...(userImageUrl ? { userImageUrl } : {}) };
      }),
    ]),
  );
}

export const RouteService = {
  async summaries(routes: (RouteDoc & { distanceMeters?: number })[]): Promise<RouteSummary[]> {
    const entes = await enteInfo(routes.map((r) => r.enteId as Types.ObjectId));
    const players = await recentPlayers(routes.map((r) => r._id));
    return routes.map((r) => ({
      id: String(r._id),
      title: r.title,
      description: r.description ?? "",
      ...(r.imageUrl ? { imageUrl: r.imageUrl } : {}),
      area: r.area ?? "",
      ente: entes.get(String(r.enteId)) ?? { id: String(r.enteId), name: "Ente" },
      durationMinutes: r.durationMinutes ?? 60,
      distanceKm: r.distanceKm ?? 0,
      difficulty: (r.difficulty ?? "facile") as RouteSummary["difficulty"],
      rating: r.ratingsCount ? Math.round((r.ratingSum / r.ratingsCount) * 10) / 10 : 0,
      ratingsCount: r.ratingsCount ?? 0,
      plays: r.plays ?? 0,
      recentPlayers: players.get(String(r._id)) ?? [],
      ...(r.badge ? { badge: r.badge } : {}),
      stopsCount: r.stops.length,
      stops: r.stops.map((s) => ({
        id: s.id,
        order: s.order ?? 0,
        name: s.name ?? "",
        shortName: s.shortName || s.name || "",
        lat: s.lat ?? 0,
        lng: s.lng ?? 0,
        color: (s.color ?? "secondary") as Stop["color"],
        landmarkType: (s.landmarkType ?? "square") as Stop["landmarkType"],
      })),
      ...(r.distanceMeters !== undefined ? { distanceMeters: Math.round(r.distanceMeters) } : {}),
      ...(r.publishedAt ? { publishedAt: new Date(r.publishedAt).toISOString() } : {}),
      version: r.version ?? 1,
    }));
  },

  async nearby(lat: number, lng: number, radius = gameRules.nearbyRadiusMeters, filter?: string, userFriends: Types.ObjectId[] = []) {
    const match: Record<string, unknown> = {};
    if (filter === "new") match.publishedAt = { $gte: new Date(Date.now() - 30 * 24 * 3600 * 1000) };
    if (filter === "friends") {
      const ids = await RunModel.distinct("routeId", { userId: { $in: userFriends } });
      match._id = { $in: ids };
    }
    const rows = (await RouteRepository.findNearby(lat, lng, radius, match)) as (RouteDoc & { distanceMeters: number })[];
    return this.summaries(rows);
  },

  async byIds(ids: string[]) {
    const valid = ids.filter((id) => Types.ObjectId.isValid(id));
    const rows = await RouteRepository.findPublished({ _id: { $in: valid } });
    return this.summaries(rows as unknown as RouteDoc[]);
  },

  async summary(id: string) {
    const r = await RouteRepository.findPublishedById(id);
    if (!r) throw notFound("Percorso");
    return (await this.summaries([r as unknown as RouteDoc]))[0]!;
  },

  /** Pacchetto culturale completo per il download offline (dati + elenco media). */
  async package(id: string, isOwnerPreview = false): Promise<RoutePackage> {
    const r = (isOwnerPreview ? await RouteRepository.findById(id) : await RouteRepository.findPublishedById(id)) as unknown as RouteDoc | null;
    if (!r) throw notFound("Percorso");
    const [summary] = await this.summaries([r]);
    const stops = r.stops.map((s) => toStop(r, s));
    const mediaUrls = new Set<string>();
    if (r.imageUrl) mediaUrls.add(r.imageUrl);
    for (const s of stops) {
      if (s.imageUrl) mediaUrls.add(s.imageUrl);
      if (s.card.imageUrl) mediaUrls.add(s.card.imageUrl);
      if (s.story.audioUrl) mediaUrls.add(s.story.audioUrl);
      for (const c of s.challenges) if (c.type === "detail" && c.referenceImageUrl) mediaUrls.add(c.referenceImageUrl);
    }
    const { stops: _ignored, distanceMeters: _d, ...rest } = summary!;
    return {
      ...rest,
      stops,
      finale: toFinale(r),
      answerSalt: r.answerSalt,
      mediaUrls: [...mediaUrls],
      bbox: bbox(stops),
      sizeBytesEstimate: 2_000_000 + mediaUrls.size * 250_000,
    };
  },

  // ----- Authoring (area ente) -----
  toDraft(r: RouteDoc): EnteRouteDraft {
    return {
      id: String(r._id),
      title: r.title,
      description: r.description ?? "",
      area: r.area ?? "",
      ...(r.imageUrl ? { imageUrl: r.imageUrl } : {}),
      difficulty: (r.difficulty ?? "facile") as EnteRouteDraft["difficulty"],
      durationMinutes: r.durationMinutes ?? 60,
      status: r.status as EnteRouteDraft["status"],
      stops: r.stops.map((s) => ({
        ...toStop(r, s),
        challenges: (s.challenges ?? []).map((c) => JSON.parse(JSON.stringify(c))),
      })) as EnteRouteDraft["stops"],
      finale: {
        type: (r.finale?.type ?? "chest") as EnteRouteDraft["finale"]["type"],
        points: r.finale?.points ?? 100,
        ...(r.finale?.bossName ? { bossName: r.finale.bossName } : {}),
        bossQuestions: (r.finale?.bossQuestions ?? []).map((q) => JSON.parse(JSON.stringify(q))),
      },
      updatedAt: r.updatedAt?.toISOString(),
    };
  },

  /** Normalizza una bozza dell'ente in documento Mongo (id stabili, geometria, distanza). */
  fromDraft(d: EnteRouteDraft) {
    const id = () => randomToken(6);
    const stops = d.stops.map((s, i) => ({
      ...s,
      id: s.id || id(),
      order: i + 1,
      shortName: s.shortName || s.name,
      challenges: s.challenges.map((c) => ({ ...c, id: c.id || id() })),
    }));
    return {
      title: d.title,
      description: d.description,
      area: d.area,
      imageUrl: d.imageUrl,
      difficulty: d.difficulty,
      durationMinutes: d.durationMinutes,
      stops,
      finale: {
        type: d.finale.type,
        points: d.finale.points,
        bossName: d.finale.bossName,
        bossQuestions: (d.finale.bossQuestions ?? []).map((q) => ({ ...q, id: q.id || id() })),
      },
      distanceKm: pathLengthKm(stops),
      ...(stops.length
        ? { location: { type: "MultiPoint", coordinates: stops.map((s) => [s.lng, s.lat]) } }
        : { location: undefined }),
    };
  },

  newSalt: () => randomToken(16),
  model: RouteModel,
};
