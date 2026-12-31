export type ChallengeType = "quiz" | "detail" | "chronology" | "photo";

interface ChallengeBase {
  id: string;
  type: ChallengeType;
  points: number;
  mascotHint?: string;
}

export interface QuizChallengeDefinition extends ChallengeBase {
  type: "quiz";
  question: string;
  options: { id: string; label: string }[];
  timeLimitSeconds: number;
  answerHash: string;
  explanation?: { title: string; text: string };
}

export interface DetailChallengeDefinition extends ChallengeBase {
  type: "detail";
  instruction: string;
  viewfinderHint: string;
  referenceImageUrl: string;
  similarityThreshold: number;
}

export interface ChronologyChallengeDefinition extends ChallengeBase {
  type: "chronology";
  instruction: string;
  items: { id: string; label: string }[];
  answerHash: string;
}

export interface PhotoChallengeDefinition extends ChallengeBase {
  type: "photo";
  instruction: string;
}

export type ChallengeDefinition =
  | QuizChallengeDefinition
  | DetailChallengeDefinition
  | ChronologyChallengeDefinition
  | PhotoChallengeDefinition;

export type FinaleType = "chest" | "boss" | "inventory" | "chest_boss";

export interface BossQuestion {
  id: string;
  question: string;
  options: { id: string; label: string }[];
  answerHash: string;
}

export interface FinaleDefinition {
  type: FinaleType;
  points: number;
  chest?: { instruction: string; answerHash: string; maxAttempts: number };
  boss?: { name: string; questions: BossQuestion[] };
}

/** Risposta inviata dal client all'interno di un evento CHALLENGE_COMPLETED. */
export type ChallengeAnswer =
  | { type: "quiz"; optionId: string | null; timedOut: boolean }
  | { type: "detail"; similarity: number; matched: boolean }
  | { type: "chronology"; order: string[] }
  | { type: "photo"; taken: boolean };
