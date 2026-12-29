import type { ReactNode } from "react";
import CircleIconButton from "./CircleIconButton";

interface PageHeaderProps {
  title: string;
  onBack?: () => void;
  rightAction?: ReactNode;
  className?: string;
}

export default function PageHeader({
  title,
  onBack,
  rightAction,
  className = "",
}: PageHeaderProps) {
  return (
    <header
      className={`flex w-full items-center justify-between gap-3 ${className}`}
    >
      {/* Bottone Back a sinistra */}
      <CircleIconButton onClick={onBack} ariaLabel="Torna indietro">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-5 w-5"
        >
          <path d="m15 18-6-6 6-6" />
        </svg>
      </CircleIconButton>

      {/* Titolo sempre centrato */}
      <h1 className="truncate text-center text-[22px] font-extrabold tracking-tight text-text">
        {title}
      </h1>

      {/* Bottone destro opzionale (es. Condividi), altrimenti segnaposto invisibile per tenere il titolo centrato */}
      <div className="flex h-11 w-11 shrink-0 items-center justify-end">
        {rightAction ?? null}
      </div>
    </header>
  );
}