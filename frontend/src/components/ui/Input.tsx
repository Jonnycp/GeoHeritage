import { Icon } from "@iconify/react";

interface InputProps {
  label?: string;
  id: string;
  type: string;
  value: string;
  icon: React.ReactNode;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onClear?: () => void;
  placeholder: string;
  color?: "primary" | "secondary";
  variant?: "default" | "search";
  maxLength?: number;
  minLength?: number;
  error?: string;
  showError?: boolean;
}

const Input = ({
  label,
  id,
  type,
  value,
  onChange,
  onClear,
  placeholder,
  icon,
  color = "primary",
  variant = "default",
  maxLength,
  minLength,
  error,
  showError = false,
}: InputProps) => {
  const isSearch = variant === "search";

  return (
    <div className={isSearch ? "flex flex-col" : "mb-4 flex flex-col gap-2"}>
      {label && (
        <label htmlFor={id} className="pl-1 text-base font-bold text-text">
          {label}
        </label>
      )}

      <div
        className={`relative flex items-center rounded-full bg-white transition-shadow ${
          isSearch ? "gap-2.5 px-4 py-3 shadow-soft" : "p-2 shadow-glass"
        } ${
          error
            ? "ring-2 ring-red-500"
            : "focus-within:ring-2 focus-within:ring-secondary/50"
        }`}
      >
        {isSearch ? (
          <span className="shrink-0 text-text/45">{icon}</span>
        ) : (
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white ${
              color === "primary" ? "bg-primary" : "bg-secondary"
            }`}
          >
            {icon}
          </div>
        )}

        <input
          id={id}
          type={type}
          value={value}
          maxLength={maxLength}
          minLength={minLength}
          onChange={onChange}
          placeholder={placeholder}
          aria-invalid={error ? "true" : "false"}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`w-full bg-transparent text-text focus:outline-none ${
            isSearch
              ? "text-sm font-medium placeholder:text-text/45"
              : "px-3.5 text-base font-bold placeholder:text-text-darker/60"
          }`}
        />

        {onClear && value && (
          <button
            type="button"
            onClick={onClear}
            aria-label="Cancella ricerca"
            className="flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-full bg-slate-200 text-text/60 transition-transform active:scale-90"
          >
            <Icon icon="lucide:x" className="h-3.5 w-3.5 stroke-[2.6]" />
          </button>
        )}
      </div>

      {error && showError && (
        <p
          id={`${id}-error`}
          role="alert"
          className="flex items-center gap-1.5 pl-3 text-xs font-bold text-red-600"
        >
          <Icon icon="lucide:alert-circle" className="shrink-0 text-sm" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
};

export default Input;
