interface FilterPillsProps {
  options: string[];
  selected: string;
  onSelect: (option: string) => void;
}

export default function Pill({
  options,
  selected,
  onSelect,
}: FilterPillsProps) {
  return (
    <div className="flex items-center gap-2.5 overflow-x-auto px-4 pb-2 no-scrollbar">
      {options.map((option) => {
        const isActive = selected === option;

        return (
          <button
            key={option}
            type="button"
            onClick={() => onSelect(option)}
            className={`shrink-0 rounded-full px-5 py-2 text-sm font-semibold transition-all active:scale-95 ${
            isActive
            ? "bg-secondary text-white shadow-soft"
            : "border-[1.5px] border-secondary/25 bg-white text-text-darker shadow-soft"
            }`}
            >
            {option}
          </button>
        );
      })}
    </div>
  );
}