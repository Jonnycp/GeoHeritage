import { useMemo } from "react";
import { Icon } from "@iconify/react";
import ExploreMap, { type MapStop } from "../map/Exploremap";
import { CHALLENGE_META, type EditableStop } from "../../data/ente";

interface EnteMapCanvasProps {
  stops: EditableStop[];
  selectedStopId: number | null;
  onSelectStop: (stopId: number) => void;
  onAddStopAt: (coords: { x: number; y: number; lat: number; lng: number }) => void;
}

export default function EnteMapCanvas({
  stops,
  selectedStopId,
  onSelectStop,
  onAddStopAt,
}: EnteMapCanvasProps) {
  const mapStops = useMemo<MapStop[]>(
    () =>
      stops.map((stop, idx) => ({
        id: stop.id,
        order: idx + 1,
        name: stop.name,
        lat: stop.lat,
        lng: stop.lng,
        color:
          stop.id === selectedStopId
            ? "primary"
            : CHALLENGE_META[stop.challenge].pinColor,
      })),
    [stops, selectedStopId]
  );

  return (
    <div className="relative h-[500px] w-full overflow-hidden rounded-3xl border border-[#dceae7] bg-[#dceff4] shadow-soft xl:h-[580px]">
      <div className="pointer-events-none absolute top-4 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full bg-white/95 px-4 py-2 text-xs font-bold text-text shadow-soft backdrop-blur-sm">
        <span className="inline-flex items-center gap-1.5">
          <Icon icon="lucide:map-pin" className="h-4 w-4 text-primary" />
          Clicca sulla mappa per aggiungere una tappa
        </span>
      </div>
      <ExploreMap
        stops={mapStops}
        showGeolocate={false}
        showLabels={false}
        fitBounds
        routeColor="#ff8a3d"
        selectedStopId={selectedStopId ?? undefined}
        onSelectStop={(clicked) => onSelectStop(Number(clicked.id))}
        onMapClick={({ lat, lng }) => onAddStopAt({ x: 50, y: 50, lat, lng })}
      />
    </div>
  );
}
