import type { ChallengeAnswer, QuizChallengeDefinition } from "@geoheritage/types";
import QuizChallengeView from "../../../components/game/challenges/QuizChallengeView";
import { answerHash } from "../../../utils/crypto";
import type { ChallengeRenderProps, IChallenge } from "../IChallenge";

/** Challenge: quiz a scelta multipla con timer e validazione hash offline. */
export class QuizChallenge implements IChallenge {
  readonly type = "quiz" as const;
  readonly label = "Quiz lampo";
  readonly definition: QuizChallengeDefinition;
  private readonly salt: string;

  constructor(definition: QuizChallengeDefinition, salt: string) {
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
    if (answer.type !== "quiz" || answer.timedOut || !answer.optionId) return false;
    return (await answerHash(this.salt, this.id, answer.optionId)) === this.definition.answerHash;
  }

  /** Dopo la risposta mostra quale opzione era giusta (ricavata confrontando gli hash). */
  async findCorrectOptionId() {
    for (const o of this.definition.options) {
      if (await this.validateAnswer({ type: "quiz", optionId: o.id, timedOut: false })) {
        return o.id;
      }
    }
    return undefined;
  }

  render(props: ChallengeRenderProps) {
    return <QuizChallengeView key={this.id} challenge={this} {...props} />;
  }
}
