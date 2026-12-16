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
      className={`grid transition-all duration-300 ease-out ${
        visible
          ? "grid-rows-[1fr] opacity-100"
          : "pointer-events-none grid-rows-[0fr] opacity-0"
      } ${className}`}
    >
      <div className="overflow-hidden">
        <div
          className={`flex items-end gap-3 px-0.5 pt-1 pb-3 transition-transform duration-300 ease-out ${
            visible ? "translate-y-0 scale-100" : "translate-y-3 scale-95"
          }`}
        >
          {mascot && <div className="shrink-0">{mascot}</div>}

          <div className="flex-1 rounded-2xl border-2 border-[#d4a55a] bg-[#fdf4df] px-4 py-3 text-sm font-medium leading-snug text-text shadow-soft">
            {message}
          </div>
        </div>
      </div>
    </div>
  );
}