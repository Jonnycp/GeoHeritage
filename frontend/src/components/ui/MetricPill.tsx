import type { ReactNode } from "react";

interface MetricPillProps {
  icon: ReactNode;
  value: string | number;
  label: string;
  layout?: "row" | "stacked" | "pill";
  className?: string;
}

export default function MetricPill({
  icon,
  value,
  label,
  layout = "row",
  className = "",
}: MetricPillProps) {
  if (layout === "pill") {
    return (
      <div
        role="group"
        aria-label={`${label}: ${value}`}
        className={`inline-flex items-center justify-center gap-2 rounded-full bg-white px-2 py-2 text-xs font-extrabold text-text shadow-soft ${className}`}
      >
        <span className="shrink-0" aria-hidden="true">
          {icon}
        </span>
        <span>{value}</span>
      </div>
    );
  }

  if (layout === "stacked") {
    return (
      <div
        className={`flex min-w-0 flex-col items-center rounded-[20px] bg-white px-2 py-2.5 text-center shadow-soft ${className}`}
      >
        <span aria-hidden="true">{icon}</span>
        <span className="mt-0.5 text-lg font-extrabold leading-tight text-text tabular-nums">
          {value}
        </span>
        <span className="text-[10px] font-semibold text-text/70">{label}</span>
      </div>
    );
  }

  return (
    <div
      className={`flex flex-1 items-center justify-center gap-2.5 rounded-[22px] bg-white px-4 py-3 shadow-soft ${className}`}
    >
      <span className="shrink-0" aria-hidden="true">
        {icon}
      </span>
      <div className="text-left leading-tight">
        <p className="text-lg font-extrabold text-text tabular-nums">{value}</p>
        <p className="text-[11px] font-bold text-text/55">{label}</p>
      </div>
    </div>
  );
}
