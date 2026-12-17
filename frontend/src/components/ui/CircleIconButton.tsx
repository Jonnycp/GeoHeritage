import type { ReactNode } from "react";

interface CircleIconButtonProps {
  onClick?: () => void;
  ariaLabel: string;
  children: ReactNode;
  disabled?: boolean;
  className?: string;
}

export default function CircleIconButton({
  onClick,
  ariaLabel,
  children,
  disabled = false,
  className = "",
}: CircleIconButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-text shadow-soft transition-transform ${
        disabled
          ? "cursor-not-allowed opacity-50"
          : "cursor-pointer active:scale-95"
      } ${className}`}
    >
      {children}
    </button>
  );
}