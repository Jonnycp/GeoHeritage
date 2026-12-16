import { Icon } from "@iconify/react";

export interface RouteCardProps {
  imageUrl: string;
  title: string;
  plays: number;
  durationMinutes: number;
  stopsCount: number;
  distanceMeters: number;
  badge?: string;
  onOpen?: () => void;
}

export default function RouteCard({
  imageUrl,
  title,
  plays,
  durationMinutes,
  stopsCount,
  distanceMeters,
  badge,
  onOpen,
}: RouteCardProps) {
  return (
    <article className="overflow-hidden rounded-3xl bg-white p-3 shadow-glass">
      {/* Sopra andrà l'immagine ed il badge jo */}
      <div className="relative h-36 w-full overflow-hidden rounded-2xl">
        <img
          src={imageUrl}
          alt={title}
          className="h-full w-full object-cover"
        />

        {badge && (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-primary px-3 py-1 text-xs font-bold text-white shadow-soft">
            {badge}
          </span>
        )}

        {/* Pillola giocate */}
        <div className="absolute bottom-2.5 left-2.5 flex items-center gap-2 rounded-full bg-white/95 py-1 pl-1.5 pr-3 shadow-soft">
          <div className="flex -space-x-1.5">
            <span className="h-4 w-4 rounded-full border-2 border-white bg-[#ff6b6b]" />
            <span className="h-4 w-4 rounded-full border-2 border-white bg-[#f9c835]" />
            <span className="h-4 w-4 rounded-full border-2 border-white bg-secondary" />
          </div>
          <span className="text-xs font-bold text-text">
            {plays} giocatori hanno già partecipato
          </span>
        </div>
      </div>

      {/* Titolo */}
      <h3 className="mt-3 text-xl text-text">{title}</h3>

      {/* Info: durata, tappe, distanza */}
      <div className="mt-2.5 flex items-center gap-2">
        <span className="flex items-center gap-1 rounded-full bg-secondary/15 px-3 py-1 text-xs font-bold text-secondary-darker">
          <Icon icon="lucide:clock" className="h-3.5 w-3.5" />
          {durationMinutes} min
        </span>

        <span className="flex items-center gap-1 rounded-full bg-secondary/15 px-3 py-1 text-xs font-bold text-secondary-darker">
          <Icon icon="lucide:route" className="h-3.5 w-3.5" />
          {stopsCount} tappe
        </span>

        <span className="flex items-center gap-1 rounded-full bg-secondary/15 px-3 py-1 text-xs font-bold text-secondary-darker">
          <Icon icon="lucide:map-pin" className="h-3.5 w-3.5" />
          {distanceMeters} m
        </span>
      </div>

      {/* Bottone CTA */}
      <button
        type="button"
        onClick={onOpen}
        className="mt-3.5 w-full rounded-full border-b-4 border-primary-darker bg-primary py-3 text-base font-bold text-white shadow-soft transition-transform active:translate-y-0.5 active:border-b-2"
      >
        Vedi il percorso
      </button>
    </article>
  );
}