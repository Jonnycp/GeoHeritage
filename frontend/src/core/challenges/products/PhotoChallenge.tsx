import type { ChallengeAnswer, DetailChallengeDefinition } from "@geoheritage/types";
import PhotoChallengeView from "../../../components/game/challenges/PhotoChallengeView";
import type { ChallengeRenderProps, IChallenge } from "../IChallenge";

/**
 * Challenge: "Trova il dettaglio". 
 * Il confronto tra la foto e l'immagine di riferimento avviene on-device con MediaPipe (embedding + similarità coseno).
 */
export class PhotoChallenge implements IChallenge {
  readonly type = "detail" as const;
  readonly label = "Trova il dettaglio";
  readonly definition: DetailChallengeDefinition;

  constructor(definition: DetailChallengeDefinition) {
    this.definition = definition;
  }
  get id() {
    return this.definition.id;
  }
  get points() {
    return this.definition.points;
  }

  async validateAnswer(answer: ChallengeAnswer) {
    return answer.type === "detail" && answer.similarity >= this.definition.similarityThreshold;
  }

  render(props: ChallengeRenderProps) {
    return <PhotoChallengeView key={this.id} challenge={this} {...props} />;
  }
}
