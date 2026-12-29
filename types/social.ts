import type { PublicUser } from "./user";

export interface CollectedCard {
  id: string;
  routeId: string;
  routeTitle: string;
  stopId: string;
  title: string;
  landmarkType: IllustrationKind;
  collectedAt?: Date;
  rarityPercent: number; //percentuale di rarità calcolata in base al numero di collezionisti che l'hanno sbloccata
  favorite: boolean;
  locked: boolean;
}

export type IllustrationKind =
  | "basilica"
  | "arco"
  | "piazza"
  | "cattedrale"
  | "focaccia"
  | "orecchiette"
  | "molo"
  | "teatro"
  | "castello"
  | "default";

export interface LeaderboardEntry {
  rank: number;
  user: PublicUser;
  weeklyPoints: number;
  allTimePoints: number;
  isFriend: boolean;
}

export interface DiaryEntry {
  id: string;
  runId: string;
  routeId: string;
  routeTitle: string;
  date: string;
  status: "completed" | "in_progress";
  stopsDone: number;
  stopsTotal: number;
  durationSeconds?: number;
  points: number;
  photos: { id: string; url: string; caption?: string; isFavorite: boolean; isSelfie: boolean }[];
}

export interface FriendRequest {
  id: string;
  from: PublicUser & { points: number };
  createdAt: string;
}

export interface Friend extends PublicUser {
  points: number;
  isPlaying: boolean;
  currentRouteName?: string;
  lastSeenLabel?: string;
}