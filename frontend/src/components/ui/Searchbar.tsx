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
    <div className="flex flex-1 items-center gap-2.5 rounded-full bg-white/85 px-4 py-3 shadow-glass backdrop-blur-sm">
      <svg
        className="h-5 w-5 shrink-0 text-text-darker"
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
        className="w-full bg-transparent text-base text-text placeholder:text-text-darker outline-none"
      />
    </div>
  );
}