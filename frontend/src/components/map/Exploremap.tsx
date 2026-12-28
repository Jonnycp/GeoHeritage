import { memo, useMemo, useRef, useState } from "react";
import MapGL, {
  Source,
  Layer,
  GeolocateControl,
  type MapRef,
  type GeolocateControlInstance,
} from "react-map-gl/maplibre";
import "maplibre-gl/dist/maplibre-gl.css";
import { MAP_STYLE_URL } from "./mapStyle";
import MapMarker from "./MapMarker";
import type { MapStop } from "./MapMarker";
import GeolocalizeButton from "./GeolocalizeButton";

interface ExploreMapProps {
  stops: MapStop[];
  onSelectStop?: (stop: MapStop) => void;
  showGeolocate?: boolean;
  showLabels?: boolean;
  fitBounds?: boolean;
  selectedStopId?: number | undefined;
}

function ExploreMap({
  stops,
  onSelectStop,
  showGeolocate = true,
  showLabels = true,
  fitBounds = false,
  selectedStopId,
}: ExploreMapProps) {
  const mapRef = useRef<MapRef>(null);
  const geolocateRef = useRef<GeolocateControlInstance>(null);
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);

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
    <MapGL
      ref={mapRef}
      initialViewState={{
        longitude: initialCenter.longitude,
        latitude: initialCenter.latitude,
        zoom: 15.5,
        pitch: fitBounds ? 0 : 35,
      }}
      onLoad={handleMapLoad}
      style={{ width: "100%", height: "100%" }}
      mapStyle={MAP_STYLE_URL}
      attributionControl={false}
    >
      {showGeolocate && (
        <>
          <GeolocateControl
           ref={geolocateRef}
            positionOptions={{ enableHighAccuracy: true }}
            trackUserLocation={true}
            onGeolocate={(e) => {
              setUserCoords({
                lat: e.coords.latitude,
                lng: e.coords.longitude,
              });
            }}
          />
        <GeolocalizeButton
        mapRef={mapRef}
        geolocateRef={geolocateRef}
        
        userCoords={userCoords}
        className="absolute top-3 right-3"
      /></>
      )}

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

      {stops.map((stop) => {
        return (
          <MapMarker stop={stop} showLabels={showLabels}  key={stop.id} isSelected={stop.id === selectedStopId} onClick={onSelectStop}/>
        );
      })}
    </MapGL>
  );
}

export default memo(ExploreMap);