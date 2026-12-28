import type { ChallengeDefinition } from "./challenge.ts";

export interface RouteSummary {
  id: string;
  title: string;
  description: string;
  imageUrl?: string;
  area: string;
  ente: { id: string; name: string; avatarSeed: string };
  durationMinutes: number;
  distanceKm: number;
  difficulty: "facile" | "media" | "difficile";
  rating: number;
  ratingsCount: number;
  plays: number;
  recentPlayers: { id: string }[];
  badge?: string;
  stopsCount: number;
  stops: Stop[];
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
  color: "secondary" | "primary" | "yellow" | "coral" | "navy";
  landmarkType:
    | "square"
    | "arch"
    | "basilica"
    | "cathedral"
    | "castle"
    | "campus";
  imageUrl?: string;
  story: {
    title: string;
    text: string;
    funFact?: string;
    audioUrl?: string;
    audioDurationSeconds?: number;
  };
  challenges: ChallengeDefinition[];
  card: { title: string; imageUrl?: string; year?: string };
  arrivalPoints: number; //punti archiviando 
}
