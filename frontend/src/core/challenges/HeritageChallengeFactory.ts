import type { ChallengeDefinition } from "@geoheritage/types";
import { ChallengeFactory } from "./ChallengeFactory";
import type { IChallenge } from "./IChallenge";
import { ChronologyChallenge } from "./products/ChronologyChallenge";
import { PhotoChallenge } from "./products/PhotoChallenge";
import { QuizChallenge } from "./products/QuizChallenge";
import { SouvenirPhotoChallenge } from "./products/SouvenirPhotoChallenge";

/**
 * Istanzia la sfida giusta leggendo il campo "type" dei metadati JSON del pacchetto.
 * Per aggiungere un nuovo mini-gioco basta una nuova classe IChallenge e un nuovo case
 */
export class HeritageChallengeFactory extends ChallengeFactory {
  createChallenge(definition: ChallengeDefinition, answerSalt: string): IChallenge {
    switch (definition.type) {
      case "quiz":
        return new QuizChallenge(definition, answerSalt);
      case "detail":
        return new PhotoChallenge(definition);
      case "chronology":
        return new ChronologyChallenge(definition, answerSalt);
      case "photo":
        return new SouvenirPhotoChallenge(definition);
    }
  }
}
