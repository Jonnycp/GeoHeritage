import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import StageRewardCard from "../components/ui/StageRewardCard";
import UnlockedBadgeBanner from "../components/ui/UnlockedBadgeBanner";
import MascotTip from "../components/ui/MascotTip";
import GameActionButton from "../components/ui/GameActionButton";
import FireworksCanvas from "../components/ui/FireworksCanvas";

import gabbianoFelice from "../../assets/mascot/gabbianoFelice.svg";
import mockCardImg from "../../assets/Dani.jpg";

export interface StageVictoryData {
  headline?: string;
  placeName: string;
  card: {
    number: number;
    title: string;
    imageUrl: string;
    isNew?: boolean;
  };
  stagePoints: number;
  bonusPoints: number; // punti fatti sommando tutti i quiz/giochi della tappa
  maxBonusPoints: number; // punteggio massimo ottenibile dai quiz/giochi della tappa
  bonusLabel?: string; // es. "Quiz + foto", "Quiz", "3 Quiz + foto"
  unlockedBadge?: {
    title: string;
    subtitle?: string;
  };
  mascotMessage: string;
  ctaLabel?: string;
}

export interface VictorygameProps {
  data?: StageVictoryData;
  onNextStage?: () => void;
}

interface VictoryRouteState {
  bonusPoints?: number;
  maxBonusPoints?: number;
  isFinalStage?: boolean;
}

/**
 * Calcola le stelle (0..3) in proporzione al punteggio ottenuto sul massimo possibile:
 * - 100% (punteggio massimo) -> 3 stelle
 * - >= 50%                   -> 2 stelle
 * - > 0%                     -> 1 stella
 * - 0%                       -> 0 stelle
 */
export function calculateStars(earnedPoints: number, maxPoints: number): number {
  if (maxPoints <= 0) return 3;
  const ratio = Math.max(0, Math.min(1, earnedPoints / maxPoints));

  if (ratio >= 1) return 3;
  if (ratio >= 0.5) return 2;
  if (ratio > 0) return 1;
  return 0;
}

const MOCK_VICTORY: StageVictoryData = {
  headline: "Tappa conquistata!",
  placeName: "Basilica di San Nicola",
  card: {
    number: 3,
    title: "Basilica",
    imageUrl: mockCardImg,
    isNew: true,
  },
  stagePoints: 80,
  bonusPoints: 100, // prova a cambiare questo (es. 100 -> 3 stelle, 50 -> 2 stelle, 25 -> 1 stella)
  maxBonusPoints: 100,
  bonusLabel: "Quiz + foto",
  unlockedBadge: {
    subtitle: "Nuovo badge sbloccato",
    title: "Occhio da falco",
  },
  mascotMessage: "Bravissimo! Ancora due tappe e il tesoro è tuo!",
  ctaLabel: "Prossima tappa",
};

