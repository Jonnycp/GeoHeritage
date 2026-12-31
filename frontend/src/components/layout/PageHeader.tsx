import type { ReactNode } from "react";
import BackButton from "../ui/BackButton";

interface PageHeaderProps {
  title: string;
  rightAction?: ReactNode;
  className?: string;
}

export default function PageHeader({
  title,
  rightAction,
  className = "",
}: PageHeaderProps) {
  return (
    <header
      className={`flex w-full items-center justify-between gap-3 ${className}`}
    >
      {/* Bottone Back a sinistra */}
     <BackButton />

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