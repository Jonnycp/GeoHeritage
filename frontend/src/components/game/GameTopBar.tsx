import { Icon } from "@iconify/react";
import ProgressBar from "../ui/ProgressBar";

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
        <Icon icon="lucide:x" className="h-5 w-5" />
      </button>

      {/* Barra di avanzamento */}
      <ProgressBar progress={percentage} className="mt-0! flex-1 bg-white/90" />
    </div>
  );
}