import {Icon} from "@iconify/react"

const Input = ({
  label,
  id,
  type,
  value,
  onChange,
  placeholder,
  icon,
  color = "primary",
  variant = "pill",
  helperText,
  maxLength,
  minLength,
  error,
  showError = false,
  className = "",
}: {
  label?: string;
  id: string;
  type: string;
  value: string;
  icon?: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder: string;
  color?: "primary" | "secondary";
  variant?: "pill" | "plain";
  helperText?: string;
  maxLength?: number;
  minLength?: number;
  error?: string;
  showError?: boolean;
  className?: string;
}) => {
  if (variant === "plain") {
    return (
      <div className={`flex flex-col gap-1.5 ${className}`}>
        {label && (
          <label htmlFor={id} className="text-sm font-bold text-text">
            {label}
          </label>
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
          aria-describedby={
            error && showError
              ? `${id}-error`
              : helperText
                ? `${id}-helper`
                : undefined
          }
          className={`w-full rounded-xl border bg-white px-4 py-2.5 text-sm font-semibold text-text placeholder:text-text-darker/60 focus:outline-none focus:ring-2 transition-shadow ${
            error && showError
              ? "border-red-400 focus:ring-red-200"
              : "border-[#dceae7] focus:border-secondary focus:ring-secondary/25"
          }`}
        />
        {helperText && !(error && showError) && (
          <p id={`${id}-helper`} className="text-xs text-text-darker">
            {helperText}
          </p>
        )}
        {error && showError && (
          <p
            id={`${id}-error`}
            role="alert"
            className="flex items-center gap-1.5 text-xs font-bold text-red-600"
          >
            <Icon icon="lucide:alert-circle" className="shrink-0 text-sm" />
            <span>{error}</span>
          </p>
        )}
      </div>
    );
  }

  return (
    <div className={`flex flex-col gap-2 mb-4 ${className}`}>
      {label && (
        <label htmlFor={id} className="text-base font-bold text-text pl-1">
          {label}
        </label>
      )}

      <div className={`relative flex items-center rounded-full bg-white p-2 shadow-glass ${error ? "ring-2 ring-red-500": 'focus-within:ring-2 focus-within:ring-secondary/50'} transition-shadow`}>
        {icon && (
          <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white ${color === "primary" ? "bg-primary" : "bg-secondary"}`}>
            <Icon icon={icon} className="text-2xl stroke-[2.2]" />
          </div>
        )}

        <input
          id={id}
          type={type}
          value={value}
          maxLength={maxLength}
          minLength={minLength}
          onChange={(e) => onChange(e)}
          placeholder={placeholder}
          aria-invalid={error ? "true" : "false"}
          aria-describedby={error ? `${id}-error` : undefined}
          className="w-full bg-transparent px-3.5 text-base font-bold text-text placeholder:text-text-darker/60 focus:outline-none"
        />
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
