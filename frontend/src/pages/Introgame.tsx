import { useState } from "react";
import GameTopBar from "../components/ui/GameTopBar";
import StoryCard from "../components/ui/StoryCard";
import MascotTip from "../components/ui/MascotTip";
import GameActionButton from "../components/ui/GameActionButton";

// Controlla nome file ed estensione esatti dentro frontend/assets/
import heroImg from "../../assets/Dani.jpg";
import gabbianoFelice from "../../assets/mascot/gabbianoFelice.svg";

// Mock con la stessa forma dei dati che arriveranno dal DB (o cache offline)
const MOCK_STOP_STORY = {
  stepNumber: 3,
  totalSteps: 2, // 1 storia + 1 o 2 giochi dal DB
  imageUrl: heroImg,
  title: "Il marinaio che arrivò dal mare",
  description:
    "Nel 1087 sessanta marinai baresi portarono a Bari le ossa di San Nicola, prese a Myra. Per custodirle fu costruita questa basilica: la prima grande chiesa normanna del Sud Italia.",
  funFact:
    "Lo sapevi? Ogni anno a maggio la statua viene portata in processione sul mare.",
  audioDurationSeconds: 45,
  mascotMessage: "Tienilo a mente: tra poco ti faccio una domanda!",
};

export default function Introgame() {
  const [hasReadStory, setHasReadStory] = useState(false);

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-[#d5eff4]">
      {/* 1. FOTO HERO IN ALTO + TOP BAR SOPRA */}
      <div className="relative h-[34vh] min-h-[220px] max-h-[300px] w-full shrink-0 overflow-hidden bg-[#bfe3ee]">
        <img
          src={MOCK_STOP_STORY.imageUrl}
          alt={MOCK_STOP_STORY.title}
          className="h-full w-full object-cover"
        />

        {/* Sfumatura leggera in alto per far risaltare X e barra su qualsiasi foto */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/25 to-transparent" />

        <header className="absolute inset-x-0 top-0 z-20 px-4 pt-9">
          <GameTopBar
            currentStep={1}
            totalSteps={MOCK_STOP_STORY.totalSteps}
            onClose={() => console.log("Esci dal gioco")}
          />
        </header>
      </div>

      {/* 2. BADGE + CARD STORIA (sale leggermente sopra il bordo della foto) */}
      <main className="relative z-10 -mt-10 flex min-h-0 flex-1 flex-col px-4">
        <StoryCard
            stepNumber={MOCK_STOP_STORY.stepNumber}
            title={MOCK_STOP_STORY.title}
            description={MOCK_STOP_STORY.description}
            funFact={MOCK_STOP_STORY.funFact}
            audioDurationSeconds={MOCK_STOP_STORY.audioDurationSeconds}
            onReachEnd={() => setHasReadStory(true)}
        />
      </main>

      {/* 3. GABBIANO + PULSANTE IN BASSO */}
      <footer className="relative z-20 shrink-0 space-y-3 px-4 pt-3 pb-6">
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
          onClick={() => console.log("Vai alla sfida!")}
        />
      </footer>
    </div>
  );
}