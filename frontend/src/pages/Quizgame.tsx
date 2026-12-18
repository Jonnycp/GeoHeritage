import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import GameTopBar from "../components/ui/GameTopBar";
import QuizStatusBar from "../components/ui/QuizStatusBar";
import QuizQuestionCard from "../components/ui/QuizQuestionCard";
import QuizOptionsList, {
  type QuizAnswerStatus,
  type QuizOption,
} from "../components/ui/QuizOptionList";
import MascotTip from "../components/ui/MascotTip";
import GameActionButton from "../components/ui/GameActionButton";
import ExitConfirmModal from "../components/ui/ExitConfirmModal";

import gabbianoMascot from "../../assets/mascot/gabbianoFelice.svg";

export interface QuizQuestionData {
  id: string | number;
  currentStep: number;
  totalSteps: number; // dinamico dal DB: 1 storia + 1 o 2 giochi
  points: number;
  timeLimitSeconds: number;
  initialRating?: number;
  maxRating?: number;
  question: string;
  options: QuizOption[];
  correctOptionId: string;
  mascotHint: string;
}

export interface QuizgameProps {
  quiz?: QuizQuestionData;
  timeLimitSeconds?: number;
  onNextPoint?: (result: {
    isCorrect: boolean;
    timedOut: boolean;
    earnedPoints: number;
    rating: number;
  }) => void;
}

const MOCK_QUIZ: QuizQuestionData = {
  id: 1,
  currentStep: 2,
  totalSteps: 3,
  points: 50,
  timeLimitSeconds: 18,
  initialRating: 0,
  maxRating: 3,
  question: "Daniele Petti, l'illustre, come viene ben definito?",
  options: [
    { id: "opt-1", label: "Antennista col trasportino" },
    { id: "opt-2", label: "Matteo è Bono" },
    { id: "opt-3", label: "Federica perde a Mario Kart" },
    { id: "opt-4", label: "Detective Piro" },
  ],
  correctOptionId: "opt-1",
  mascotHint: "Ricordi la storia? Fidati dell'istinto!",
};

export default function Quizgame({
  quiz = MOCK_QUIZ,
  timeLimitSeconds,
  onNextPoint,
}: QuizgameProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const isFinalStage = (
    location.state as { isFinalStage?: boolean } | null
  )?.isFinalStage;
  const effectiveTimeLimit = timeLimitSeconds ?? quiz.timeLimitSeconds;

  const [secondsLeft, setSecondsLeft] = useState(effectiveTimeLimit);
  const [rating, setRating] = useState(quiz.initialRating ?? 0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [answerStatus, setAnswerStatus] = useState<QuizAnswerStatus>("idle");
  const [showExitModal, setShowExitModal] = useState(false);

  const isRoundFinished = answerStatus !== "idle";

  // Reset automatico se cambiano le props della domanda o del tempo
  useEffect(() => {
    setSecondsLeft(effectiveTimeLimit);
    setRating(quiz.initialRating ?? 0);
    setSelectedId(null);
    setAnswerStatus("idle");
  }, [quiz.id, quiz.initialRating, effectiveTimeLimit]);

  // Countdown (in pausa se apri l'alert di abbandono o il round è chiuso)
  useEffect(() => {
    if (showExitModal || isRoundFinished) return;

    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => window.clearInterval(interval);
  }, [showExitModal, isRoundFinished]);

  // Se scade il tempo senza confermare: conta come risposta sbagliata
  useEffect(() => {
    if (secondsLeft === 0 && answerStatus === "idle") {
      setAnswerStatus("timeout");
    }
  }, [secondsLeft, answerStatus]);

  function handleSelectOption(id: string) {
    if (isRoundFinished) return;
    setSelectedId(id);
  }

  function handleActionClick() {
  if (isRoundFinished) {
    const result = {
      isCorrect: answerStatus === "correct",
      timedOut: answerStatus === "timeout",
      earnedPoints: answerStatus === "correct" ? quiz.points : 0,
      rating,
    };

    if (onNextPoint) {
      onNextPoint(result);
    } else {
      navigate("/detail", { state: { quizResult: result, isFinalStage } });
    }
    return;
  }

  if (!selectedId) return;

  if (selectedId === quiz.correctOptionId) {
    setAnswerStatus("correct");
  } else {
    setAnswerStatus("wrong");
  }
}

  const mascotMessage =
    answerStatus === "correct"
      ? `Grande! Hai guadagnato +${quiz.points} punti!`
      : answerStatus === "timeout"
        ? "Tempo scaduto! Risposta sbagliata, passiamo al prossimo punto!"
        : answerStatus === "wrong"
          ? "Peccato, risposta sbagliata! Passiamo al prossimo punto!"
          : quiz.mascotHint;

  const buttonLabel = isRoundFinished ? "Vai al prossimo punto" : "Conferma";
  const isButtonUnlocked = isRoundFinished || selectedId !== null;

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-[#d5eff4]">
      {/* 1. TOP BAR + RIGA TEMPO E CUORICINI SELEZIONABILI */}
      <header className="shrink-0 space-y-3 px-4 pt-9 pb-3">
        <GameTopBar
          currentStep={quiz.currentStep}
          totalSteps={quiz.totalSteps}
          onClose={() => setShowExitModal(true)}
        />

        <QuizStatusBar
          secondsLeft={secondsLeft}
          rating={rating}
          maxHearts={quiz.maxRating ?? 3}
          onChangeRating={setRating}
        />
      </header>

      {/* 2. CARD DOMANDA + BANNER TEMPO SCADUTO + OPZIONI */}
      <main className="flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto px-4 pb-3">
        <QuizQuestionCard points={quiz.points} question={quiz.question} />

        {answerStatus === "timeout" && (
          <div
            role="status"
            className="flex items-center justify-center gap-2 rounded-2xl border-2 border-[#e5484d] bg-[#feeceb] px-4 py-2.5 text-sm font-extrabold text-[#c81e1e] shadow-soft"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.6}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4 shrink-0"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
            <span>Tempo scaduto · Risposta sbagliata (+0 punti)</span>
          </div>
        )}

        <QuizOptionsList
          options={quiz.options}
          selectedId={selectedId}
          status={answerStatus}
          correctId={quiz.correctOptionId}
          disabled={isRoundFinished}
          onSelect={handleSelectOption}
        />
      </main>

      {/* 3. GABBIANO + PULSANTE */}
      <footer className="relative z-20 shrink-0 px-4 pt-2 pb-6">
        <MascotTip
          visible={true}
          message={mascotMessage}
          mascot={
            <img
              src={gabbianoMascot}
              alt="Mascotte gabbiano"
              className="h-16 w-16 object-contain"
            />
          }
        />

        <GameActionButton
          label={buttonLabel}
          unlocked={isButtonUnlocked}
          onClick={handleActionClick}
        />
      </footer>

      {/* 4. ALERT CONFERMA ABBANDONO */}
      <ExitConfirmModal
        open={showExitModal}
        onCancel={() => setShowExitModal(false)}
        onConfirm={() => {
          setShowExitModal(false);
          navigate("/");
        }}
      />
    </div>
  );
}