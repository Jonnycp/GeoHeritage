import type { ReactNode } from "react";

interface MascotTipProps {
  message: string;
  visible: boolean;
  mascot?: ReactNode;
  className?: string;
}

export default function MascotTip({
  message,
  visible,
  mascot,
  className = "",
}: MascotTipProps) {
  return (
    <div
      aria-hidden={!visible}
      className={`flex items-end gap-3 transition-all duration-500 ease-out ${
        visible
          ? "translate-y-0 scale-100 opacity-100"
          : "pointer-events-none translate-y-4 scale-95 opacity-0"
      } ${className}`}
    >
      {mascot && <div className="shrink-0">{mascot}</div>}

      <div className="flex-1 rounded-2xl border-2 border-[#d4a55a] bg-[#fdf4df] px-4 py-3 text-sm font-medium leading-snug text-text shadow-soft">
        {message}
      </div>
    </div>
  );
}