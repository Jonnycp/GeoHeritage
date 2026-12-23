import type { ReactNode } from "react";

export const Card = ({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) => (
  <section className={`rounded-3xl bg-white p-5 shadow-soft ${className}`}>
    {children}
  </section>
);

export function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <label className="flex flex-col gap-1.5 text-sm font-bold">
      {label}
      {children}
      {hint && (
        <span className="text-xs font-semibold text-text-darker">{hint}</span>
      )}
    </label>
  );
}

export const inputCls =
  "w-full rounded-xl border-2 border-slate-200 bg-white px-3 py-2 font-semibold text-text outline-none focus:border-secondary";

export function SmallButton({
  children,
  variant = "primary",
  className = "",
  ...props
}: React.ComponentProps<"button"> & {
  variant?: "primary" | "secondary" | "danger";
}) {
  const styles = {
    primary: "bg-primary text-white shadow-[0_3px_0_var(--color-primary-darker)]",
    secondary: "bg-white text-secondary-darker border-2 border-[#CDE9E3]",
    danger: "bg-[#feeceb] text-[#d94848]",
  }[variant];
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 font-title font-semibold transition active:translate-y-0.5 disabled:opacity-50 ${styles} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
