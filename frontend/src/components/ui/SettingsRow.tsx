import type { ReactNode } from "react";

interface SettingsRowProps {
  icon: ReactNode;
  iconBgClass: string;
  label: string;
  detailText?: string;
  rightElement?: ReactNode;
  onClick?: () => void;
}

export default function SettingsRow({
  icon,
  iconBgClass,
  label,
  detailText,
  rightElement,
  onClick,
}: SettingsRowProps) {
  const content = (
    <>
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${iconBgClass}`}
      >
        {icon}
      </div>

      <span className="min-w-0 flex-1 truncate text-[15px] font-bold text-text">
        {label}
      </span>

      {rightElement ? (
        <div className="shrink-0">{rightElement}</div>
      ) : (
        <div className="flex shrink-0 items-center gap-2 text-text/50">
          {detailText && (
            <span className="text-xs font-bold tabular-nums">{detailText}</span>
          )}
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4"
          >
            <path d="m9 18 6-6-6-6" />
          </svg>
        </div>
      )}
    </>
  );

  if (onClick && !rightElement) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="flex w-full cursor-pointer items-center gap-3.5 px-4 py-3.5 text-left transition-colors active:bg-slate-50"
      >
        {content}
      </button>
    );
  }

  return (
    <div className="flex w-full items-center gap-3.5 px-4 py-3.5">{content}</div>
  );
}