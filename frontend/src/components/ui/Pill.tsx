interface FilterPillsProps {
  options: string[];
  selected: string;
  onSelect: (option: string) => void;
}

export default function FilterPills({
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
            className={`shrink-0 rounded-full px-5 py-2 text-sm font-semibold shadow-sm transition-all active:scale-95 ${
              isActive
                ? "bg-[#1ca898] text-white"
                : "border border-[#d5e7e6] bg-white text-[#536b75]"
            }`}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}