interface StatCardProps {
  label: string;
  value: string;
  badge?: {
    text: string;
    className?: string;
  };
  rightSlot?: React.ReactNode;
}

const StatCard = ({ label, value, badge, rightSlot }: StatCardProps) => {
  return (
    <div className="flex items-center justify-between gap-2 rounded-2xl border border-white/20 bg-white/10 p-3.5 backdrop-blur-xs">
      <div className="flex h-full min-w-0 flex-1 flex-col justify-between">
        <div>
          <p className="text-[10px] font-extrabold tracking-wider text-white/65 uppercase">
            {label}
          </p>
          <p className="mt-1 truncate text-base font-extrabold leading-tight text-white">
            {value}
          </p>
        </div>

        {badge && (
          <div className="mt-2.5 flex">
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-extrabold tracking-wide text-white ${
                badge.className ?? "bg-primary uppercase"
              }`}
            >
              {badge.text}
            </span>
          </div>
        )}
      </div>

      {rightSlot && <div className="shrink-0">{rightSlot}</div>}
    </div>
  );
};

export default StatCard;
