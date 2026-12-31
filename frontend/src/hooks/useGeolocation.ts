import { useEffect, useState } from "react";
import type { LatLng, LocationSample } from "@geoheritage/types";
import { tracker } from "../composition";
import type { ILocationObserver } from "../core/geo/GeolocationTracker";

interface UseGeolocationOptions {
  enabled?: boolean;
  // TODO: delete
  maximumAge?: number;
  timeout?: number;
}

function formatLocationError(err: GeolocationPositionError | Error): string {
  if ("code" in err && err.code === 1) {
    return "Permesso GPS negato: abilitalo per tracciare gli spostamenti.";
  }
  if (!("code" in err)) {
    return err.message || "Geolocalizzazione non supportata dal browser.";
  }
  return "Segnale GPS in attesa...";
}

/**
 * Wrapper del GeolocationTracker:
 * evita watchPosition multipli e garantisce throttling e telemetria completa
 */
export function useGeolocation({ enabled = true }: UseGeolocationOptions = {}) {
  const [sample, setSample] = useState<LocationSample | null>(() => tracker.lastSample);
  const [error, setError] = useState<string | null>(() =>
    "geolocation" in navigator
      ? null
      : "Geolocalizzazione non supportata dal browser.",
  );

  useEffect(() => {
    if (!enabled) return;
    const observer: ILocationObserver = {
      onGeofenceEvent: () => undefined,
      onLocation: (next) => {
        setError(null);
        setSample(next);
      },
      onError: (err) => {
        setError(formatLocationError(err));
      },
    };
    return tracker.attach(observer);
  }, [enabled]);

  const coords: LatLng | null = sample ? { lat: sample.lat, lng: sample.lng } : null;
  return { coords, sample, error };
}
