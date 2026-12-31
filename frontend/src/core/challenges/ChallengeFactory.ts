import type { ChallengeDefinition } from "@geoheritage/types";
import type { IChallenge } from "./IChallenge";

export abstract class ChallengeFactory {
  abstract createChallenge(definition: ChallengeDefinition, answerSalt: string): IChallenge;

  /** Trasforma il JSON di una tappa in sfide giocabili */
  createAll(definitions: ChallengeDefinition[], answerSalt: string): IChallenge[] {
    return definitions.map((d) => this.createChallenge(d, answerSalt));
  }
}
