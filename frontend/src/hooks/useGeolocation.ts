import { useEffect, useState } from "react";
import type { LatLng } from "@geoheritage/types";

interface UseGeolocationOptions {
  enabled?: boolean;
  maximumAge?: number;
  timeout?: number;
}

export function useGeolocation({
  enabled = true,
  maximumAge = 1500,
  timeout = 10000,
}: UseGeolocationOptions = {}) {
  const [coords, setCoords] = useState<LatLng | null>(null);
  const [error, setError] = useState<string | null>(() =>
    "geolocation" in navigator
      ? null
      : "Geolocalizzazione non supportata dal browser.",
  );

  useEffect(() => {
    if (!enabled || !("geolocation" in navigator)) return;

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        setError(null);
        setCoords({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      },
      (err) => {
        setError(
          err.code === err.PERMISSION_DENIED
            ? "Permesso GPS negato: abilitalo per tracciare gli spostamenti."
            : "Segnale GPS in attesa...",
        );
      },
      { enableHighAccuracy: true, maximumAge, timeout },
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [enabled, maximumAge, timeout]);

  return { coords, error };
}
