import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import GameTopBar from "../components/ui/GameTopBar";
import QuizStatusBar from "../components/ui/QuizStatusBar";
import QuizQuestionCard from "../components/ui/QuizQuestionCard";
import QuizOptionsList, { type QuizOption } from "../components/ui/QuizOptionList";
import MascotTip from "../components/ui/MascotTip";
import GameActionButton from "../components/ui/GameActionButton";
import ExitConfirmModal from "../components/ui/ExitConfirmModal";

// Metti qui il file esatto del gabbiano (es. quello con gli occhiali da sole se ce l'hai)
import gabbianoMascot from "../../assets/mascot/gabbianoFelice.svg";

export interface QuizQuestionData {
  id: string | number;
  currentStep: number;
  totalSteps: number; // dinamico dal DB: es. 1 storia + 1 o 2 giochi
  points: number;
  timeLimitSeconds: number;
  maxLives: number;
  question: string;
  options: QuizOption[];
  correctOptionId: string;
  mascotHint: string;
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

export default function Quizgame() {
  const navigate = useNavigate();

  const [secondsLeft, setSecondsLeft] = useState(MOCK_QUIZ.timeLimitSeconds);
  const [lives, setLives] = useState(MOCK_QUIZ.maxLives);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [answerStatus, setAnswerStatus] = useState<"idle" | "correct" | "wrong">("idle");
  const [showExitModal, setShowExitModal] = useState(false);

  const isRoundFinished =
    answerStatus === "correct" || secondsLeft === 0 || lives === 0;

  // Countdown del quiz (si mette in pausa se apri l'alert di abbandono o finisce il round)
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
    if (answerStatus === "wrong") {
      setAnswerStatus("idle");
    }
  }

  function handleActionClick() {
    if (isRoundFinished) {
      console.log("Vai alla prossima schermata di gioco!");
      return;
    }

    if (!selectedId) return;

    if (selectedId === MOCK_QUIZ.correctOptionId) {
      setAnswerStatus("correct");
    } else {
      setAnswerStatus("wrong");
      setLives((prev) => Math.max(0, prev - 1));
    }
  }

  const mascotMessage =
    answerStatus === "correct"
      ? `Grande! Hai guadagnato +${MOCK_QUIZ.points} punti!`
      : secondsLeft === 0
        ? "Tempo scaduto! La prossima volta vola più veloce!"
        : lives === 0
          ? "Vite finite! Ma non mollare, passiamo oltre!"
          : answerStatus === "wrong"
            ? "Ops, risposta sbagliata! Riprova finché hai vite!"
            : MOCK_QUIZ.mascotHint;

  const buttonLabel = isRoundFinished ? "Continua" : "Conferma";
  const isButtonUnlocked = isRoundFinished || selectedId !== null;

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-[#d5eff4]">
      {/* 1. TOP BAR + RIGA TEMPO E CUORI */}
      <header className="shrink-0 space-y-3 px-4 pt-9 pb-3">
        <GameTopBar
          currentStep={MOCK_QUIZ.currentStep}
          totalSteps={MOCK_QUIZ.totalSteps}
          onClose={() => setShowExitModal(true)}
        />

        <QuizStatusBar
          secondsLeft={secondsLeft}
          lives={lives}
          maxLives={MOCK_QUIZ.maxLives}
        />
      </header>

      {/* 2. CARD DOMANDA + OPZIONI SCROLLABILI */}
      <main className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pb-3">
        <QuizQuestionCard
          points={MOCK_QUIZ.points}
          question={MOCK_QUIZ.question}
        />

        <QuizOptionsList
          options={MOCK_QUIZ.options}
          selectedId={selectedId}
          status={answerStatus}
          correctId={MOCK_QUIZ.correctOptionId}
          disabled={isRoundFinished}
          onSelect={handleSelectOption}
        />
      </main>

      {/* 3. GABBIANO + PULSANTE CONFERMA */}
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