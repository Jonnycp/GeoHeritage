interface GameTopBarProps {
  currentStep: number;
  totalSteps: number;
  onClose?: () => void;
  className?: string;
}

export default function GameTopBar({
  currentStep,
  totalSteps,
  onClose,
  className = "",
}: GameTopBarProps) {
  const safeTotal = totalSteps > 0 ? totalSteps : 1;
  const percentage = Math.min(100, Math.max(0, (currentStep / safeTotal) * 100));

  return (
    <div className={`flex w-full items-center gap-3.5 ${className}`}>
      {/* Bottone chiudi (X) */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Chiudi gioco"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-text shadow-soft transition-transform active:scale-95"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-5 w-5"
        >
          <path d="M18 6 6 18" />
          <path d="m6 6 12 12" />
        </svg>
      </button>

      {/* Barra di avanzamento */}
      <div
        role="progressbar"
        aria-valuenow={currentStep}
        aria-valuemin={0}
        aria-valuemax={safeTotal}
        className="h-3 flex-1 overflow-hidden rounded-full bg-white/90 shadow-soft"
      >
        <div
          style={{ width: `${percentage}%` }}
          className="h-full rounded-full bg-secondary transition-all duration-300 ease-out"
        />
      </div>
    </div>
  );
}