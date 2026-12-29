import { useState } from "react";
import GameTopBar from "./GameTopBar";
import GameExitModal from "./GameExitModal";
import StoryCard from "../ui/StoryCard";
import Button from "../ui/Button";
import Mascot from "../brand/Mascot";

export interface IntroGameStop {
  order: number;
  title: string;
  imageUrl: string;
  text: string;
  funFact?: string;
  audioUrl?: string;
  audioDurationSeconds?: number;
  mascotMessage?: string;
}

interface IntroGameProps {
  stop: IntroGameStop;
  totalSteps: number;
  onContinue: () => void;
  onExit: () => void;
}

export default function IntroGame({
  stop,
  totalSteps,
  onContinue,
  onExit,
}: IntroGameProps) {
  const [hasReadStory, setHasReadStory] = useState(false);
  const [showExitModal, setShowExitModal] = useState(false);

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-[#d5eff4]">
      <div className="relative h-[45dvh] min-h-65 w-full shrink-0 overflow-hidden bg-[#bfe3ee]">
        <img
          src={stop.imageUrl}
          alt={stop.title}
          className="h-full w-full object-cover object-center"
        />

        <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-linear-to-b from-black/25 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-linear-to-t from-[#d5eff4] to-transparent" />

        <header className="absolute inset-x-0 top-0 z-20 px-4 pt-9">
          <GameTopBar
            currentStep={1}
            totalSteps={totalSteps}
            onClose={() => setShowExitModal(true)}
          />
        </header>
      </div>

      <main className="relative z-10 -mt-11 flex min-h-0 flex-1 flex-col px-4">
        <StoryCard
          stepNumber={stop.order}
          title={stop.title}
          description={stop.text}
          funFact={stop.funFact}
          audioUrl={stop.audioUrl}
          audioDurationSeconds={stop.audioDurationSeconds}
          onReachEnd={() => setHasReadStory(true)}
        />
      </main>

      <footer className="relative z-20 shrink-0 px-4 pt-3 pb-6">
        {hasReadStory && (
          <Mascot
            variant="occhiali"
            imgClassName="h-20 w-20 object-contain"
            bubbleClassName="text-sm!"
          >
            {stop.mascotMessage ?? "Tienilo a mente: tra poco ti faccio una domanda!"}
          </Mascot>
        )}

        <Button type="button" disabled={!hasReadStory} onClick={onContinue}>
          Ho capito, alla sfida!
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
