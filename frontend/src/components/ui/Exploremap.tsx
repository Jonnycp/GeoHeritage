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
  color: "secondary" | "primary" | "yellow" | "coral";
}

interface ExploreMapProps {
  stops: MapStop[];
  onSelectStop?: (stop: MapStop) => void;
}

const PIN_COLORS: Record<MapStop["color"], string> = {
  secondary: "bg-secondary",
  primary: "bg-primary",
  yellow: "bg-[#f9c835]",
  coral: "bg-[#ff6b6b]",
};

function ExploreMap({ stops, onSelectStop }: ExploreMapProps) {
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

  return (
    <MapboxMap
      ref={mapRef}
      mapboxAccessToken={import.meta.env.VITE_MAPBOX_TOKEN}
      initialViewState={{
        longitude: 16.8719,
        latitude: 41.1285,
        zoom: 15.5,
        pitch: 35,
      }}
      style={{ width: "100%", height: "100%" }}
      mapStyle="mapbox://styles/mapbox/streets-v12"
      attributionControl={false}
    >
      <GeolocateControl
        position="top-right"
        trackUserLocation
        showUserHeading
      />

      <Source id="route-line" type="geojson" data={routeGeoJson}>
        <Layer
          id="route-layer"
          type="line"
          paint={{
            "line-color": "#22b8a5",
            "line-width": 5,
            "line-dasharray": [0.2, 2],
          }}
          layout={{
            "line-cap": "round",
          }}
        />
      </Source>

      {stops.map((stop) => (
        <Marker
          key={stop.id}
          longitude={stop.lng}
          latitude={stop.lat}
          anchor="bottom"
          onClick={(e) => {
            e.originalEvent.stopPropagation();
            onSelectStop?.(stop);
          }}
        >
          <div className="group relative flex cursor-pointer flex-col items-center">
            <span className="pointer-events-none mb-1.5 whitespace-nowrap rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-text shadow-soft">
              {stop.name}
            </span>

            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/80 p-1.5 shadow-soft backdrop-blur-sm transition-transform active:scale-95">
              <div
                className={`flex h-full w-full items-center justify-center rounded-full text-white ${PIN_COLORS[stop.color]}`}
              >
                <Icon icon="lucide:map-pin" className="h-5 w-5" />
              </div>
            </div>
          </div>
        </Marker>
      ))}
    </MapboxMap>
  );
}

export default memo(ExploreMap);