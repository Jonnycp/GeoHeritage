import { Icon } from "@iconify/react";

const RouteDetailPill = ({ icon, label, value }: { icon: string; label: string, value: string }) => {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-secondary/10 px-3.5 py-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary text-white">
        <Icon icon={icon} className="h-5 w-5" />
      </div>
      <div className="min-w-0">
        <span className="block text-xs font-semibold text-text-darker">
          {label}
        </span>
        <span className="block truncate text-[15px] font-extrabold text-text">
          {value}
        </span>
      </div>
    </div>
  );
};
export default RouteDetailPill;
