interface ChallengeBase {
  id: string;
  type: "quiz" | "detail" | "chronology" | "photo";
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
