interface SearchBarProps {
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
}

export default function SearchBar({
  value = "",
  onChange,
  placeholder = "Cerca percorsi vicino a te",
}: SearchBarProps) {
  return (
    <div className="flex flex-1 items-center gap-2.5 rounded-full border-2 border-white bg-[#eef5f6] px-4 py-3 shadow-sm">
      <svg
        className="h-5 w-5 shrink-0 text-[#5b6e74]"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="11" cy="11" r="7" />
        <line x1="20" y1="20" x2="16.65" y2="16.65" />
      </svg>

      <input
        type="text"
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-transparent text-base text-[#1f333a] placeholder-[#6b7f85] outline-none"
      />
    </div>
  );
}