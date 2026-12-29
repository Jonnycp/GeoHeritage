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
  reachedStopIds: string[];
  completedStopIds: string[];
  challengeResults: {
    stopId: string;
    challengeId: string;
    points: number;
    success: boolean;
  }[];
  starsByStopId: Record<string, number>;
  points: number;
  lives: number;
  checkpoint?: { stopId: string; challengeIndex: number };
  rating?: number;
  selfieDataUrl?: string;
  confirmed?: { points: number; completedStopIds: string[]; rank?: number };
  flagged?: boolean;
}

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
      elapsedMs: number;
    }
  | { kind: "STOP_COMPLETED"; routeId: string; stopId: string }
  | {
      kind: "FINALE_COMPLETED";
      routeId: string;
      answers: FinaleAnswers;
      livesLeft: number;
    }
  | { kind: "ROUTE_RATED"; routeId: string; rating: number }
  | { kind: "RUN_ABANDONED"; routeId: string };

export interface GameEvent {
  id: string;
  runId: string;
  createdAt: number;
  location?: LocationSample;
  payload: GameEventPayload;
}
