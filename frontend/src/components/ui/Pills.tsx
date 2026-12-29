export interface PillOption {
  id: string;
  label: string;
  badge?: string;
  icon?: React.ReactNode;
}

interface FilterPillsProps {
  options: (string | PillOption)[];
  selected: string | null;
  onSelect: (option: string) => void;
  className?: string;
  variant?: "default" | "route" | "dark";
}

export default function Pills({
  options,
  selected,
  onSelect,
  className = "",
  variant = "default",
}: FilterPillsProps) {
  const containerClasses =
    variant === "route"
      ? "gap-2 pb-1"
      : variant === "dark"
        ? "gap-2"
        : "gap-2.5 px-4 pb-2";

  return (
    <div
      className={`pointer-events-none relative z-10 flex shrink-0 items-center overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${containerClasses} ${className}`}
    >
      {options.map((option) => {
        const id = typeof option === "string" ? option : option.id;
        const label = typeof option === "string" ? option : option.label;
        const badge = typeof option === "string" ? undefined : option.badge;
        const icon = typeof option === "string" ? undefined : option.icon;
        const isActive = selected === id;

        const buttonClasses =
          variant === "route"
            ? `inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-extrabold transition-colors ${
                isActive
                  ? "bg-[#153143] text-white"
                  : "bg-[#e7f5f2] text-text"
              }`
            : variant === "dark"
              ? `inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-extrabold shadow-soft transition-all active:scale-95 ${
                  isActive ? "bg-text text-white" : "bg-white text-text"
                }`
              : `inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-5 py-2 text-sm font-semibold shadow-soft transition-all active:scale-95 ${
                  isActive
                    ? "bg-secondary text-white"
                    : "border-[1.5px] border-secondary/25 bg-white text-text-darker"
                }`;

        return (
          <button
            key={id}
            type="button"
            onClick={() => onSelect(id)}
            className={`pointer-events-auto ${buttonClasses}`}
          >
            {icon}
            <span>{label}</span>
            {badge && (
              <span
                className={`tabular-nums ${
                  isActive ? "text-white/80" : "text-text/50"
                }`}
              >
                {badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
