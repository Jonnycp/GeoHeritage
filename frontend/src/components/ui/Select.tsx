import { Icon } from "@iconify/react";

const Select = ({
  options,
  value,
  onChange,
  className = "",
}: {
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
}) => {
  return (
    <div className="relative inline-flex items-center">
        <Icon icon="akar-icons:globe" className="pointer-events-none absolute left-3 text-xl text-text" />
      <select
        value={value}
        aria-label="Seleziona lingua"
        onChange={(e) => onChange(e.target.value)}
        className={`appearance-none cursor-pointer
          rounded-full bg-white text-text
          py-2.5 pl-11 pr-10
          text-base font-bold tracking-wide
          shadow-sm transition-colors duration-200
          focus:outline-0 focus:border-0 focus-visible:outline-0 ${className}`}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <Icon icon="akar-icons:chevron-down" className="pointer-events-none absolute right-4 text-xl text-text" />
    </div>
  );
};

export default Select;
