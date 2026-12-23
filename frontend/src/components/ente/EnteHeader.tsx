import { ENTE_PROFILE } from "../../data/ente";

interface EnteHeaderProps {
  title: string;
  subtitle: string;
  actions?: React.ReactNode;
}

export default function EnteHeader({
  title,
  subtitle,
  actions,
}: EnteHeaderProps) {
  return (
    <header className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div className="min-w-0">
        <h1 className="font-title text-2xl font-bold leading-tight text-text sm:text-[28px]">
          {title}
        </h1>
        <p className="mt-0.5 text-sm font-semibold text-text-darker">
          {subtitle}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {actions}

        <div className="inline-flex items-center gap-2.5 rounded-full border border-[#dceae7] bg-white py-1.5 pl-1.5 pr-4 shadow-soft">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary font-title text-xs font-bold text-white">
            {ENTE_PROFILE.initials}
          </span>
          <span className="whitespace-nowrap text-sm font-bold text-text">
            {ENTE_PROFILE.fullName}
          </span>
        </div>
      </div>
    </header>
  );
}
