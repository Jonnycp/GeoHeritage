import { useEffect, useState } from "react";
import { Icon } from "@iconify/react";
import confetti from "canvas-confetti";
import StageRewardCard from "../ui/StageRewardCard";
import UnlockedBadgeBanner from "../ui/UnlockedBadgeBanner";
import MetricPill from "../ui/MetricPill";
import Button from "../ui/Button";
import Mascot from "../brand/Mascot";
import { calculateStars } from "../../utils/gameUtils";

const CELEBRATION_COLORS = ["#ff8a3d", "#f9c835", "#22b8a5", "#f05d67", "#ffffff"];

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
  bonusPoints: number;
  maxBonusPoints: number;
  bonusLabel?: string;
  unlockedBadge?: {
    title: string;
    subtitle?: string;
  };
  mascotMessage: string;
  ctaLabel?: string;
}

export interface VictoryGameProps {
  data: StageVictoryData;
  stars?: number;
  onNextStage: () => void;
}

export default function VictoryGame({
  data,
  stars,
  onNextStage,
}: VictoryGameProps) {
  const [starsVisible, setStarsVisible] = useState(false);

  const starsEarned =
    stars ?? calculateStars(data.bonusPoints, data.maxBonusPoints);

  useEffect(() => {
    const id = requestAnimationFrame(() => setStarsVisible(true));
    if (starsEarned > 0) {
      confetti({
        particleCount: starsEarned === 3 ? 80 : 45,
        spread: 75,
        origin: { y: 0.25 },
        colors: CELEBRATION_COLORS,
        disableForReducedMotion: true,
      });
    }
    return () => {
      cancelAnimationFrame(id);
      confetti.reset();
    };
  }, [starsEarned]);

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-linear-to-b from-[#fdf6d8] via-[#f5f6e3] to-[#e4f3e7]">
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

      <main className="relative z-10 flex min-h-0 flex-1 flex-col items-center overflow-y-auto px-5 pt-11 pb-3">
        <header className="text-center">
          <h1 className="text-[30px] leading-tight tracking-tight text-text">
            {data.headline ?? "Tappa conquistata!"}
          </h1>
          <p className="mt-1 text-base font-extrabold text-secondary-darker">
            {data.placeName}
          </p>
        </header>

        <div
          aria-label={`${starsEarned} stelle su 3`}
          className="mt-5 flex items-center justify-center gap-3"
        >
          {[0, 1, 2].map((index) => {
            const isEarned = index < starsEarned;
            const isCenter = index === 1;

            return (
              <Icon
                key={index}
                icon="lucide:star"
                style={{ transitionDelay: `${index * 140}ms` }}
                className={`${
                  isCenter ? "h-16 w-16 -translate-y-2" : "h-12 w-12"
                } stroke-white stroke-[1.6] drop-shadow-[0_6px_12px_rgba(15,23,42,0.12)] transition-all duration-500 ease-out ${
                  isEarned
                    ? "text-white [&_path]:fill-[#f9c835]"
                    : "text-white [&_path]:fill-[#d8d5c8]"
                } ${
                  starsVisible
                    ? isEarned
                      ? "scale-100 opacity-100"
                      : "scale-95 opacity-80"
                    : "scale-50 opacity-0"
                }`}
              />
            );
          })}
        </div>

        <div className="mt-5">
          <StageRewardCard
            cardNumber={data.card.number}
            title={data.card.title}
            imageUrl={data.card.imageUrl}
            isNew={data.card.isNew}
          />
        </div>

        <div className="mt-6 flex w-full max-w-[330px] justify-center gap-3.5">
          <MetricPill
            icon={
              <Icon
                icon="lucide:star"
                className="h-6 w-6 stroke-[2.2] text-primary"
              />
            }
            value={`+${data.stagePoints}`}
            label="Punti tappa"
          />

          <MetricPill
            icon={
              <Icon
                icon="lucide:zap"
                className="h-6 w-6 text-secondary [&_path]:fill-current"
              />
            }
            value={`+${data.bonusPoints}`}
            label={data.bonusLabel ?? "Quiz + foto"}
          />
        </div>

        {data.unlockedBadge && (
          <div className="mt-5 w-full">
            <UnlockedBadgeBanner
              subtitle={data.unlockedBadge.subtitle}
              title={data.unlockedBadge.title}
            />
          </div>
        )}
      </main>

      <footer className="relative z-20 shrink-0 px-5 pt-1 pb-6">
        <Mascot
          variant="felice"
          imgClassName="h-18 w-18 object-contain"
          bubbleClassName="text-sm!"
        >
          {data.mascotMessage}
        </Mascot>

        <Button type="button" onClick={onNextStage}>
          {data.ctaLabel ?? "Prossima tappa"}
        </Button>
      </footer>
    </div>
  );
}
