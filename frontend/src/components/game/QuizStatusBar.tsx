import { Icon } from "@iconify/react";

interface QuizStatusBarProps {
  secondsLeft: number;
  lives: number;
  maxLives?: number;
  className?: string;
}

function formatTimer(totalSeconds: number) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export default function QuizStatusBar({
  secondsLeft,
  lives,
  maxLives = 3,
  className = "",
}: QuizStatusBarProps) {
  const isUrgent = secondsLeft > 0 && secondsLeft <= 5;
  const isExpired = secondsLeft === 0;
  const safeLives = Math.max(0, Math.min(maxLives, lives));

  return (
    <div className={`flex w-full items-center justify-between ${className}`}>
      <div
        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-extrabold shadow-soft transition-colors ${
          isExpired || isUrgent
            ? "bg-[#ff6b6b] text-white"
            : "bg-[#f9c835] text-text"
        }`}
      >
        <Icon icon="lucide:clock" className="h-4 w-4 shrink-0 stroke-[2.4]" />
        <span className="tabular-nums">{formatTimer(secondsLeft)}</span>
      </div>

      <div
        role="img"
        aria-label={`${safeLives} vite rimaste su ${maxLives}`}
        className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 shadow-soft"
      >
        {Array.from({ length: maxLives }).map((_, index) => {
          const isFilled = index < safeLives;
          return (
            <Icon
              key={index}
              icon="lucide:heart"
              className={`h-4.5 w-4.5 stroke-[2.2] transition-all duration-200 ${
                isFilled
                  ? "scale-105 text-[#e85d75] [&_path]:fill-current"
                  : "scale-95 text-slate-300"
              }`}
            />
          );
        })}
      </div>
    </div>
  );
}
