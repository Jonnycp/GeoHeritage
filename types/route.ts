import type { ChallengeDefinition, FinaleDefinition } from "./challenge.ts";

export type RouteDifficulty = "facile" | "media" | "difficile";
export type RouteStatus = "draft" | "published";

export type LandmarkType =
  | "square"
  | "arch"
  | "basilica"
  | "cathedral"
  | "castle"
  | "campus";

export type StopColor = "secondary" | "primary" | "yellow" | "coral" | "navy";

export interface StopStory {
  title: string;
  text: string;
  funFact?: string;
  audioUrl?: string;
  audioDurationSeconds?: number;
}

export interface RouteSummary {
  id: string;
  title: string;
  description: string;
  imageUrl?: string;
  area: string;
  ente: { id: string; name: string; userImageUrl?: string };
  durationMinutes: number;
  distanceKm: number;
  difficulty: RouteDifficulty;
  rating: number;
  ratingsCount: number;
  plays: number;
  recentPlayers: { id: string; userImageUrl?: string }[];
  badge?: string;
  stopsCount: number;
  stops: Pick<Stop, "id" | "order" | "name" | "shortName" | "lat" | "lng" | "color" | "landmarkType">[];
  distanceMeters?: number;
  publishedAt?: string;
  version: number;
}

export interface Stop {
  id: string;
  order: number;
  name: string;
  shortName: string;
  lat: number;
  lng: number;
  color: StopColor;
  landmarkType: LandmarkType;
  imageUrl?: string;
  story: StopStory;
  challenges: ChallengeDefinition[];
  card: { title: string; imageUrl?: string; year?: string };
  arrivalPoints: number;
}

/** Pacchetto culturale scaricabile per il gioco offline. */
export interface RoutePackage extends Omit<RouteSummary, "stops" | "distanceMeters"> {
  stops: Stop[];
  finale: FinaleDefinition;
  answerSalt: string;
  mediaUrls: string[];
  bbox: [number, number, number, number];
  sizeBytesEstimate: number;
}
