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
