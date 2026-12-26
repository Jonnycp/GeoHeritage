/**
 * Sfide data-driven: il JSON del pacchetto viene trasformato in oggetti
 * IChallenge dalla HeritageChallengeFactory (Factory Method).
 * Le soluzioni non viaggiano in chiaro: il client riceve solo l'hash
 * SHA-256(answerSalt + ":" + challengeId + ":" + risposta).
 */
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
  /** Spiegazione mostrata dopo la risposta (Figma 28). */
  explanation?: { title: string; text: string };
}

/** "Trova il dettaglio": confronto immagini on-device con MediaPipe. */
export interface DetailChallengeDefinition extends ChallengeBase {
  type: "detail";
  instruction: string;
  viewfinderHint: string;
  referenceImageUrl: string;
  similarityThreshold: number;
}

/** "Cronologia": riordinare eventi/monumenti dal più antico al più recente. */
export interface ChronologyChallengeDefinition extends ChallengeBase {
  type: "chronology";
  instruction: string;
  items: { id: string; label: string }[];
  answerHash: string;
}

/** "Foto ricordo": scatto libero salvato nel diario. */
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
  /** Forziere: riordinare le carte raccolte (dalla più antica). */
  chest?: { instruction: string; answerHash: string; maxAttempts: number };
  /** Guardiano: domande finali con le vite. */
  boss?: { name: string; questions: BossQuestion[] };
}

/** Risposta inviata dal client all'interno di un evento CHALLENGE_COMPLETED. */
export type ChallengeAnswer =
  | { type: "quiz"; optionId: string | null; timedOut: boolean }
  | { type: "detail"; similarity: number; matched: boolean }
  | { type: "chronology"; order: string[] }
  | { type: "photo"; taken: boolean };
