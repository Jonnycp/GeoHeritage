import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import GameTopBar from "../components/ui/GameTopBar";
import StoryCard from "../components/ui/StoryCard";
import MascotTip from "../components/ui/MascotTip";
import GameActionButton from "../components/ui/GameActionButton";
import ExitConfirmModal from "../components/ui/ExitConfirmModal";

import heroImg from "../../assets/Dani.jpg";
// Tieni qui il percorso esatto del tuo gabbiano felice se ha un nome file diverso
import gabbianoFelice from "../../assets/mascot/gabbianoOcchiali.svg";

const MOCK_STOP_STORY = {
  stepNumber: 3,
  totalSteps: 3,
  imageUrl: heroImg,
  title: "Il marinaio che arrivò dal mare",
  description:
    "Nel 1087 sessanta marinai baresi portarono a Bari le ossa di San Nicola, prese a Myra. Per custodirle fu costruita questa basilica: la prima grande chiesa normanna del Sud Italia.\n\nAggiungi pure testo lungo qui per testare lo scroll: finché non arrivi in fondo alla card, il gabbiano resta nascosto e il pulsante rimane grigio e non cliccabile.\n\nAppena scorri fino alla fine del box e vedi curiosità e pulsante audio, spunta il gabbiano e il bottone si accende in arancione!",
  funFact:
    "Lo sapevi? Ogni anno a maggio la statua viene portata in processione sul mare.",
  audioDurationSeconds: 45,
  mascotMessage: "Tienilo a mente: tra poco ti faccio una domanda!",
};

export default function Introgame() {
  const navigate = useNavigate();
  const location = useLocation();
  const isFinalStage = (
    location.state as { isFinalStage?: boolean } | null
  )?.isFinalStage;
  const [hasReadStory, setHasReadStory] = useState(false);
  const [showExitModal, setShowExitModal] = useState(false);

  useEffect(() => {
    setHasReadStory(false);
  }, [MOCK_STOP_STORY.description]);

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-[#d5eff4]">
      {/* 1. FOTO HERO QUASI METÀ SCHERMO + TOP BAR SOPRA */}
      <div className="relative h-[45dvh] min-h-[260px] w-full shrink-0 overflow-hidden bg-[#bfe3ee]">
        <img
          src={MOCK_STOP_STORY.imageUrl}
          alt={MOCK_STOP_STORY.title}
          className="h-full w-full object-cover object-center"
        />

        <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/25 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#d5eff4] to-transparent" />

        <header className="absolute inset-x-0 top-0 z-20 px-4 pt-9">
          <GameTopBar
            currentStep={1}
            totalSteps={MOCK_STOP_STORY.totalSteps}
            onClose={() => setShowExitModal(true)}
          />
        </header>
      </div>

      {/* 2. BADGE + CARD STORIA */}
      <main className="relative z-10 -mt-11 flex min-h-0 flex-1 flex-col px-4">
        <StoryCard
          stepNumber={MOCK_STOP_STORY.stepNumber}
          title={MOCK_STOP_STORY.title}
          description={MOCK_STOP_STORY.description}
          funFact={MOCK_STOP_STORY.funFact}
          audioDurationSeconds={MOCK_STOP_STORY.audioDurationSeconds}
          onReachEnd={() => setHasReadStory(true)}
        />
      </main>

      {/* 3. GABBIANO (esce solo a fine testo) + PULSANTE */}
      <footer className="relative z-20 shrink-0 px-4 pt-3 pb-6">
        <MascotTip
          visible={hasReadStory}
          message={MOCK_STOP_STORY.mascotMessage}
          mascot={
            <img
              src={gabbianoFelice}
              alt="Mascotte gabbiano"
              className="h-20 w-20 object-contain"
            />
          }
        />

        <GameActionButton
          label="Ho capito, alla sfida!"
          unlocked={hasReadStory}
          onClick={() => navigate("/quiz", { state: { isFinalStage } })}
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