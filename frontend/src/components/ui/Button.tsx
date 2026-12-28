type Props = React.ComponentProps<"button"> & {
  variant?: "primary" | "secondary" | "pill";
};

const Button = ({ variant = "primary", className = "", children, ...props }: Props) => {
  const base =
    "select-none rounded-full py-3.5 font-title text-lg font-semibold transition-all duration-300 active:translate-y-1 active:shadow-none disabled:opacity-50 disabled:cursor-not-allowed disabled:translate-y-0 disabled:shadow-none";
  const stili = {
    primary:
      "w-full bg-primary text-white shadow-[0_6px_0_var(--color-primary-darker)]",
    secondary:
      "w-full bg-white text-secondary-darker border-2 border-[#CDE9E3] shadow-[0_4px_0_#CDE9E3]",
    pill:
      "gap-2 px-2 py-2! bg-white text-xs font-extrabold flex items-center justify-center shadow-soft",
  };

  return (
    <button className={`${base} ${stili[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
};

export default Button;
