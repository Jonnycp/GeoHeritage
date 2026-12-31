import type { ChallengeAnswer, ChronologyChallengeDefinition } from "@geoheritage/types";
import ChronologyChallengeView from "../../../components/game/challenges/ChronologyChallengeView";
import { answerHash } from "../../../utils/crypto";
import type { ChallengeRenderProps, IChallenge } from "../IChallenge";

/** Challenge: riordinare gli eventi dal più antico al più recente. */
export class ChronologyChallenge implements IChallenge {
  readonly type = "chronology" as const;
  readonly label = "Cronologia";
  readonly definition: ChronologyChallengeDefinition;
  private readonly salt: string;

  constructor(definition: ChronologyChallengeDefinition, salt: string) {
    this.definition = definition;
    this.salt = salt;
  }
  get id() {
    return this.definition.id;
  }
  get points() {
    return this.definition.points;
  }

  async validateAnswer(answer: ChallengeAnswer) {
    if (answer.type !== "chronology") return false;
    return (await answerHash(this.salt, this.id, answer.order.join(","))) === this.definition.answerHash;
  }

  render(props: ChallengeRenderProps) {
    return <ChronologyChallengeView key={this.id} challenge={this} {...props} />;
  }
}
