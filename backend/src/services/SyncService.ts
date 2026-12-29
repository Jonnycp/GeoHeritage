import { Types } from "mongoose";
import type { GameEvent, SyncItemResult, SyncRequest, SyncResponse } from "@geoheritage/types";
import { gameRules } from "../config/env.ts";
import type { RouteDoc, StopDoc } from "../data/models/Route.ts";
import type { UserDoc } from "../data/models/User.ts";
import { RouteRepository } from "../data/repositories/RouteRepository.ts";
import { AuditRepository, EventRepository, RunRepository, ScoreRepository } from "../data/repositories/RunRepository.ts";
import { UserRepository } from "../data/repositories/UserRepository.ts";
import { hmacValid } from "../utils/crypto.ts";
import { AppError } from "../utils/errors.ts";
import { AntiCheatValidator } from "./anticheat/AntiCheatValidator.ts";
import { BADGES } from "./BadgeCatalog.ts";
import { dayKey, levelFromXp } from "./levels.ts";
import { chestOrder } from "./RouteService.ts";

type RunDocument = NonNullable<Awaited<ReturnType<typeof RunRepository.findById>>>;

/** Regola di dominio non rispettata: l'evento viene scartato ma non è un tentativo di frode. */
class DomainReject extends Error {}

const validator = new AntiCheatValidator();

/** Stelle in proporzione ai punti bonus della tappa (stessa regola della UI di Matteo). */
export function calculateStars(earned: number, max: number) {
  if (max <= 0) return 3;
  const r = Math.max(0, Math.min(1, earned / max));
  return r >= 1 ? 3 : r >= 0.5 ? 2 : r > 0 ? 1 : 0;
}

/**
 * Endpoint di sincronizzazione della Outbox Queue: idempotenza, integrità del
 * payload (HMAC), validazione anticheat e calcolo autoritativo del punteggio.
 */
/**
 * Un lotto alla volta per giocatore: se due flush arrivano insieme (es. Service Worker
 * e pagina), il secondo aspetta e trova gli eventi già registrati (idempotenza).
 */
const userQueues = new Map<string, Promise<unknown>>();
function withUserLock<T>(userId: string, fn: () => Promise<T>): Promise<T> {
  const prev = userQueues.get(userId) ?? Promise.resolve();
  const next = prev.catch(() => undefined).then(fn);
  userQueues.set(userId, next);
  void next.finally(() => {
    if (userQueues.get(userId) === next) userQueues.delete(userId);
  }).catch(() => undefined);
  return next;
}

