import { useEffect, useRef, useState } from "react";
import { Icon } from "@iconify/react";
import GameTopBar from "./GameTopBar";
import GameExitModal from "./GameExitModal";
import QuizStatusBar from "./QuizStatusBar";
import QuizQuestionCard from "./QuizQuestionCard";
import QuizOptionsList, {
  type QuizAnswerStatus,
  type QuizOption,
} from "./QuizOptionList";
import Mascot from "../brand/Mascot";
import Button from "../ui/Button";
import type { GameChallengeResult } from "../../utils/gameUtils";

export interface QuizQuestionData {
  id: string;
  points: number;
  timeLimitSeconds: number;
  question: string;
  options: QuizOption[];
  correctOptionId: string; // TODO: sostituire con validazione via answerHash
  mascotHint: string;
}

export interface QuizGameProps {
  quiz: QuizQuestionData;
  stepIndex: number;
  totalSteps: number;
  lives: number;
  onComplete: (result: GameChallengeResult) => void;
  onExit: () => void;
}

export default function QuizGame({
  quiz,
  stepIndex,
  totalSteps,
  lives,
  onComplete,
  onExit,
}: QuizGameProps) {
  const startedAtRef = useRef(0);

  const [secondsLeft, setSecondsLeft] = useState(quiz.timeLimitSeconds);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [answerStatus, setAnswerStatus] = useState<QuizAnswerStatus>("idle");
  const [showExitModal, setShowExitModal] = useState(false);

  const effectiveStatus: QuizAnswerStatus =
    answerStatus === "idle" && secondsLeft === 0 ? "timeout" : answerStatus;
  const isRoundFinished = effectiveStatus !== "idle";

  useEffect(() => {
    startedAtRef.current = Date.now();
  }, []);

  useEffect(() => {
    if (showExitModal || isRoundFinished) return;

    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => window.clearInterval(interval);
  }, [showExitModal, isRoundFinished]);

  function handleSelectOption(id: string) {
    if (isRoundFinished) return;
    setSelectedId(id);
  }

  function handleActionClick() {
    if (isRoundFinished) {
      const isCorrect = effectiveStatus === "correct";
      const timedOut = effectiveStatus === "timeout";
      onComplete({
        success: isCorrect,
        points: isCorrect ? quiz.points : 0,
        elapsedMs: startedAtRef.current ? Date.now() - startedAtRef.current : 0,
        answer: {
          type: "quiz",
          optionId: selectedId,
          timedOut,
        },
      });
      return;
    }

    if (!selectedId) return;
    setAnswerStatus(selectedId === quiz.correctOptionId ? "correct" : "wrong");
  }

  const mascotMessage =
    effectiveStatus === "correct"
      ? `Grande! Hai guadagnato +${quiz.points} punti!`
      : effectiveStatus === "timeout"
        ? "Tempo scaduto! Risposta sbagliata, passiamo alla prossima sfida!"
        : effectiveStatus === "wrong"
          ? "Peccato, risposta sbagliata! Passiamo alla prossima sfida!"
          : quiz.mascotHint;

  const buttonLabel = isRoundFinished ? "Continua" : "Conferma";
  const isButtonUnlocked = isRoundFinished || selectedId !== null;

  return (
    <div className="relative flex h-dvh w-full flex-col bg-secondary/10">
      <header className="shrink-0 space-y-3 px-4 pt-9 pb-3">
        <GameTopBar
          currentStep={stepIndex}
          totalSteps={totalSteps}
          onClose={() => setShowExitModal(true)}
        />

        <QuizStatusBar secondsLeft={secondsLeft} lives={lives} maxLives={3} />
      </header>

      <main className="flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto px-4 pb-3">
        <QuizQuestionCard points={quiz.points} question={quiz.question} />

        {effectiveStatus === "timeout" && (
          <div
            role="status"
            className="flex items-center justify-center gap-2 rounded-2xl border-2 border-[#e5484d] bg-[#feeceb] px-4 py-2.5 text-sm font-extrabold text-[#c81e1e] shadow-soft"
          >
            <Icon icon="lucide:x" className="h-4 w-4 shrink-0 stroke-[2.6]" />
            <span>Tempo scaduto · Risposta sbagliata (+0 punti)</span>
          </div>
        )}

        <QuizOptionsList
          options={quiz.options}
          selectedId={selectedId}
          status={effectiveStatus}
          correctId={quiz.correctOptionId}
          disabled={isRoundFinished}
          onSelect={handleSelectOption}
        />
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
          disabled={!isButtonUnlocked}
          onClick={handleActionClick}
        >
          {buttonLabel}
        </Button>
      </footer>

      <GameExitModal
        open={showExitModal}
        onCancel={() => setShowExitModal(false)}
        onConfirm={onExit}
      />
    </div>
  );
}
