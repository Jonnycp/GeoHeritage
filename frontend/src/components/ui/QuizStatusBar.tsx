interface QuizStatusBarProps {
  secondsLeft: number;
  rating: number;
  maxHearts?: number;
  onChangeRating?: (rating: number) => void;
  readonly?: boolean;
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
  rating,
  maxHearts = 3,
  onChangeRating,
  readonly = false,
  className = "",
}: QuizStatusBarProps) {
  const isUrgent = secondsLeft > 0 && secondsLeft <= 5;
  const isExpired = secondsLeft === 0;

  function handleSelectHeart(heartValue: number) {
    if (readonly || !onChangeRating) return;
    // Se riclicchi lo stesso cuore già selezionato, scende di 1 (così puoi anche azzerarlo)
    const nextRating = rating === heartValue ? heartValue - 1 : heartValue;
    onChangeRating(nextRating);
  }

  return (
    <div className={`flex w-full items-center justify-between ${className}`}>
      {/* Pillola Tempo */}
      <div
        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-extrabold shadow-soft transition-colors ${
          isExpired || isUrgent
            ? "bg-[#ff6b6b] text-white"
            : "bg-[#f9c835] text-text"
        }`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.4}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-4 w-4 shrink-0"
        >
          <circle cx="12" cy="12" r="9" />
          <polyline points="12 7 12 12 15 14" />
        </svg>
        <span className="tabular-nums">{formatTimer(secondsLeft)}</span>
      </div>

      {/* Pillola Rating a cuoricini selezionabili */}
      <div
        role="group"
        aria-label={`Valutazione ${rating} su ${maxHearts} cuori`}
        className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 shadow-soft"
      >
        {Array.from({ length: maxHearts }).map((_, index) => {
          const heartValue = index + 1;
          const isSelected = heartValue <= rating;

          return (
            <button
              key={heartValue}
              type="button"
              disabled={readonly}
              onClick={() => handleSelectHeart(heartValue)}
              aria-label={`Seleziona ${heartValue} ${heartValue === 1 ? "cuore" : "cuori"}`}
              aria-pressed={isSelected}
              className={`flex h-7 w-7 items-center justify-center rounded-full transition-transform ${
                readonly
                  ? "cursor-default"
                  : "cursor-pointer active:scale-90"
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                fill={isSelected ? "currentColor" : "none"}
                stroke="currentColor"
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className={`h-4.5 w-4.5 transition-all duration-200 ${
                  isSelected
                    ? "scale-110 text-[#e85d75]"
                    : "scale-100 text-slate-300"
                }`}
              >
                <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
              </svg>
            </button>
          );
        })}
      </div>
    </div>
  );
}