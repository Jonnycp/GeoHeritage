interface FilterPillsProps {
  options: string[];
  selected: string;
  onSelect: (option: string) => void;
  className?: string;
}

export default function Pills({
  options,
  selected,
  onSelect,
  className = "px-4 pb-2",
}: FilterPillsProps) {
  return (
    <div className={`relative z-10 flex items-center gap-2.5 overflow-x-auto ${className}`}>
      {options.map((option) => {
        const isActive = selected === option;
        return (
          <button
            key={option}
            type="button"
            onClick={() => onSelect(option)}
            className={`shrink-0 rounded-full px-5 py-2 text-sm font-semibold transition-all active:scale-95 shadow-soft ${
            isActive
            ? "bg-secondary text-white "
            : "border-[1.5px] border-secondary/25 bg-white text-text-darker"
            }`}
            >
            {option}
          </button>
        );
      })}
    </div>
  );
}