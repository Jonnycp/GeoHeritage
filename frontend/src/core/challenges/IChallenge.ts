import type { ReactNode } from "react";
import type { ChallengeAnswer, ChallengeDefinition, ChallengeType } from "@geoheritage/types";

/** Esito locale di una sfida: il server lo ricalcola alla sync. */
export interface ChallengeResult {
  answer: ChallengeAnswer;
  success: boolean;
  points: number;
  elapsedMs: number;
  photo?: Blob; //solo dispositivo
}

/** Dati che il controller di gioco passa alla vista della sfida. */
export interface ChallengeRenderProps {
  stepIndex: number;
  totalSteps: number;
  stopOrder: number;
  stopName: string;
  lives: number;
  onComplete: (result: ChallengeResult) => void;
  onExit: () => void;
}

/**
 * Factory Pattern
 * Contratto comune a tutte le attività di gioco: render() e validateAnswer().
 * Il controller di gioco conosce solo questa interfaccia.
 */
export interface IChallenge {
  readonly id: string;
  readonly type: ChallengeType;
  readonly points: number;
  readonly definition: ChallengeDefinition;
  readonly label: string;
  render(props: ChallengeRenderProps): ReactNode;
  validateAnswer(answer: ChallengeAnswer): Promise<boolean>; //Validazione locale, offline, tramite hash: la soluzione non è in chiaro
}
