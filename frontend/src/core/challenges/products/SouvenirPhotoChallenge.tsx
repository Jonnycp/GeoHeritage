import type { ChallengeAnswer, PhotoChallengeDefinition } from "@geoheritage/types";
import SouvenirPhotoView from "../../../components/game/challenges/SouvenirPhotoView";
import type { ChallengeRenderProps, IChallenge } from "../IChallenge";

/** Challenge: "Foto ricordo", scatto libero che finisce nel diario. */
export class SouvenirPhotoChallenge implements IChallenge {
  readonly type = "photo" as const;
  readonly label = "Foto ricordo";
  readonly definition: PhotoChallengeDefinition;

  constructor(definition: PhotoChallengeDefinition) {
    this.definition = definition;
  }
  get id() {
    return this.definition.id;
  }
  get points() {
    return this.definition.points;
  }

  async validateAnswer(answer: ChallengeAnswer) {
    return answer.type === "photo" && answer.taken;
  }

  render(props: ChallengeRenderProps) {
    return <SouvenirPhotoView key={this.id} challenge={this} {...props} />;
  }
}
