import type { ChallengeAnswer } from "@geoheritage/types";

export interface GameChallengeResult {
  success: boolean;
  points: number;
  elapsedMs: number;
  answer: ChallengeAnswer;
  photo?: string;
}

export function calculateStars(earnedPoints: number, maxPoints: number): number {
  if (maxPoints <= 0) return 3;
  const ratio = Math.max(0, Math.min(1, earnedPoints / maxPoints));
  if (ratio >= 1) return 3;
  if (ratio >= 0.5) return 2;
  if (ratio > 0) return 1;
  return 0;
}