const ProgressBar = ({
  progress,
  className = "mt-3 h-3.5",
}: {
  progress: number;
  className?: string;
}) => {
  return (
    <div
      role="progressbar"
      aria-valuenow={progress}
      aria-valuemin={0}
      aria-valuemax={100}
      className={`w-full overflow-hidden rounded-full bg-[#E3F3F0] ${className}`}
    >
      <div
        className="h-full rounded-full bg-secondary shadow-[inset_0_-2px_0_var(--color-secondary-darker)] transition-all duration-100 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
};

export default ProgressBar;
