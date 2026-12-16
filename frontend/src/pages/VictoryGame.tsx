import { useLocation, useNavigate } from "react-router";
import StageRewardCard from "../components/ui/StageRewardCard";
import UnlockedBadgeBanner from "../components/ui/UnlockedBadgeBanner";
import MascotTip from "../components/ui/MascotTip";
import GameActionButton from "../components/ui/GameActionButton";

import gabbianoFelice from "../../assets/mascot/gabbianoFelice.svg";
import mockCardImg from "../../assets/Dani.jpg";

export interface StageVictoryData {
  headline?: string;
  placeName: string;
  starsEarned: number; // da 0 a 3
  maxStars?: number;
  card: {
    number: number;
    title: string;
    imageUrl: string;
    isNew?: boolean;
  };
  stagePoints: number;
  bonusPoints: number;
  bonusLabel?: string; // es. "Quiz + foto", oppure solo "Quiz" / "Foto" se la tappa ha 1 gioco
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
}

const MOCK_VICTORY: StageVictoryData = {
  headline: "Tappa conquistata!",
  placeName: "Basilica di San Nicola",
  starsEarned: 2,
  maxStars: 3,
  card: {
    number: 3,
    title: "Basilica",
    imageUrl: mockCardImg,
    isNew: true,
  },
  stagePoints: 80,
  bonusPoints: 50,
  bonusLabel: "Quiz + foto",
  unlockedBadge: {
    subtitle: "Nuovo badge sbloccato",
    title: "Occhio da falco",
  },
  mascotMessage: "Bravissimo! Ancora due tappe e il tesoro è tuo!",
  ctaLabel: "Prossima tappa",
};

const CONFETTI_PIECES = [
  { top: "7%", left: "3%", w: "w-2", h: "h-4", color: "bg-[#ff8a3d]", rot: "rotate-6" },
  { top: "9%", left: "42%", w: "w-2.5", h: "h-4", color: "bg-white", rot: "rotate-12" },
  { top: "9%", left: "53%", w: "w-4", h: "h-2.5", color: "bg-[#f05d67]", rot: "-rotate-6" },
  { top: "13%", left: "86%", w: "w-4", h: "h-2", color: "bg-[#26b59f]", rot: "-rotate-35" },
  { top: "17%", left: "17%", w: "w-3", h: "h-4", color: "bg-[#f9c835]", rot: "-rotate-30" },
  { top: "16%", left: "24%", w: "w-3", h: "h-4", color: "bg-white", rot: "rotate-20" },
  { top: "18%", left: "65%", w: "w-4", h: "h-4", color: "bg-[#26b59f]", rot: "rotate-40" },
  { top: "22%", left: "4%", w: "w-2.5", h: "h-4.5", color: "bg-white", rot: "rotate-15" },
  { top: "24%", left: "93%", w: "w-2", h: "h-4", color: "bg-[#f9c835]", rot: "-rotate-35" },
  { top: "30%", left: "75%", w: "w-3.5", h: "h-4", color: "bg-[#f9c835]", rot: "-rotate-40" },
  { top: "33%", left: "14%", w: "w-4.5", h: "h-2.5", color: "bg-[#f05d67]", rot: "rotate-12" },
  { top: "40%", left: "4%", w: "w-3", h: "h-4", color: "bg-[#ff8a3d]", rot: "-rotate-20" },
  { top: "40%", left: "89%", w: "w-3.5", h: "h-2", color: "bg-[#f05d67]", rot: "rotate-6" },
  { top: "46%", left: "71%", w: "w-3.5", h: "h-3.5", color: "bg-[#f05d67]", rot: "rotate-6" },
  { top: "49%", left: "9%", w: "w-4", h: "h-2.5", color: "bg-[#26b59f]", rot: "-rotate-30" },
];

export default function Victorygame({
  data = MOCK_VICTORY,
  onNextStage,
}: VictorygameProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const routeState = location.state as VictoryRouteState | null;

  const maxStars = data.maxStars ?? 3;
  const clampedStars = Math.max(0, Math.min(maxStars, data.starsEarned));
  const effectiveBonusPoints = routeState?.bonusPoints ?? data.bonusPoints;

  function handleNextStage() {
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

      {/* Coriandoli decorativi */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {CONFETTI_PIECES.map((piece, idx) => (
          <span
            key={idx}
            style={{ top: piece.top, left: piece.left }}
            className={`absolute rounded-sm ${piece.w} ${piece.h} ${piece.color} ${piece.rot} opacity-90`}
          />
        ))}
      </div>

      {/* Contenuto centrale scrollabile su schermi piccoli */}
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

        {/* Stelle conquistate (stella centrale più grande e rialzata) */}
        <div
          aria-label={`${clampedStars} stelle su ${maxStars}`}
          className="mt-5 flex items-center justify-center gap-3"
        >
          {Array.from({ length: maxStars }).map((_, index) => {
            const isEarned = index < clampedStars;
            const isCenter = maxStars === 3 && index === 1;

            return (
              <svg
                key={index}
                viewBox="0 0 24 24"
                className={`${
                  isCenter ? "h-16 w-16 -translate-y-2" : "h-12 w-12"
                } drop-shadow-[0_6px_12px_rgba(15,23,42,0.12)] transition-transform`}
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

        {/* Due pillole punti: Punti tappa + Bonus giochi */}
        <div className="mt-6 flex w-full max-w-[330px] justify-center gap-3.5">
          {/* Punti tappa */}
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

          {/* Punti bonus quiz + foto */}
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