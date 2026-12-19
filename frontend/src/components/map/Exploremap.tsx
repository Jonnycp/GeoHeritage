import { memo, useMemo, useRef } from "react";
import MapboxMap, {
  Marker,
  Source,
  Layer,
  GeolocateControl,
  type MapRef,
} from "react-map-gl/mapbox";
import { Icon } from "@iconify/react";
import "mapbox-gl/dist/mapbox-gl.css";

export interface MapStop {
  id: string | number;
  name: string;
  lat: number;
  lng: number;
  color: "secondary" | "primary" | "yellow" | "coral" | "navy";
  order?: number;
}

interface ExploreMapProps {
  stops: MapStop[];
  onSelectStop?: (stop: MapStop) => void;
  onMapClick?: (coords: { lat: number; lng: number }) => void;
  showGeolocate?: boolean;
  showLabels?: boolean;
  fitBounds?: boolean;
  selectedStopId?: string | number | null;
  routeColor?: string;
}

const PIN_COLORS: Record<MapStop["color"], string> = {
  secondary: "bg-secondary text-white",
  primary: "bg-primary text-white",
  yellow: "bg-[#f9c835] text-text",
  coral: "bg-[#ff6b6b] text-white",
  navy: "bg-text text-white",
};

function ExploreMap({
  stops,
  onSelectStop,
  onMapClick,
  showGeolocate = true,
  showLabels = true,
  fitBounds = false,
  selectedStopId = null,
  routeColor = "#22b8a5",
}: ExploreMapProps) {
  const mapRef = useRef<MapRef>(null);

  const routeGeoJson = useMemo(
    () => ({
      type: "Feature" as const,
      properties: {},
      geometry: {
        type: "LineString" as const,
        coordinates: stops.map((s) => [s.lng, s.lat]),
      },
    }),
    [stops]
  );

  const initialCenter = useMemo(() => {
    if (stops.length === 0) return { longitude: 16.8719, latitude: 41.1285 };
    const total = stops.reduce(
      (acc, stop) => ({
        lat: acc.lat + stop.lat,
        lng: acc.lng + stop.lng,
      }),
      { lat: 0, lng: 0 }
    );
    return {
      longitude: total.lng / stops.length,
      latitude: total.lat / stops.length,
    };
  }, [stops]);

  function handleMapLoad() {
    if (!fitBounds || stops.length < 2 || !mapRef.current) return;
    const lngs = stops.map((s) => s.lng);
    const lats = stops.map((s) => s.lat);
    mapRef.current.fitBounds(
      [
        [Math.min(...lngs), Math.min(...lats)],
        [Math.max(...lngs), Math.max(...lats)],
      ],
      { padding: 42, duration: 0, maxZoom: 16 }
    );
  }

  return (
    <MapboxMap
      ref={mapRef}
      mapboxAccessToken={import.meta.env.VITE_MAPBOX_TOKEN}
      initialViewState={{
        longitude: initialCenter.longitude,
        latitude: initialCenter.latitude,
        zoom: 15.5,
        pitch: fitBounds ? 0 : 35,
      }}
      onLoad={handleMapLoad}
      onClick={(e) => {
        if (onMapClick) {
          onMapClick({ lat: e.lngLat.lat, lng: e.lngLat.lng });
        }
      }}
      style={{ width: "100%", height: "100%" }}
      mapStyle="mapbox://styles/mapbox/streets-v12"
      attributionControl={false}
    >
      {showGeolocate && (
        <GeolocateControl
          position="top-right"
          trackUserLocation
          showUserHeading
        />
      )}

      <Source id="route-line" type="geojson" data={routeGeoJson}>
        <Layer
          id="route-layer"
          type="line"
          paint={{
            "line-color": routeColor,
            "line-width": 5,
            "line-dasharray": [0.2, 2],
          }}
          layout={{
            "line-cap": "round",
          }}
        />
      </Source>

      {stops.map((stop) => {
        const isSelected = selectedStopId === stop.id;
        return (
          <Marker
            key={stop.id}
            longitude={stop.lng}
            latitude={stop.lat}
            anchor={showLabels || isSelected ? "bottom" : "center"}
            onClick={(e) => {
              e.originalEvent.stopPropagation();
              onSelectStop?.(stop);
            }}
          >
            <div className="group relative flex cursor-pointer flex-col items-center">
              {(showLabels || isSelected) && (
                <span className="pointer-events-none mb-1.5 whitespace-nowrap rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-text shadow-soft">
                  {stop.name}
                </span>
              )}

              <div
                className={`flex items-center justify-center rounded-full bg-white/85 shadow-soft backdrop-blur-sm transition-transform active:scale-95 ${
                  stop.order !== undefined ? "h-9 w-9 p-1" : "h-12 w-12 p-1.5"
                } ${isSelected ? "scale-110 ring-2 ring-secondary" : ""}`}
              >
                <div
                  className={`flex h-full w-full items-center justify-center rounded-full ${PIN_COLORS[stop.color]}`}
                >
                  {stop.order !== undefined ? (
                    <span className="font-title text-sm font-bold leading-none">
                      {stop.order}
                    </span>
                  ) : (
                    <Icon icon="lucide:map-pin" className="h-5 w-5" />
                  )}
                </div>
              </div>
            </div>
          </Marker>
        );
      })}
    </MapboxMap>
  );
}

export default memo(ExploreMap);