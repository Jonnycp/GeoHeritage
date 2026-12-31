import type { PublicUser } from "./user.ts";

export type IllustrationKind =
  | "basilica"
  | "arch"
  | "square"
  | "cathedral"
  | "focaccia"
  | "orecchiette"
  | "pier"
  | "theater"
  | "castle"
  | "campus"
  | "default";

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt?: string;
  isNew?: boolean;
}

export interface CollectedCard {
  id: string;
  routeId: string;
  routeTitle: string;
  stopId: string;
  title: string;
  imageUrl?: string;
  landmarkType: IllustrationKind;
  year?: string;
  collectedAt?: string;
  rarityPercent: number;
  favorite: boolean;
  locked: boolean;
}

export interface ProfileStats {
  streakDays: number;
  routesCompleted: number;
  stopsCompleted: number;
  totalPoints: number;
  badges: Badge[];
  friendsCount: number;
  friendsPlayingNow: number;
  friendPreview: { id: string; nickname: string; userImageUrl?: string }[];
}

export interface DiaryEntry {
  runId: string;
  routeId: string;
  routeTitle: string;
  date: string;
  status: "completed" | "in_progress";
  stopsDone: number;
  stopsTotal: number;
  durationSeconds?: number;
  points: number;
  photos: { id: string; url: string; caption?: string; favorite: boolean; selfie: boolean }[];
}

export interface LeaderboardEntry {
  rank: number;
  user: PublicUser;
  points: number;
  isMe: boolean;
}

export interface Friend extends PublicUser {
  points: number;
  isPlaying: boolean;
  currentRouteTitle?: string;
  lastSeenAt?: string;
}

export interface FriendRequest {
  id: string;
  from: PublicUser & { points: number };
  createdAt: string;
}
