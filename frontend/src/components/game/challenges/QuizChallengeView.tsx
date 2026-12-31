import { useEffect, useRef, useState } from "react";
import { Icon } from "@iconify/react";
import type { QuizChallenge } from "../../../core/challenges/products/QuizChallenge";
import type { ChallengeRenderProps } from "../../../core/challenges/IChallenge";
import Mascot from "../../brand/Mascot";
import Button from "../../ui/Button";
import GameExitModal from "../GameExitModal";
import GameTopBar from "../GameTopBar";
import QuizOptionsList, { type QuizAnswerStatus } from "../QuizOptionList";
import QuizQuestionCard from "../QuizQuestionCard";
import QuizStatusBar from "../QuizStatusBar";

export default function QuizChallengeView({
  challenge,
  stepIndex,
  totalSteps,
  lives,
  onComplete,
  onExit,
}: ChallengeRenderProps & { challenge: QuizChallenge }) {
  const quiz = challenge.definition;
  const [secondsLeft, setSecondsLeft] = useState(quiz.timeLimitSeconds);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [answerStatus, setAnswerStatus] = useState<QuizAnswerStatus>("idle");
  const [correctId, setCorrectId] = useState<string | undefined>(undefined);
  const [showExitModal, setShowExitModal] = useState(false);
  const startedAtRef = useRef(0);
  const elapsedRef = useRef(0);

  const isRoundFinished = answerStatus !== "idle";
  const livesNow =
    answerStatus === "wrong" || answerStatus === "timeout"
      ? Math.max(0, lives - 1)
      : lives;

  useEffect(() => {
    startedAtRef.current = performance.now();
  }, []);

  useEffect(() => {
    if (showExitModal || isRoundFinished) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [showExitModal, isRoundFinished]);

  useEffect(() => {
    if (secondsLeft !== 0 || answerStatus !== "idle") return;
    let cancelled = false;
    elapsedRef.current = startedAtRef.current
      ? performance.now() - startedAtRef.current
      : 0;
    void challenge.findCorrectOptionId().then((id) => {
      if (cancelled) return;
      setCorrectId(id);
      setAnswerStatus("timeout");
      navigator.vibrate?.(200);
    });
    return () => {
      cancelled = true;
    };
  }, [secondsLeft, answerStatus, challenge]);

  async function handleActionClick() {
    if (isRoundFinished) {
      const success = answerStatus === "correct";
      onComplete({
        answer: {
          type: "quiz",
          optionId: answerStatus === "timeout" ? null : selectedId,
          timedOut: answerStatus === "timeout",
        },
        success,
        points: success ? quiz.points : 0,
        elapsedMs: elapsedRef.current,
      });
      return;
    }

    if (!selectedId) return;
    elapsedRef.current = startedAtRef.current
      ? performance.now() - startedAtRef.current
      : 0;
    const ok = await challenge.validateAnswer({
      type: "quiz",
      optionId: selectedId,
      timedOut: false,
    });
    setCorrectId(await challenge.findCorrectOptionId());
    setAnswerStatus(ok ? "correct" : "wrong");
    if (!ok) navigator.vibrate?.(200);
  }

  const mascotMessage =
    answerStatus === "correct"
      ? `Grande! Hai guadagnato +${quiz.points} punti!`
      : answerStatus === "timeout"
        ? "Tempo scaduto! Perdi una vita, ma si va avanti!"
        : answerStatus === "wrong"
          ? "Peccato, risposta sbagliata: -1 vita. Leggi la spiegazione!"
          : (quiz.mascotHint ?? "Ricordi la storia? Fidati dell'istinto!");

  return (
    <div className="relative flex h-dvh w-full flex-col bg-secondary/10">
      <header className="shrink-0 space-y-3 px-4 pt-[max(2.25rem,env(safe-area-inset-top))] pb-3">
        <GameTopBar
          currentStep={stepIndex + 1}
          totalSteps={totalSteps}
          onClose={() => setShowExitModal(true)}
        />
        <QuizStatusBar secondsLeft={secondsLeft} lives={livesNow} maxLives={3} />
      </header>

      <main className="flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto px-4 pb-3">
        <QuizQuestionCard points={quiz.points} question={quiz.question} />

        {answerStatus === "timeout" && (
          <div
            role="status"
            className="flex items-center justify-center gap-2 rounded-2xl border-2 border-[#e5484d] bg-[#feeceb] px-4 py-2.5 text-sm font-extrabold text-[#c81e1e] shadow-soft"
          >
            <Icon icon="lucide:x" className="h-4 w-4 shrink-0 stroke-[2.6]" />
            <span>Tempo scaduto - Risposta sbagliata (+0 punti)</span>
          </div>
        )}

        <QuizOptionsList
          options={quiz.options}
          selectedId={selectedId}
          status={answerStatus}
          correctId={correctId}
          disabled={isRoundFinished}
          onSelect={(id) => !isRoundFinished && setSelectedId(id)}
        />

        {(answerStatus === "wrong" || answerStatus === "timeout") &&
          quiz.explanation && (
            <section className="rounded-[22px] border-2 border-paper-border bg-paper p-4 text-paper-text shadow-soft">
              <p className="font-title text-lg font-bold">
                {quiz.explanation.title}
              </p>
              <p className="mt-1 text-sm leading-snug">{quiz.explanation.text}</p>
            </section>
          )}
      </main>

      <footer className="relative z-20 shrink-0 px-4 pt-2 pb-6">
        <Mascot
          variant="felice"
          imgClassName="h-16 w-16 object-contain"
          bubbleClassName="text-sm!"
        >
          {mascotMessage}
        </Mascot>

        <Button
          type="button"
          disabled={!isRoundFinished && selectedId === null}
          onClick={() => void handleActionClick()}
        >
          {isRoundFinished ? "Vai avanti" : "Conferma"}
        </Button>
      </footer>

      <GameExitModal
        open={showExitModal}
        onCancel={() => setShowExitModal(false)}
        onConfirm={() => {
          setShowExitModal(false);
          onExit();
        }}
      />
    </div>
  );
}
