import { useEffect, useRef, useState } from "react";
import type { ChronologyChallenge } from "../../../core/challenges/products/ChronologyChallenge";
import type { ChallengeRenderProps } from "../../../core/challenges/IChallenge";
import Mascot from "../../brand/Mascot";
import Button from "../../ui/Button";
import GameExitModal from "../GameExitModal";
import GameTopBar from "../GameTopBar";
import QuizQuestionCard from "../QuizQuestionCard";
import QuizStatusBar from "../QuizStatusBar";
import SortableList, { type SortableItem } from "./SortableList";

export default function ChronologyChallengeView({
  challenge,
  stepIndex,
  totalSteps,
  lives,
  onComplete,
  onExit,
}: ChallengeRenderProps & { challenge: ChronologyChallenge }) {
  const def = challenge.definition;
  const [items, setItems] = useState<SortableItem[]>(def.items);
  const [status, setStatus] = useState<"idle" | "correct" | "wrong">("idle");
  const [showExit, setShowExit] = useState(false);
  const startedAtRef = useRef(0);
  const elapsedRef = useRef(0);

  useEffect(() => {
    startedAtRef.current = performance.now();
  }, []);

  async function handleAction() {
    const order = items.map((i) => i.id);
    if (status === "idle") {
      elapsedRef.current = startedAtRef.current
        ? performance.now() - startedAtRef.current
        : 0;
      const ok = await challenge.validateAnswer({ type: "chronology", order });
      setStatus(ok ? "correct" : "wrong");
      if (!ok) navigator.vibrate?.(200);
      return;
    }
    onComplete({
      answer: { type: "chronology", order },
      success: status === "correct",
      points: status === "correct" ? def.points : 0,
      elapsedMs: elapsedRef.current,
    });
  }

  const livesNow = status === "wrong" ? Math.max(0, lives - 1) : lives;

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-secondary/10">
      <header className="shrink-0 space-y-3 px-4 pt-[max(2.25rem,env(safe-area-inset-top))] pb-3">
        <GameTopBar
          currentStep={stepIndex + 1}
          totalSteps={totalSteps}
          onClose={() => setShowExit(true)}
        />
        <QuizStatusBar
          secondsLeft={-1}
          lives={livesNow}
          maxLives={3}
          className="[&>div:first-child]:invisible"
        />
      </header>

      <main className="flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto px-4 pb-3">
        <QuizQuestionCard
          categoryLabel="CRONOLOGIA"
          points={def.points}
          question={def.instruction}
        />
        <SortableList
          items={items}
          onChange={setItems}
          disabled={status !== "idle"}
          tone={status}
        />
      </main>

      <footer className="relative z-20 shrink-0 px-4 pt-2 pb-6">
        <Mascot
          variant="occhiali"
          imgClassName="h-16 w-16 object-contain"
          bubbleClassName="text-sm!"
        >
          {status === "correct"
            ? `Perfetto! +${def.points} punti!`
            : status === "wrong"
              ? "Non è l'ordine giusto: -1 vita. Andiamo avanti!"
              : (def.mascotHint ?? "Trascina le schede: in alto il più antico!")}
        </Mascot>
        <Button type="button" onClick={() => void handleAction()}>
          {status === "idle" ? "Conferma l'ordine" : "Vai avanti"}
        </Button>
      </footer>

      <GameExitModal
        open={showExit}
        onCancel={() => setShowExit(false)}
        onConfirm={() => {
          setShowExit(false);
          onExit();
        }}
      />
    </div>
  );
}