export const SyncService = {
  process(user: UserDoc, syncKey: string, req: SyncRequest): Promise<SyncResponse> {
    return withUserLock(String(user._id), () => this.processLocked(user, syncKey, req));
  },

  async processLocked(user: UserDoc, syncKey: string, req: SyncRequest): Promise<SyncResponse> {
    if (!hmacValid(syncKey, JSON.stringify(req.events), req.signature)) {
      await AuditRepository.log({ userId: user._id, eventId: "batch", rule: "payload-integrity", message: "Firma HMAC non valida" });
      await UserRepository.registerViolation(user._id, gameRules.flagAfterViolations);
      throw new AppError(400, "PAYLOAD_TAMPERED", "Pacchetto di sincronizzazione non integro.");
    }
    // FIFO: ordine di creazione sul dispositivo.
    const events = [...req.events].sort((a, b) => a.createdAt - b.createdAt);
    const results: SyncItemResult[] = [];
    const touchedRuns = new Set<string>();
    for (const event of events) {
      results.push(await this.processOne(user, event));
      touchedRuns.add(event.runId);
    }
    const fresh = (await UserRepository.findById(user._id))!;
    const runs = [];
    for (const id of touchedRuns) {
      const run = await RunRepository.findById(id);
      if (!run || String(run.userId) !== String(user._id)) continue;
      runs.push({
        runId: String(run._id),
        routeId: String(run.routeId),
        points: run.points,
        completedStopIds: run.completedStopIds,
        status: run.status,
        ...(run.status === "completed" ? { rank: await rankOf(run) } : {}),
      });
    }
    return {
      results,
      serverTime: Date.now(),
      runs,
      totals: { totalPoints: fresh.totalPoints, xp: fresh.xp, level: levelFromXp(fresh.xp).level },
    };
  },

  async processOne(user: UserDoc, event: GameEvent): Promise<SyncItemResult> {
    if (await EventRepository.find(event.id)) return { id: event.id, status: "duplicate" };

    const routeId = event.payload.routeId;
    const route = (await RouteRepository.findById(routeId)) as unknown as RouteDoc | null;
    let run = await RunRepository.findById(event.runId);
    const stopId = "stopId" in event.payload ? event.payload.stopId : null;
    const stop = stopId && route ? (route.stops.find((s) => s.id === stopId) ?? null) : null;
    const prev = await EventRepository.lastLocated(user._id);
    const recentChallenges = await EventRepository.countChallengesSince(user._id, new Date(event.createdAt - 60_000));

    const record = (status: "accepted" | "rejected", reason?: string, points = 0) =>
      EventRepository.record({
        _id: event.id,
        userId: user._id,
        runId: event.runId,
        kind: event.payload.kind,
        status,
        reason,
        pointsAwarded: points,
        location: event.location,
        createdAt: new Date(event.createdAt),
      });

    const violation = validator.validate({
      event,
      user,
      route,
      stop,
      previous: prev?.location?.lat != null
        ? {
            lat: prev.location.lat,
            lng: prev.location.lng!,
            accuracy: prev.location.accuracy ?? 30,
            timestamp: prev.location.timestamp ?? prev.createdAt!.getTime(),
            createdAt: prev.createdAt!.getTime(),
          }
        : null,
      recentChallenges,
      now: Date.now(),
    });
    if (violation) {
      await record("rejected", violation.message);
      await AuditRepository.log({ userId: user._id, eventId: event.id, runId: event.runId, rule: violation.rule, message: violation.message, data: violation.data });
      await UserRepository.registerViolation(user._id, gameRules.flagAfterViolations);
      if (run) {
        run.flagged = true;
        await run.save();
      }
      return { id: event.id, status: "rejected", reason: violation.message };
    }

    try {
      if (!route) throw new DomainReject("Percorso inesistente");
      if (run && String(run.userId) !== String(user._id)) throw new DomainReject("Partita di un altro giocatore");
      if (!run && event.payload.kind !== "RUN_STARTED") {
        // Il RUN_STARTED potrebbe essere andato perso: la partita viene creata al volo.
        run = await startRun(user, route, event);
      }
      const points = await apply(user, route, stop, run, event);
      await record("accepted", undefined, points);
      await UserRepository.touchActivity(user._id, dayKey(new Date(event.createdAt)));
      return { id: event.id, status: "accepted", pointsAwarded: points };
    } catch (err) {
      if (!(err instanceof DomainReject)) throw err;
      await record("rejected", err.message);
      await AuditRepository.log({ userId: user._id, eventId: event.id, runId: event.runId, rule: "domain", message: err.message });
      return { id: event.id, status: "rejected", reason: err.message };
    }
  },
};

async function startRun(user: UserDoc, route: RouteDoc, event: GameEvent) {
  await RouteRepository.incPlays(route._id);
  return RunRepository.create({
    _id: event.runId,
    userId: user._id,
    routeId: route._id,
    enteId: route.enteId,
    startedAt: new Date(event.createdAt),
    livesLeft: gameRules.livesPerRun,
    lastEventAt: new Date(event.createdAt),
  });
}

async function award(user: UserDoc, run: RunDocument, route: RouteDoc, points: number) {
  if (points <= 0) return;
  run.points += points;
  await UserRepository.addPoints(user._id, points);
  await ScoreRepository.add(user._id, points, String(run._id), route.enteId as Types.ObjectId);
}

async function unlock(user: UserDoc, badgeId: string) {
  if (BADGES.some((b) => b.id === badgeId)) await UserRepository.addBadge(user._id, badgeId);
}

