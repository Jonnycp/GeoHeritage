import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { LocationSample } from "@geoheritage/types";
import {
  auth,
  favoriteCards,
  favoriteRoutes,
  game,
  settings,
  syncManager,
  tracker,
} from "../composition";
import type { ILocationObserver } from "../core/geo/GeolocationTracker";

export const useAuth = () => useSyncExternalStore(auth.subscribe, auth.getSnapshot);

export function useMe() {
  const s = useAuth();
  return s.status === "authenticated" ? s.session.user : null;
}

export const useSync = () => useSyncExternalStore(syncManager.subscribe, syncManager.getSnapshot);
export const useSettings = () => useSyncExternalStore(settings.subscribe, settings.get);
export const useFavoriteRoutes = () =>
  useSyncExternalStore(favoriteRoutes.subscribe, favoriteRoutes.getSnapshot);
export const useFavoriteCards = () =>
  useSyncExternalStore(favoriteCards.subscribe, favoriteCards.getSnapshot);

/** Versione dello stato di gioco locale: cambia a ogni mutazione del GameService */
export const useGameVersion = () => useSyncExternalStore(game.subscribe, game.getVersion);

export function useOnline() {
  return useSyncExternalStore(
    (fn) => {
      window.addEventListener("online", fn);
      window.addEventListener("offline", fn);
      return () => {
        window.removeEventListener("online", fn);
        window.removeEventListener("offline", fn);
      };
    },
    () => navigator.onLine,
  );
}

/** Caricamento asincrono con stato (dati, errore, ricarica) */
export function useAsync<T>(fn: () => Promise<T>, deps: readonly unknown[]) {
  const [tick, setTick] = useState(0);
  const [state, setState] = useState<{
    data: T | undefined;
    error: unknown;
    settledKey: string;
  }>({ data: undefined, error: null, settledKey: "" });
  const fnRef = useRef(fn);
  const requestKey = `${JSON.stringify(deps)}:${tick}`;

  useEffect(() => {
    fnRef.current = fn;
  });

  useEffect(() => {
    let alive = true;
    fnRef.current().then(
      (data) => alive && setState({ data, error: null, settledKey: requestKey }),
      (error: unknown) =>
        alive && setState((s) => ({ data: s.data, error, settledKey: requestKey })),
    );
    return () => {
      alive = false;
    };
  }, [requestKey]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  return {
    data: state.data,
    error: state.error,
    loading: state.settledKey !== requestKey,
    reload,
  };
}

/**
 * Observer della posizione: 
 * il componente si registra sul GeolocationTracker (subject) e riceve campioni ed errori
 * senza chiamare la Geolocation API
 */
export function useUserLocation(enabled = true) {
  const [sample, setSample] = useState<LocationSample | null>(tracker.lastSample);
  const [error, setError] = useState<GeolocationPositionError | Error | null>(null);

  useEffect(() => {
    if (!enabled) return;
    const observer: ILocationObserver = {
      onGeofenceEvent: () => undefined,
      onLocation: (s) => {
        setSample(s);
        setError(null);
      },
      onError: (e) => setError(e),
    };
    return tracker.attach(observer);
  }, [enabled]);

  return { sample, error };
}
