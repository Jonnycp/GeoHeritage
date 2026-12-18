import type { ReactNode } from "react";

interface ProfileStatCardProps {
  icon: ReactNode;
  iconBgClass: string;
  value: string | number;
  label: string;
}

export default function ProfileStatCard({
  icon,
  iconBgClass,
  value,
  label,
}: ProfileStatCardProps) {
  return (
    <div className="flex items-center gap-3 rounded-[22px] bg-white px-3.5 py-3 shadow-soft">
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${iconBgClass}`}
      >
        {icon}
      </div>

      <div className="min-w-0 flex-1 leading-tight">
        <p className="truncate text-lg font-extrabold tabular-nums text-text">
          {value}
        </p>
        <p className="mt-0.5 truncate text-xs font-semibold text-text/55">
          {label}
        </p>
      </div>
    </div>
  );
}