import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import GameTopBar from "../components/ui/GameTopBar";
import QuizStatusBar from "../components/ui/QuizStatusBar";
import QuizQuestionCard from "../components/ui/QuizQuestionCard";
import QuizOptionsList, {
  type QuizOption,
} from "../components/ui/QuizOptionList";
import MascotTip from "../components/ui/MascotTip";
import GameActionButton from "../components/ui/GameActionButton";
import ExitConfirmModal from "../components/ui/ExitConfirmModal";

// Metti qui il file esatto del tuo gabbiano in frontend/assets/mascot/
import gabbianoMascot from "../../assets/mascot/gabbianoFelice.svg";

export interface QuizQuestionData {
  id: string | number;
  currentStep: number;
  totalSteps: number; // dinamico dal DB: 1 storia + 1 o 2 giochi
  points: number;
  timeLimitSeconds: number;
  maxLives: number;
  question: string;
  options: QuizOption[];
  correctOptionId: string;
  mascotHint: string;
}

export interface QuizgameProps {
  quiz?: QuizQuestionData;
  timeLimitSeconds?: number; // opzionale per sovrascrivere il tempo direttamente via prop
  onNextPoint?: (result: { isCorrect: boolean; earnedPoints: number }) => void;
}

const MOCK_QUIZ: QuizQuestionData = {
  id: 1,
  currentStep: 2,
  totalSteps: 3,
  points: 50,
  timeLimitSeconds: 18,
  maxLives: 3,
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
  const effectiveTimeLimit = timeLimitSeconds ?? quiz.timeLimitSeconds;

  const [secondsLeft, setSecondsLeft] = useState(effectiveTimeLimit);
  const [lives, setLives] = useState(quiz.maxLives);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [answerStatus, setAnswerStatus] = useState<"idle" | "correct" | "wrong">("idle");
  const [showExitModal, setShowExitModal] = useState(false);

  // Appena confermi (giusto o sbagliato) o scade il tempo, il round si chiude e non puoi più cambiare risposta
  const isRoundFinished = answerStatus !== "idle" || secondsLeft === 0;

  // Reset automatico se cambiano le props della domanda o del tempo
  useEffect(() => {
    setSecondsLeft(effectiveTimeLimit);
    setSelectedId(null);
    setAnswerStatus("idle");
  }, [quiz.id, effectiveTimeLimit]);

  // Countdown (in pausa se apri l'alert di abbandono o il round è chiuso)
  useEffect(() => {
    if (showExitModal || isRoundFinished) return;

    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => window.clearInterval(interval);
  }, [showExitModal, isRoundFinished]);

  // Se scade il tempo senza aver confermato, chiude il round, toglie una vita e rivela la risposta corretta
  useEffect(() => {
    if (secondsLeft === 0 && answerStatus === "idle") {
      setSelectedId(null);
      setAnswerStatus("wrong");
      setLives((prev) => Math.max(0, prev - 1));
    }
  }, [secondsLeft, answerStatus]);

  function handleSelectOption(id: string) {
    if (isRoundFinished) return;
    setSelectedId(id);
  }

  function handleActionClick() {
    if (isRoundFinished) {
      const isCorrect = answerStatus === "correct";
      const earnedPoints = isCorrect ? quiz.points : 0;

      if (onNextPoint) {
        onNextPoint({ isCorrect, earnedPoints });
      } else {
        console.log("Vai al prossimo punto!", { isCorrect, earnedPoints });
      }
      return;
    }

    if (!selectedId) return;

    if (selectedId === quiz.correctOptionId) {
      setAnswerStatus("correct");
    } else {
      setAnswerStatus("wrong");
      setLives((prev) => Math.max(0, prev - 1));
    }
  }

  const mascotMessage =
    answerStatus === "correct"
      ? `Grande! Hai guadagnato +${quiz.points} punti!`
      : secondsLeft === 0
        ? "Tempo scaduto! Passiamo al prossimo punto!"
        : answerStatus === "wrong"
          ? "Peccato, risposta sbagliata! Passiamo al prossimo punto!"
          : quiz.mascotHint;

  const buttonLabel = isRoundFinished ? "Vai al prossimo punto" : "Conferma";
  const isButtonUnlocked = isRoundFinished || selectedId !== null;

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-[#d5eff4]">
      {/* 1. TOP BAR + RIGA TEMPO E CUORI */}
      <header className="shrink-0 space-y-3 px-4 pt-9 pb-3">
        <GameTopBar
          currentStep={quiz.currentStep}
          totalSteps={quiz.totalSteps}
          onClose={() => setShowExitModal(true)}
        />

        <QuizStatusBar
          secondsLeft={secondsLeft}
          lives={lives}
          maxLives={quiz.maxLives}
        />
      </header>

      {/* 2. CARD DOMANDA + OPZIONI SCROLLABILI */}
      <main className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pb-3">
        <QuizQuestionCard points={quiz.points} question={quiz.question} />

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