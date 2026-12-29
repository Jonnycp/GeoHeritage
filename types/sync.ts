import type { GameEvent } from "./src/game.ts";

export type OutboxStatus = "pending" | "syncing" | "synced" | "rejected";

/** Elemento della Outbox Queue in IndexedDB. */
export interface OutboxItem {
  /** = GameEvent.id (chiave di idempotenza) */
  id: string;
  seq: number;
  event: GameEvent;
  status: OutboxStatus;
  attempts: number;
  /** Etichette per la UI (Figma 22). */
  ui: { kind: "stage" | "quiz" | "photo" | "route"; title: string; subtitle: string };
  error?: string;
}

export interface SyncRequest {
  deviceId: string;
  events: GameEvent[];
  /** HMAC-SHA256 di JSON.stringify(events) con la syncKey della sessione. */
  signature: string;
}

export type SyncItemResult =
  | { id: string; status: "accepted"; pointsAwarded: number }
  | { id: string; status: "duplicate" }
  | { id: string; status: "rejected"; reason: string };

export interface SyncResponse {
  results: SyncItemResult[];
  serverTime: number;
  /** Stato autoritativo aggiornato (differenziale) dei run toccati. */
  runs: {
    runId: string;
    routeId: string;
    points: number;
    completedStopIds: string[];
    status: string;
    rank?: number;
  }[];
  totals: { totalPoints: number; xp: number; level: number };
}
