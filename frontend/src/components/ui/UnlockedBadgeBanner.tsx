export interface UnlockedBadgeBannerProps {
  title: string;
  subtitle?: string;
  className?: string;
}

export default function UnlockedBadgeBanner({
  title,
  subtitle = "Nuovo badge sbloccato",
  className = "",
}: UnlockedBadgeBannerProps) {
  return (
    <div
      className={`flex w-full items-center gap-3.5 rounded-[22px] border-2 border-[#d4a55a] bg-[#fdf4df] px-4 py-3 shadow-soft ${className}`}
    >
      {/* Medaglia gialla */}
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-white bg-[#f9c835] text-text shadow-soft">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-6 w-6"
        >
          <path d="M7.21 15 2.66 7.14a2 2 0 0 1 .13-2.2L4.4 2.8A2 2 0 0 1 6 2h12a2 2 0 0 1 1.6.8l1.6 2.14a2 2 0 0 1 .14 2.2L16.79 15" />
          <path d="M11 12 5.12 2.2" />
          <path d="m13 12 5.88-9.8" />
          <path d="M8 7h8" />
          <circle cx="12" cy="17" r="5" />
        </svg>
      </div>

      <div className="min-w-0 flex-1 text-left">
        <p className="text-xs font-bold text-text/65">{subtitle}</p>
        <p className="truncate text-lg font-extrabold leading-tight text-text">
          {title}
        </p>
      </div>
    </div>
  );
}