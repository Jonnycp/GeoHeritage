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