interface DetailMissionCardProps {
  badgeLabel?: string;
  instruction: string;
  className?: string;
}

export default function DetailMissionCard({
  badgeLabel = "TROVA IL DETTAGLIO",
  instruction,
  className = "",
}: DetailMissionCardProps) {
  return (
    <div
      className={`flex items-center gap-3.5 rounded-[24px] bg-white/95 p-3.5 shadow-soft backdrop-blur-sm ${className}`}
    >
      {/* Icona lente arancione */}
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-white shadow-soft">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-6 w-6"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
      </div>

      {/* Testi missione */}
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-extrabold tracking-wide text-primary uppercase">
          {badgeLabel}
        </p>
        <p className="mt-0.5 text-[15px] font-extrabold leading-snug text-text">
          {instruction}
        </p>
      </div>
    </div>
  );
}