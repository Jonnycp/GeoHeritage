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

const BUILDINGS = [
  { x: 30, y: 27, roof: "#f0d399", side: "#d9b676", front: "#e6c788" },
  { x: 54, y: 28, roof: "#d4c39a", side: "#b9a67d", front: "#cbb78c" },
  { x: 76, y: 58, roof: "#e5a687", side: "#c48466", front: "#d99474" },
  { x: 25, y: 74, roof: "#c5dbe6", side: "#9ab6c5", front: "#b0cbd9" },
];

export default function EnteMapCanvas({
  stops,
  selectedStopId,
  onSelectStop,
  onAddStopAt,
}: EnteMapCanvasProps) {
  const hasMapboxToken = Boolean(import.meta.env.VITE_MAPBOX_TOKEN);

  const mapboxStops = useMemo<MapStop[]>(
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

  const pathD = useMemo(() => {
    if (stops.length < 2) return "";
    return stops
      .map((s, idx) => {
        if (idx === 0) return `M ${s.x} ${s.y}`;
        const prev = stops[idx - 1];
        const midX = (prev.x + s.x) / 2;
        const midY = (prev.y + s.y) / 2;
        return `Q ${prev.x + (midX - prev.x) * 0.4} ${prev.y + (midY - prev.y) * 0.8}, ${s.x} ${s.y}`;
      })
      .join(" ");
  }, [stops]);

  function handleStylizedClick(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = Math.max(8, Math.min(92, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(16, Math.min(92, ((e.clientY - rect.top) / rect.height) * 100));
    const lat = 41.132 - (yPct / 100) * 0.008;
    const lng = 16.865 + (xPct / 100) * 0.009;
    onAddStopAt({ x: Math.round(xPct), y: Math.round(yPct), lat, lng });
  }

  return (
    <div className="relative h-[500px] w-full overflow-hidden rounded-3xl border border-[#dceae7] bg-[#dceff4] shadow-soft xl:h-[580px]">
      {/* Banner fluttuante di istruzione */}
      <div className="pointer-events-none absolute top-4 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full bg-white/95 px-4 py-2 text-xs font-bold text-text shadow-soft backdrop-blur-sm">
        <span className="inline-flex items-center gap-1.5">
          <Icon icon="lucide:map-pin" className="h-4 w-4 text-primary" />
          Clicca sulla mappa per aggiungere una tappa
        </span>
      </div>

      {hasMapboxToken ? (
        <ExploreMap
          stops={mapboxStops}
          showGeolocate={false}
          showLabels={false}
          fitBounds
          routeColor="#ff8a3d"
          selectedStopId={selectedStopId}
          onSelectStop={(clicked) => onSelectStop(Number(clicked.id))}
          onMapClick={({ lat, lng }) =>
            onAddStopAt({ x: 50, y: 50, lat, lng })
          }
        />
      ) : (
        <div
          role="application"
          aria-label="Mappa interattiva delle tappe"
          onClick={handleStylizedClick}
          className="relative h-full w-full cursor-crosshair select-none overflow-hidden bg-[#d5ecf3]"
        >
          {/* Mare in alto + isolati verdi + strade bianche (stile E2 Figma) */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <defs>
              <clipPath id="enteLandClip">
                <path d="M0 24 Q 25 26, 48 19 T 100 22 L 100 100 L 0 100 Z" />
              </clipPath>
            </defs>

            {/* Costa curva */}
            <path
              d="M0 24 Q 25 26, 48 19 T 100 22 L 100 100 L 0 100 Z"
              fill="#e4f1dc"
            />
            {/* Strade principali bianche ritagliate alla terraferma */}
            <g clipPath="url(#enteLandClip)">
              <rect x="0" y="34" width="100" height="3.2" fill="#ffffff" />
              <rect x="0" y="54" width="100" height="3.2" fill="#ffffff" />
              <rect x="0" y="75" width="100" height="3.2" fill="#ffffff" />
              <rect x="19" y="16" width="3.2" height="84" fill="#ffffff" />
              <rect x="46" y="16" width="3.2" height="84" fill="#ffffff" />
              <rect x="74" y="16" width="3.2" height="84" fill="#ffffff" />
            </g>

            {/* Blocchetti 3D isometrici minimal */}
            {BUILDINGS.map((b, i) => (
              <g key={i} transform={`translate(${b.x}, ${b.y})`}>
                <polygon points="-3.5,0 0,-2.4 3.5,0 0,2.2" fill={b.roof} />
                <polygon points="-3.5,0 0,2.2 0,5.8 -3.5,3.6" fill={b.front} />
                <polygon points="3.5,0 0,2.2 0,5.8 3.5,3.6" fill={b.side} />
              </g>
            ))}

            {/* Percorso tratteggiato arancione */}
            {pathD && (
              <path
                d={pathD}
                fill="none"
                stroke="#ff8a3d"
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeDasharray="1.6 2.2"
              />
            )}
          </svg>

          {/* Marker numerati cliccabili */}
          {stops.map((stop, idx) => {
            const isSelected = stop.id === selectedStopId;
            return (
              <button
                key={stop.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectStop(stop.id);
                }}
                title={`${idx + 1}. ${stop.name}`}
                style={{ left: `${stop.x}%`, top: `${stop.y}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center rounded-full border-[3px] border-white font-title font-bold text-white shadow-soft transition-transform hover:scale-110 ${
                  isSelected
                    ? "z-10 h-11 w-11 scale-110 bg-primary text-base ring-4 ring-primary/25"
                    : "h-9 w-9 bg-secondary text-sm"
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
