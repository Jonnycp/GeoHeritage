import { Icon } from "@iconify/react";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export default function SearchBar({
  value = "",
  onChange,
  placeholder = "Cerca percorsi vicino a te",
}: SearchBarProps) {
  return (
    <div className="flex flex-1 items-center gap-2.5 rounded-full bg-white/85 px-4 py-3 shadow-glass backdrop-blur-sm">
      <Icon icon="ic:round-search" className="text-2xl text-text-darker" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label="Ricerca percorsi vicino a te"
        className="w-full bg-transparent text-base text-text placeholder:text-text-darker outline-none"
      />
    </div>
  );
}