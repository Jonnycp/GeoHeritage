import type { ChallengeAnswer } from "./challenge.ts";
import type { LocationSample } from "./geo.ts";

export type RunStatus = "in_progress" | "completed" | "abandoned";

/** Progresso locale (IndexedDB) e autoritativo (MongoDB) di un percorso. */
export interface RouteRun {
  id: string;
  routeId: string;
  status: RunStatus;
  startedAt: number;
  finishedAt?: number;
  /** Tappe raggiunte (geofence) e completate, in ordine. */
  reachedStopIds: string[];
  completedStopIds: string[];
  /** Esito locale (ottimistico) di ogni sfida. */
  challengeResults: { stopId: string; challengeId: string; points: number; success: boolean }[];
  starsByStopId: Record<string, number>;
  points: number;
  lives: number;
  /** Ultimo checkpoint virtuale: tappa corrente e sfida in corso. */
  checkpoint?: { stopId: string; challengeIndex: number };
  rating?: number;
  selfieDataUrl?: string;
  /** Valori confermati dal server dopo la sync. */
  confirmed?: { points: number; completedStopIds: string[]; rank?: number };
  flagged?: boolean;
}

/**
 * Mutazioni di gioco serializzate nella Outbox Queue.
 * Ogni evento ha una chiave di idempotenza, un timestamp e la telemetria GPS.
 */
export interface FinaleAnswers {
  order?: string[];
  boss?: { questionId: string; optionId: string }[];
}

export type GameEventPayload =
  | { kind: "RUN_STARTED"; routeId: string }
  | { kind: "STOP_REACHED"; routeId: string; stopId: string }
  | {
      kind: "CHALLENGE_COMPLETED";
      routeId: string;
      stopId: string;
      challengeId: string;
      answer: ChallengeAnswer;
      /** Millisecondi tra apertura sfida e risposta (rate limit anti-bot). */
      elapsedMs: number;
    }
  | { kind: "STOP_COMPLETED"; routeId: string; stopId: string }
  | {
      kind: "FINALE_COMPLETED";
      routeId: string;
      /** Forziere: ordine delle carte; Guardiano: risposte alle domande (chest_boss li ha entrambi). */
      answers: FinaleAnswers;
      livesLeft: number;
    }
  | { kind: "ROUTE_RATED"; routeId: string; rating: number }
  | { kind: "RUN_ABANDONED"; routeId: string };

export interface GameEvent {
  /** Chiave di idempotenza (UUID v4). */
  id: string;
  runId: string;
  createdAt: number;
  location?: LocationSample;
  payload: GameEventPayload;
}
