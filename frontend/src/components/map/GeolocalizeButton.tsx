import { Icon } from "@iconify/react";
import type { GeolocateControl } from "maplibre-gl";
import { type MapRef } from "react-map-gl/maplibre";

interface GeolocalizeButtonProps {
  mapRef: React.RefObject<MapRef | null>;
  geolocateRef?: React.RefObject<GeolocateControl | null>;
  userCoords: { lng: number; lat: number } | null;
  nextStop?: { lng: number; lat: number } | null;
  className?: string;
}

const GeolocalizeButton = ({
  mapRef,
  geolocateRef,
  className,
  userCoords,
  nextStop,
}: GeolocalizeButtonProps) => {
  function handleRecenter() {
    if (!mapRef.current) return;
    if (!userCoords && geolocateRef?.current) {
      geolocateRef.current?.trigger();
    }
    if (userCoords) {
      mapRef.current.flyTo({
        center: [userCoords.lng, userCoords.lat],
        zoom: 16.5,
        duration: 500,
      });
    } else if (nextStop) {
      mapRef.current.flyTo({
        center: [nextStop.lng, nextStop.lat],
        zoom: 16,
        duration: 500,
      });
    }
  }

  return (
    <button
      type="button"
      onClick={handleRecenter}
      aria-label="Centra sulla mia posizione"
      className={`${className} flex h-11 w-11 items-center justify-center rounded-full bg-white/95 text-text shadow-glass backdrop-blur-sm transition-transform active:scale-95`}
    >
      <Icon icon="lucide:locate-fixed" className="h-5 w-5" />
    </button>
  );
};

export default GeolocalizeButton;