export default function Victorygame({
  data = MOCK_VICTORY,
  onNextStage,
}: VictorygameProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const routeState = location.state as VictoryRouteState | null;

  const [starsVisible, setStarsVisible] = useState(false);

  const effectiveBonusPoints = routeState?.bonusPoints ?? data.bonusPoints;
  const effectiveMaxBonusPoints =
    routeState?.maxBonusPoints ?? data.maxBonusPoints;

  const starsEarned = calculateStars(
    effectiveBonusPoints,
    effectiveMaxBonusPoints
  );

  // Trigger per l'animazione di comparsa delle stelle
  useEffect(() => {
    const id = requestAnimationFrame(() => setStarsVisible(true));
    return () => cancelAnimationFrame(id);
  }, []);

  function handleNextStage() {
    if (routeState?.isFinalStage) {
      navigate("/finale");
      return;
    }

    if (onNextStage) {
      onNextStage();
    } else {
      navigate("/");
    }
  }

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-gradient-to-b from-[#fdf6d8] via-[#f5f6e3] to-[#e4f3e7]">
      {/* Raggi radiali morbidi dietro stelle e carta */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-75"
        style={{
          background:
            "repeating-conic-gradient(from -8deg at 50% 34%, rgba(255,255,255,0.48) 0deg 14deg, transparent 14deg 28deg)",
          maskImage:
            "radial-gradient(circle at 50% 34%, black 0%, rgba(0,0,0,0.45) 48%, transparent 78%)",
          WebkitMaskImage:
            "radial-gradient(circle at 50% 34%, black 0%, rgba(0,0,0,0.45) 48%, transparent 78%)",
        }}
      />

      {/* Animazione fuochi d'artificio 100% offline */}
      <FireworksCanvas
        active={starsEarned > 0}
        intensity={starsEarned === 3 ? "high" : "normal"}
        className="z-[5]"
      />

      {/* Contenuto centrale */}
      <main className="relative z-10 flex min-h-0 flex-1 flex-col items-center overflow-y-auto px-5 pt-11 pb-3">
        {/* Titolo + Sottotitolo tappa */}
        <header className="text-center">
          <h1 className="text-[30px] font-extrabold leading-tight tracking-tight text-text">
            {data.headline ?? "Tappa conquistata!"}
          </h1>
          <p className="mt-1 text-base font-extrabold text-secondary-darker">
            {data.placeName}
          </p>
        </header>

        {/* Stelle dinamiche con entrata a cascata */}
        <div
          aria-label={`${starsEarned} stelle su 3`}
          className="mt-5 flex items-center justify-center gap-3"
        >
          {[0, 1, 2].map((index) => {
            const isEarned = index < starsEarned;
            const isCenter = index === 1;

            return (
              <svg
                key={index}
                viewBox="0 0 24 24"
                style={{ transitionDelay: `${index * 140}ms` }}
                className={`${
                  isCenter ? "h-16 w-16 -translate-y-2" : "h-12 w-12"
                } drop-shadow-[0_6px_12px_rgba(15,23,42,0.12)] transition-all duration-500 ease-out ${
                  starsVisible
                    ? isEarned
                      ? "scale-100 opacity-100"
                      : "scale-95 opacity-80"
                    : "scale-50 opacity-0"
                }`}
              >
                <path
                  d="M12 2.4 14.95 8.38 21.55 9.34 16.78 13.99 17.9 20.56 12 17.46 6.1 20.56 7.22 13.99 2.45 9.34 9.05 8.38 12 2.4Z"
                  fill={isEarned ? "#f9c835" : "#d8d5c8"}
                  stroke="#ffffff"
                  strokeWidth={2.2}
                  strokeLinejoin="round"
                  style={{ paintOrder: "stroke" }}
                />
              </svg>
            );
          })}
        </div>

        {/* Carta collezionabile inclinata */}
        <div className="mt-5">
          <StageRewardCard
            cardNumber={data.card.number}
            title={data.card.title}
            imageUrl={data.card.imageUrl}
            isNew={data.card.isNew}
          />
        </div>

        {/* Due pillole punti */}
        <div className="mt-6 flex w-full max-w-[330px] justify-center gap-3.5">
          <div className="flex flex-1 items-center justify-center gap-2.5 rounded-[22px] bg-white px-4 py-3 shadow-soft">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-6 w-6 shrink-0 text-primary"
            >
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
            <div className="text-left leading-tight">
              <p className="text-lg font-extrabold text-text">
                +{data.stagePoints}
              </p>
              <p className="text-[11px] font-bold text-text/55">Punti tappa</p>
            </div>
          </div>

          <div className="flex flex-1 items-center justify-center gap-2.5 rounded-[22px] bg-white px-4 py-3 shadow-soft">
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              className="h-6 w-6 shrink-0 text-[#26b59f]"
            >
              <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z" />
            </svg>
            <div className="text-left leading-tight">
              <p className="text-lg font-extrabold text-text">
                +{effectiveBonusPoints}
              </p>
              <p className="text-[11px] font-bold text-text/55">
                {data.bonusLabel ?? "Quiz + foto"}
              </p>
            </div>
          </div>
        </div>

        {/* Badge sbloccato (opzionale dal DB) */}
        {data.unlockedBadge && (
          <div className="mt-5 w-full">
            <UnlockedBadgeBanner
              subtitle={data.unlockedBadge.subtitle}
              title={data.unlockedBadge.title}
            />
          </div>
        )}
      </main>

      {/* Gabbiano + Pulsante "Prossima tappa" */}
      <footer className="relative z-20 shrink-0 px-5 pt-1 pb-6">
        <MascotTip
          visible={true}
          message={data.mascotMessage}
          mascot={
            <img
              src={gabbianoFelice}
              alt="Mascotte gabbiano"
              className="h-18 w-18 object-contain"
            />
          }
        />

        <GameActionButton
          label={data.ctaLabel ?? "Prossima tappa"}
          unlocked={true}
          onClick={handleNextStage}
        />
      </footer>
    </div>
  );
}