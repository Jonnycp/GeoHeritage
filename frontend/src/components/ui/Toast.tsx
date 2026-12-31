interface ToastProps {
  message: string | null;
  variant?: "default" | "success" | "error";
}

const VARIANT_CLASSES = {
  default: "bg-text text-white",
  success: "bg-[#2d7a4f] text-white",
  error: "bg-[#ff6b6b] text-white",
};

export default function Toast({ message, variant = "default" }: ToastProps) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 bottom-6 z-40 flex justify-center"
    >
      <div
        className={`rounded-full px-5 py-3 text-xs font-bold shadow-lg ${VARIANT_CLASSES[variant]}`}
      >
        {message}
      </div>
    </div>
  );
}
