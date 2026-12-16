interface GameActionButtonProps {
  label: string;
  unlocked: boolean;
  onClick?: () => void;
  lockedLabel?: string;
  className?: string;
}

export default function GameActionButton({
  label,
  unlocked,
  onClick,
  lockedLabel,
  className = "",
}: GameActionButtonProps) {
  return (
    <button
      type="button"
      disabled={!unlocked}
      onClick={onClick}
      className={`w-full rounded-full px-6 py-4 text-base font-bold transition-all duration-300 ${
        unlocked
          ? "cursor-pointer bg-primary text-white shadow-[0_6px_20px_rgba(255,122,41,0.45)] active:scale-[0.98]"
          : "cursor-not-allowed bg-slate-300 text-slate-500 shadow-none"
      } ${className}`}
    >
      {unlocked ? label : (lockedLabel ?? label)}
    </button>
  );
}