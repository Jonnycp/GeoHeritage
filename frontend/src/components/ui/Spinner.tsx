export default function Spinner({ label = "Caricamento…" }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-10 text-sm font-bold text-text-darker" role="status">
      <span className="h-9 w-9 animate-spin rounded-full border-4 border-secondary/30 border-t-secondary" />
      {label}
    </div>
  );
}
