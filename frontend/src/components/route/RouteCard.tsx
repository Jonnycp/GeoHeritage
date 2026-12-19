import { Icon } from "@iconify/react";
import Button from "../ui/Button";

export interface RouteCardProps {
  imageUrl: string;
  title: string;
  plays: {
    playerIds: string[];
    total: number;
  };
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
    <article className="rounded-3xl bg-white p-3 shadow-glass">
      <div className="relative h-28 w-full rounded-2xl">
        <img
          src={imageUrl}
          alt={title}
          className="h-full w-full object-cover rounded-2xl"
        />

        {badge && (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-primary px-3 py-1 text-xs font-bold text-white shadow-soft">
            {badge}
          </span>
        )}

        {/* Pillola giocate */}
        <div className="absolute bottom-2 left-2 flex items-center gap-1.5 rounded-full bg-white/95 py-0.5 pl-1 pr-2.5 shadow-soft">
          <div className="select-none flex -space-x-1.5">
            {
              plays.playerIds.slice(0, 3).map((playerId, index) => (
                <img
                  key={playerId}
                  src={`https://avatars.dicebear.com/api/identicon/${playerId}.svg`}
                  alt={`Giocatore ${index + 1}`}
                  className="h-4 w-4 rounded-full border-2 border-white"
                />
              ))
            }
          </div>
          <span className="text-[11px] font-bold text-text">
            {plays.total} giocatori hanno già partecipato
          </span>
        </div>
      </div>

      {/* Titolo */}
      <h3 className="mt-2 truncate text-xl text-text">{title}</h3>

      {/* Info: durata, tappe, distanza */}
      <div className="mt-1.5 flex items-center gap-2">
        <span className="flex items-center gap-1 rounded-full bg-secondary/15 px-3 py-1 text-xs font-bold text-secondary-darker">
          <Icon icon="lucide:clock" className="h-3 w-3" />
          {durationMinutes} min
        </span>

        <span className="flex items-center gap-1 rounded-full bg-secondary/15 px-3 py-1 text-xs font-bold text-secondary-darker">
          <Icon icon="lucide:route" className="h-3 w-3" />
          {stopsCount} tappe
        </span>

        <span className="flex items-center gap-1 rounded-full bg-secondary/15 px-3 py-1 text-xs font-bold text-secondary-darker">
          <Icon icon="lucide:map-pin" className="h-3 w-3" />
          {distanceMeters} m
        </span>
      </div>

      {/* Bottone CTA */}
      <Button
        type="button"
        onClick={onOpen}
        className="mt-3 py-2!"
      >
        Vedi il percorso
      </Button>
    </article>
  );
}