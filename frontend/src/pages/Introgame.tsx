import { useEffect, useRef, useState } from "react";
import GameTopBar from "../components/ui/GameTopBar";
import MascotTip from "../components/ui/MascotTip";
import GameActionButton from "../components/ui/GameActionButton";
// import Mascot from "../components/ui/Mascot"; // collega il tuo componente Mascot

export default function Introgame() {
  const [hasReadStory, setHasReadStory] = useState(false);
  const endOfTextRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sentinel = endOfTextRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHasReadStory(true);
          observer.disconnect(); // una volta letto, resta sbloccato anche se risali
        }
      },
      { threshold: 1.0 }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="relative flex h-dvh w-full flex-col bg-[#d5eff4]">
      <header className="px-4 pt-9 pb-3">
        <GameTopBar
          currentStep={1}
          totalSteps={2} // poi sarà dinamico: 1 + games.length dal DB
          onClose={() => console.log("Esci dal gioco")}
        />
      </header>

      {/* Area testo scrollabile di prova (poi ci mettiamo la card vera della storia) */}
      <div className="flex-1 overflow-y-auto px-4">
        <div className="rounded-3xl bg-white p-5 shadow-soft">
          <p className="min-h-[600px] text-text/80">
            Testo lungo di prova... scorri fino in fondo per far comparire il gabbiano e accendere il bottone!
          </p>

          {/* Sentinella invisibile alla fine del testo */}
          <div ref={endOfTextRef} className="h-1 w-full" />
        </div>
      </div>

      {/* Gabbiano nascosto + Pulsante CTA in basso */}
      <footer className="space-y-3 px-4 pt-3 pb-6">
        <MascotTip
          visible={hasReadStory}
          message="Tienilo a mente: tra poco ti faccio una domanda!"
          // mascot={<Mascot className="h-16 w-16" />}
        />

        <GameActionButton
          label="Ho capito, alla sfida!"
          lockedLabel="Scorri tutta la storia per continuare"
          unlocked={hasReadStory}
          onClick={() => console.log("Vai alla sfida!")}
        />
      </footer>
    </div>
  );
}