/** Applica le regole di gioco autoritative. Restituisce i punti assegnati. */
async function apply(user: UserDoc, route: RouteDoc, stop: StopDoc | null, run: RunDocument | null, event: GameEvent): Promise<number> {
  const p = event.payload;
  if (p.kind === "RUN_STARTED") {
    if (!run) await startRun(user, route, event);
    return 0;
  }
  if (!run) throw new DomainReject("Partita inesistente");
  if (run.status !== "in_progress" && p.kind !== "ROUTE_RATED") throw new DomainReject("Partita già chiusa");
  run.lastEventAt = new Date(event.createdAt);
  if (event.location) run.lastLocation = event.location;
  let points = 0;

  switch (p.kind) {
    case "STOP_REACHED": {
      if (!stop) throw new DomainReject("Tappa inesistente");
      const expected = route.stops[run.completedStopIds.length];
      if (expected?.id !== stop.id) throw new DomainReject("Tappa fuori ordine");
      if (!run.reachedStopIds.includes(stop.id)) run.reachedStopIds.push(stop.id);
      break;
    }
    case "CHALLENGE_COMPLETED": {
      if (!stop || !run.reachedStopIds.includes(stop.id)) throw new DomainReject("Tappa non ancora raggiunta");
      if (run.completedStopIds.includes(stop.id)) throw new DomainReject("Tappa già completata");
      const c = stop.challenges.find((x) => x.id === p.challengeId);
      if (!c || c.type !== p.answer.type) throw new DomainReject("Sfida inesistente");
      if (run.challengeResults.some((r) => r.challengeId === c.id && r.stopId === stop.id))
        throw new DomainReject("Sfida già risolta");
      let success = false;
      const a = p.answer;
      if (a.type === "quiz") success = !a.timedOut && a.optionId === c.correctOptionId;
      if (a.type === "chronology") success = a.order.join(",") === (c.items ?? []).map((i) => i.id).join(",");
      if (a.type === "detail") success = a.matched && a.similarity >= (c.similarityThreshold ?? 0.5) && a.similarity <= 1;
      if (a.type === "photo") success = a.taken;
      if (!success && (a.type === "quiz" || a.type === "chronology")) run.livesLeft = Math.max(0, run.livesLeft - 1);
      points = success ? (c.points ?? 0) : 0;
      run.challengeResults.push({ stopId: stop.id, challengeId: c.id, points, success });
      await award(user, run, route, points);
      if (success && a.type === "detail") await unlock(user, "occhio-da-falco");
      if (success && a.type === "quiz") {
        const quizOk = await countCorrectQuizzes(user._id);
        if (quizOk + 1 >= 10) await unlock(user, "cervellone");
      }
      break;
    }
    case "STOP_COMPLETED": {
      if (!stop || !run.reachedStopIds.includes(stop.id)) throw new DomainReject("Tappa non ancora raggiunta");
      if (run.completedStopIds.includes(stop.id)) throw new DomainReject("Tappa già completata");
      const results = run.challengeResults.filter((r) => r.stopId === stop.id);
      if (results.length < stop.challenges.length) throw new DomainReject("Sfide della tappa incomplete");
      const max = stop.challenges.reduce((n, c) => n + (c.points ?? 0), 0);
      const earned = results.reduce((n, r) => n + (r.points ?? 0), 0);
      run.starsByStopId.set(stop.id, calculateStars(earned, max));
      run.completedStopIds.push(stop.id);
      points = stop.arrivalPoints ?? 30;
      await award(user, run, route, points);
      await unlock(user, "primo-passo");
      break;
    }
    case "FINALE_COMPLETED": {
      if (run.completedStopIds.length < route.stops.length) throw new DomainReject("Completa prima tutte le tappe");
      const f = route.finale;
      const max = f?.points ?? 100;
      // chest_boss: metà punti al forziere e metà al guardiano.
      const qs = f?.bossQuestions ?? [];
      const parts: number[] = [];
      if (p.answers.order) parts.push(p.answers.order.join(",") === chestOrder(route.stops).join(",") ? 1 : 1 / 3);
      if (p.answers.boss && qs.length) {
        const answers = p.answers.boss;
        parts.push(qs.filter((q) => answers.find((a) => a.questionId === q.id)?.optionId === q.correctOptionId).length / qs.length);
      }
      points = parts.length ? Math.round((max * parts.reduce((a, b) => a + b, 0)) / parts.length) : 0;
      run.status = "completed";
      run.finishedAt = new Date(event.createdAt);
      await award(user, run, route, points);
      await RouteRepository.incCompletions(route._id);
      await unlock(user, "esploratore");
      if (points > 0) await unlock(user, "apriforziere");
      if ((await RunRepository.countCompletedByUser(user._id)) + 1 >= 3) await unlock(user, "maratoneta");
      break;
    }
    case "ROUTE_RATED": {
      const previous = run.rating ?? null;
      run.rating = p.rating;
      await RouteRepository.addRating(route._id, p.rating, previous);
      break;
    }
    case "RUN_ABANDONED":
      run.status = "abandoned";
      break;
  }
  await run.save();
  return points;
}

async function countCorrectQuizzes(userId: Types.ObjectId) {
  const runs = await RunRepository.byUser(userId);
  return runs.reduce((n, r) => n + r.challengeResults.filter((c) => c.success).length, 0);
}

/** Posizione nella classifica del percorso (Figma 15). */
async function rankOf(run: RunDocument) {
  const all = await RunRepository.byRoutes([run.routeId as Types.ObjectId]);
  return all.filter((r) => r.status === "completed" && r.points > run.points).length + 1;
}
