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
function seededShuffle<T>(items: T[], seed: string): T[] {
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
  return new Map(users.map((u) => [String(u._id), { id: String(u._id), name: u.ente?.name ?? u.nickname, avatarSeed: u.avatarSeed }]));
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
  const seed = new Map(users.map((u) => [String(u._id), u.avatarSeed]));
  return new Map(rows.map((r) => [String(r._id), r.users.map((u) => ({ id: String(u), avatarSeed: seed.get(String(u)) ?? "?" }))]));
}
