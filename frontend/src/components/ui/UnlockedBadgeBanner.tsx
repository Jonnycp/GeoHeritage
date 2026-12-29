import { Icon } from "@iconify/react";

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
        <Icon icon="lucide:award" className="h-6 w-6 stroke-[2.2]" />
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