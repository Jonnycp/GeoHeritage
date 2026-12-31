import { Icon } from "@iconify/react";
import Button from "../ui/Button";

export interface RouteCardProps {
  imageUrl?: string;
  title: string;
  plays: {
    recentPlayers: { id: string; userImageUrl?: string }[];
    total: number;
  };
  durationMinutes: number;
  stopsCount: number;
  distanceMeters?: number;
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
      <div className="relative h-28 w-full overflow-hidden rounded-2xl bg-linear-to-br from-secondary/30 to-primary/20">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={title}
            className="h-full w-full rounded-2xl object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-secondary-darker/50">
            <Icon icon="lucide:map" className="h-10 w-10" />
          </div>
        )}

        {badge && (
          <span className="absolute top-2.5 left-2.5 rounded-full bg-primary px-3 py-1 text-xs font-bold text-white shadow-soft">
            {badge}
          </span>
        )}

        <div className="absolute bottom-2 left-2 flex items-center gap-1.5 rounded-full bg-white/95 py-0.5 pr-2.5 pl-1 shadow-soft">
          {plays.recentPlayers.length > 0 && (
            <div className="select-none flex -space-x-1.5">
              {plays.recentPlayers.slice(0, 3).map((player, index) => (
                <span
                  key={player.id}
                  className="flex h-4 w-4 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-secondary text-[8px] font-extrabold text-white"
                >
                  {player.userImageUrl ? (
                    <img
                      src={player.userImageUrl}
                      alt={`Giocatore ${index + 1}`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    index + 1
                  )}
                </span>
              ))}
            </div>
          )}
          <span className="text-[11px] font-bold text-text">
            {plays.total} giocatori hanno già partecipato
          </span>
        </div>
      </div>

      <h3 className="mt-2 truncate text-xl text-text">{title}</h3>

      <div className="mt-1.5 flex items-center gap-2">
        <span className="flex items-center gap-1 rounded-full bg-secondary/15 px-3 py-1 text-xs font-bold text-secondary-darker">
          <Icon icon="lucide:clock" className="h-3 w-3" />
          {durationMinutes} min
        </span>

        <span className="flex items-center gap-1 rounded-full bg-secondary/15 px-3 py-1 text-xs font-bold text-secondary-darker">
          <Icon icon="lucide:route" className="h-3 w-3" />
          {stopsCount} tappe
        </span>

        {distanceMeters !== undefined && (
          <span className="flex items-center gap-1 rounded-full bg-secondary/15 px-3 py-1 text-xs font-bold text-secondary-darker">
            <Icon icon="lucide:map-pin" className="h-3 w-3" />
            {distanceMeters} m
          </span>
        )}
      </div>

      <Button type="button" onClick={onOpen} className="mt-3 py-2!">
        Vedi il percorso
      </Button>
    </article>
  );
}
