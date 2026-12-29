import type { ChangeEvent, ReactNode } from "react";
import { Icon } from "@iconify/react";

type InputVariant = "default" | "pill" | "search" | "plain";

interface InputProps {
  label?: string;
  id: string;
  type?: string;
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onClear?: () => void;
  placeholder?: string;
  icon?: string | ReactNode;
  color?: "primary" | "secondary";
  variant?: InputVariant;
  helperText?: string;
  maxLength?: number;
  minLength?: number;
  error?: string;
  showError?: boolean;
  className?: string;
}

export default function Input({
  label,
  id,
  type = "text",
  value,
  onChange,
  onClear,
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
}: InputProps) {
  const hasVisibleError = Boolean(error && showError);
  const isSearch = variant === "search";

  // Helper per supportare sia stringhe Iconify ("lucide:search") sia JSX (<Icon />)
  const renderIcon = (iconClass: string) => {
    if (!icon) return null;
    return typeof icon === "string" ? <Icon icon={icon} className={iconClass} /> : icon;
  };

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
          aria-invalid={hasVisibleError}
          aria-describedby={
            hasVisibleError ? `${id}-error` : helperText ? `${id}-helper` : undefined
          }
          className={`w-full rounded-xl border bg-white px-4 py-2.5 text-sm font-semibold text-text placeholder:text-text-darker/60 transition-shadow focus:outline-none focus:ring-2 ${
            hasVisibleError
              ? "border-red-400 focus:ring-red-200"
              : "border-[#dceae7] focus:border-secondary focus:ring-secondary/25"
          }`}
        />
        {helperText && !hasVisibleError && (
          <p id={`${id}-helper`} className="text-xs text-text-darker">
            {helperText}
          </p>
        )}
        {hasVisibleError && (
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
    <div className={`${isSearch ? "flex flex-col" : "mb-4 flex flex-col gap-2"} ${className}`}>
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
        {icon &&
          (isSearch ? (
            <span className="shrink-0 text-text/45">{renderIcon("h-4 w-4")}</span>
          ) : (
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white ${
                color === "primary" ? "bg-primary" : "bg-secondary"
              }`}
            >
              {renderIcon("text-2xl stroke-[2.2]")}
            </div>
          ))}

        <input
          id={id}
          type={type}
          value={value}
          maxLength={maxLength}
          minLength={minLength}
          onChange={onChange}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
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
            aria-label="Cancella testo"
            className="flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-full bg-slate-200 text-text/60 transition-transform active:scale-90"
          >
            <Icon icon="lucide:x" className="h-3.5 w-3.5 stroke-[2.6]" />
          </button>
        )}
      </div>

      {hasVisibleError && (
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
}
