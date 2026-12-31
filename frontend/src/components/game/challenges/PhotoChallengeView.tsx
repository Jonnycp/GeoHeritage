import type { PhotoChallenge } from "../../../core/challenges/products/PhotoChallenge";
import type { ChallengeRenderProps } from "../../../core/challenges/IChallenge";
import FindDetailGame from "../FindDetailGame";

export default function PhotoChallengeView({
  challenge,
  onComplete,
  onExit,
}: ChallengeRenderProps & { challenge: PhotoChallenge }) {
  const def = challenge.definition;

  return (
    <FindDetailGame
      detail={{
        id: def.id,
        points: def.points,
        badgeLabel: "TROVA IL DETTAGLIO",
        instruction: def.instruction,
        viewfinderHint: def.viewfinderHint,
        mascotMessage: def.mascotHint ?? "Occhio aperto!",
        referenceImageUrl: def.referenceImageUrl,
        similarityThreshold: def.similarityThreshold,
      }}
      onComplete={(result) => {
        void (async () => {
          const photo = result.photo
            ? await (await fetch(result.photo)).blob()
            : undefined;
          onComplete({
            answer: result.answer,
            success: result.success,
            points: result.points,
            elapsedMs: result.elapsedMs,
            ...(photo ? { photo } : {}),
          });
        })();
      }}
      onExit={onExit}
    />
  );
}
