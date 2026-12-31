import type { GameEvent } from "@geoheritage/types";
import type { RouteDoc, StopDoc } from "../../data/models/Route.ts";
import type { UserDoc } from "../../data/models/User.ts";
import { gameRules } from "../../config/env.ts";
import { haversineMeters } from "../../utils/geo.ts";

/**
 * Anti-Cheating Validator (cap. 2.5 del documento): controlli post-hoc basati su
 * regole (rule-based anomaly detection) applicati a ogni evento della Outbox
 * prima di aggiornare punteggi e classifiche.
 */
export interface AntiCheatContext {
  event: GameEvent;
  user: UserDoc;
  route: RouteDoc | null;
  stop: StopDoc | null;
  /** Ultimo evento accettato dello stesso utente con posizione. */
  previous: { lat: number; lng: number; accuracy: number; timestamp: number; createdAt: number } | null;
  /** Sfide inviate dall'utente nell'ultimo minuto. */
  recentChallenges: number;
  now: number;
}

export interface Violation {
  rule: string;
  message: string;
  data?: Record<string, unknown>;
}

export interface AntiCheatRule {
  readonly name: string;
  check(ctx: AntiCheatContext): Violation | null;
}

const needsLocation = new Set(["STOP_REACHED", "CHALLENGE_COMPLETED", "STOP_COMPLETED"]);

/** Orologio: niente eventi dal futuro né troppo vecchi (replay). */
export const TimestampRule: AntiCheatRule = {
  name: "timestamp",
  check({ event, now }) {
    if (event.createdAt > now + gameRules.maxClockSkewMs)
      return { rule: this.name, message: "Evento con data nel futuro" };
    if (now - event.createdAt > gameRules.maxEventAgeMs)
      return { rule: this.name, message: "Evento troppo vecchio" };
    if (event.location && Math.abs(event.location.timestamp - event.createdAt) > 10 * 60 * 1000)
      return { rule: this.name, message: "Telemetria GPS non coerente con l'evento" };
    return null;
  },
};

/** Gli eventi spaziali devono avere un campione GPS affidabile. */
export const LocationPresenceRule: AntiCheatRule = {
  name: "location-presence",
  check({ event }) {
    if (!needsLocation.has(event.payload.kind)) return null;
    const l = event.location;
    if (!l) return { rule: this.name, message: "Posizione mancante" };
    if (!Number.isFinite(l.lat) || !Number.isFinite(l.lng) || Math.abs(l.lat) > 90 || Math.abs(l.lng) > 180)
      return { rule: this.name, message: "Coordinate non valide" };
    if (!(l.accuracy > 0)) return { rule: this.name, message: "Accuratezza GPS non plausibile (0 m)", data: { accuracy: l.accuracy } };
    if (l.accuracy > gameRules.maxAcceptedAccuracyMeters)
      return { rule: this.name, message: "Segnale GPS troppo impreciso", data: { accuracy: l.accuracy } };
    return null;
  },
};

/** Verifica spaziale lato server: il giocatore deve trovarsi dentro la geofence della tappa. */
export const GeofenceRule: AntiCheatRule = {
  name: "geofence",
  check({ event, stop }) {
    if (!needsLocation.has(event.payload.kind) || !stop || !event.location) return null;
    const d = haversineMeters(event.location, { lat: stop.lat ?? 0, lng: stop.lng ?? 0 });
    const tolerance = Math.min(event.location.accuracy, gameRules.maxAccuracyToleranceMeters);
    const limit = gameRules.geofence.exitMeters + tolerance;
    return d > limit
      ? { rule: this.name, message: "Posizione fuori dall'area della tappa", data: { distance: Math.round(d), limit } }
      : null;
  },
};

/** Plausibilità cinematica: velocità massima tra due eventi consecutivi. */
export const KinematicRule: AntiCheatRule = {
  name: "kinematic",
  check({ event, previous }) {
    if (!event.location || !previous) return null;
    const dt = (event.location.timestamp - previous.timestamp) / 1000;
    const raw = haversineMeters(event.location, previous);
    // Sottrae l'incertezza dei due campioni per non penalizzare il jitter GNSS.
    const d = Math.max(0, raw - Math.min(previous.accuracy, 50) - Math.min(event.location.accuracy, 50));
    if (dt <= 0) return d > 0 ? { rule: this.name, message: "Spostamento con tempo nullo o negativo", data: { meters: Math.round(raw) } } : null;
    const speed = d / dt;
    return speed > gameRules.maxSpeedMetersPerSecond
      ? { rule: this.name, message: "Velocità di spostamento impossibile", data: { speedKmh: Math.round(speed * 3.6), meters: Math.round(raw), seconds: Math.round(dt) } }
      : null;
  },
};

/** Rate limit sulle risposte: tempi non umani o raffiche di invii. */
export const AnswerRateRule: AntiCheatRule = {
  name: "answer-rate",
  check({ event, recentChallenges }) {
    if (event.payload.kind !== "CHALLENGE_COMPLETED") return null;
    const min = gameRules.minAnswerMs[event.payload.answer.type];
    if (event.payload.elapsedMs < min)
      return { rule: this.name, message: "Risposta troppo veloce per un umano", data: { elapsedMs: event.payload.elapsedMs } };
    if (recentChallenges >= gameRules.maxChallengesPerMinute)
      return { rule: this.name, message: "Troppe sfide inviate in un minuto" };
    return null;
  },
};

/** Firma tipica dei simulatori di posizione: coordinate identiche al decimale tra tappe diverse. */
export const SpoofPatternRule: AntiCheatRule = {
  name: "spoof-pattern",
  check({ event, previous, stop }) {
    if (!event.location || event.payload.kind !== "STOP_REACHED" || !stop) return null;
    const exactlyOnPoi = event.location.lat === stop.lat && event.location.lng === stop.lng;
    if (exactlyOnPoi) return { rule: this.name, message: "Coordinate coincidenti al millimetro con la tappa" };
    if (!previous) return null;
    const identical = event.location.lat === previous.lat && event.location.lng === previous.lng;
    if (identical && event.location.timestamp - previous.timestamp > 60_000)
      return { rule: this.name, message: "Posizione congelata tra tappe diverse" };
    return null;
  },
};

export class AntiCheatValidator {
  private readonly rules: AntiCheatRule[];
  constructor(rules: AntiCheatRule[] = [TimestampRule, LocationPresenceRule, GeofenceRule, KinematicRule, AnswerRateRule, SpoofPatternRule]) {
    this.rules = rules;
  }
  /** Restituisce la prima violazione trovata (o null se l'evento è plausibile). */
  validate(ctx: AntiCheatContext): Violation | null {
    for (const rule of this.rules) {
      const v = rule.check(ctx);
      if (v) return v;
    }
    return null;
  }
}
