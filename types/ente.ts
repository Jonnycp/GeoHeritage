import type { RouteDifficulty, RouteStatus, Stop } from "./src/route.ts";
import type { FinaleDefinition } from "./src/challenge.ts";

export interface EnteDashboard {
  playersToday: number;
  playersTodayDelta: number;
  routesCompleted: number;
  routesCompletedDelta: number;
  avgPoints: number;
  avgPointsDelta: number;
  rating: number;
  ratingsCount: number;
  playsLast7Days: { day: string; plays: number }[];
  leaderboard: { nickname: string; avatarSeed: string; points: number }[];
  routes: EnteRouteRow[];
}

export interface EnteRouteRow {
  id: string;
  title: string;
  status: RouteStatus;
  plays: number;
  completionRate: number;
  rating: number | null;
  updatedAt: string;
}

/** Documento di authoring di un percorso (le soluzioni sono in chiaro solo qui). */
export interface EnteRouteDraft {
  id?: string;
  title: string;
  description: string;
  area: string;
  imageUrl?: string;
  difficulty: RouteDifficulty;
  durationMinutes: number;
  status?: RouteStatus;
  stops: EnteStopDraft[];
  finale: EnteFinaleDraft;
  updatedAt?: string;
}

export type EnteStopDraft = Omit<Stop, "challenges" | "id"> & {
  id?: string;
  challenges: EnteChallengeDraft[];
};

/** Sfida in authoring: contiene la soluzione in chiaro (mai inviata ai giocatori). */
export type EnteChallengeDraft =
  | {
      id?: string;
      type: "quiz";
      points: number;
      question: string;
      options: { id: string; label: string }[];
      correctOptionId: string;
      timeLimitSeconds: number;
      explanation?: { title: string; text: string };
      mascotHint?: string;
    }
  | {
      id?: string;
      type: "detail";
      points: number;
      instruction: string;
      viewfinderHint: string;
      referenceImageUrl: string;
      similarityThreshold: number;
      mascotHint?: string;
    }
  | {
      id?: string;
      type: "chronology";
      points: number;
      instruction: string;
      /** Già nell'ordine corretto; il client li riceve mescolati. */
      items: { id: string; label: string }[];
      mascotHint?: string;
    }
  | { id?: string; type: "photo"; points: number; instruction: string; mascotHint?: string };

export interface EnteFinaleDraft {
  type: FinaleDefinition["type"];
  points: number;
  bossName?: string;
  bossQuestions?: {
    id?: string;
    question: string;
    options: { id: string; label: string }[];
    correctOptionId: string;
  }[];
}

export interface EnteQrCode {
  id: string;
  code: string;
  label: string;
  placement: string;
  scans: number;
  isPrimary: boolean;
  url: string;
  createdAt: string;
}

export interface EnteQrStats {
  totalScans: number;
  newPlayers: number;
  today: number;
  last7Days: { day: string; scans: number }[];
}

export interface EntePlayerRow {
  id: string;
  nickname: string;
  avatarSeed: string;
  points: number;
  routesPlayed: number;
  lastPlayedAt?: string;
  flagged: boolean;
}
