import type { ChallengeDefinition, FinaleDefinition } from "./challenge.ts";

export type RouteDifficulty = "facile" | "media" | "difficile";
export type RouteStatus = "draft" | "published";

/** Tipologia di monumento: decide l'illustrazione dell'isola nella mappa del tesoro. */
export type LandmarkType =
  | "square"
  | "arch"
  | "basilica"
  | "cathedral"
  | "castle"
  | "campus";

export type StopColor = "secondary" | "primary" | "yellow" | "coral" | "navy";

/** Storia del luogo (Figma 10). */
export interface StopStory {
  title: string;
  text: string;
  funFact?: string;
  audioUrl?: string;
  audioDurationSeconds?: number;
}

/** Tappa / Point Of Interest con geofence. */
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
  /** Carta collezionabile sbloccata completando la tappa. */
  card: { title: string; imageUrl?: string; year?: string };
  /** Punti assegnati per il solo arrivo (validato dal server). */
  arrivalPoints: number;
}

/** Riepilogo per liste e mappa Esplora (senza contenuti di gioco). */
export interface RouteSummary {
  id: string;
  title: string;
  description: string;
  imageUrl?: string;
  area: string;
  ente: { id: string; name: string; avatarSeed: string };
  durationMinutes: number;
  distanceKm: number;
  difficulty: RouteDifficulty;
  rating: number;
  ratingsCount: number;
  plays: number;
  /** Ultimi giocatori, per la pillola con gli avatar. */
  recentPlayers: { id: string; avatarSeed: string }[];
  badge?: string;
  stopsCount: number;
  /** Solo coordinate e nomi delle tappe, per disegnarle in mappa. */
  stops: Pick<Stop, "id" | "order" | "name" | "shortName" | "lat" | "lng" | "color" | "landmarkType">[];
  /** Distanza dall'utente in metri (se la query era geolocalizzata). */
  distanceMeters?: number;
  publishedAt?: string;
  version: number;
}

/** Pacchetto culturale scaricabile per il gioco offline. */
export interface RoutePackage extends Omit<RouteSummary, "stops" | "distanceMeters"> {
  stops: Stop[];
  finale: FinaleDefinition;
  /** Sale per gli hash delle risposte (validazione locale senza svelare la soluzione). */
  answerSalt: string;
  /** Tutte le URL di media da mettere in cache per il gioco offline. */
  mediaUrls: string[];
  /** Bounding box [minLng, minLat, maxLng, maxLat] per il download delle tile. */
  bbox: [number, number, number, number];
  sizeBytesEstimate: number;
}
