import { Marker } from "react-map-gl/maplibre";
import { Icon } from "@iconify/react";

export interface MapStop {
  id: string | number;
  name: string;
  lat: number;
  lng: number;
  color: "secondary" | "primary" | "yellow" | "coral" | "navy";
  order?: number;
  status?: "locked" | "current" | "completed";
}

const PIN_COLORS: Record<MapStop["color"], string> = {
  secondary: "bg-secondary text-white",
  primary: "bg-primary text-white",
  yellow: "bg-[#f9c835] text-text",
  coral: "bg-[#ff6b6b] text-white",
  navy: "bg-text text-white",
};

const MapMarker = ({
  stop,
  showLabels=false,
  onClick,
  isSelected,
}: {
  stop: MapStop;
  showLabels?: boolean;
  onClick?: (stop: MapStop) => void;
  isSelected?: boolean;
}) => {
  const isLocked = stop.status === "locked";
  const isCurrent = stop.status === "current";
  const isCompleted = stop.status === "completed";
  const hasStatusMode = isLocked || isCurrent || isCompleted;

  const ringColor = hasStatusMode
    ? isCurrent
      ? "h-12 w-12 p-1.5 ring-4 ring-primary/25 bg-white/95"
      : "h-12 w-12 p-1.5 bg-white/95"
    : stop.order !== undefined
      ? "h-9 w-9 p-1 bg-white/85"
      : "h-12 w-12 p-1.5 bg-white/85";

  const color = hasStatusMode
  ? isCompleted
    ? "bg-[#248A4D] text-white"
    : isCurrent
      ? "bg-primary text-white"
      : "bg-[#9AA7B0] text-white"
  : PIN_COLORS[stop.color];

  return (
    <Marker
      longitude={stop.lng}
      latitude={stop.lat}
      anchor={showLabels || isSelected ? "bottom" : "center"}
      onClick={(e) => {
        e.originalEvent.stopPropagation();
        onClick?.(stop);
      }}
    >
      <div className="group relative flex cursor-pointer flex-col items-center">
        {(showLabels || isSelected) && (
          <span className="pointer-events-none mb-1.5 whitespace-nowrap rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-text shadow-soft">
            {stop.name}
          </span>
        )}

        <div
          className={`flex items-center justify-center rounded-full bg-white/85 shadow-soft backdrop-blur-sm transition-transform active:scale-95 
            ${ringColor} ${isSelected ? "scale-110 ring-2 ring-secondary" : ""}`}
        >
          <div
            className={`flex h-full w-full items-center justify-center rounded-full ${color}`}
          >
            {hasStatusMode ? (
              isCompleted ? (
                <Icon icon="lucide:check" className="h-5 w-5 stroke-3" />
              ) : isCurrent ? (
                <Icon icon="lucide:map-pin" className="h-5 w-5" />
              ) : (
                <Icon icon="lucide:lock" className="h-4 w-4" />
              )
            ) : stop.order !== undefined ? (
              <span className="font-title text-sm font-bold leading-none">
                {stop.order}
              </span>
            ) : (
              <Icon icon="lucide:map-pin" className="h-5 w-5" />
            )}
          </div>
          {hasStatusMode && stop.order !== undefined && (
            <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-white text-[10px] font-extrabold text-text shadow-soft ring-1 ring-black/5">
              {stop.order}
            </span>
          )}
        </div>
      </div>
    </Marker>
  );
};

export default MapMarker;
