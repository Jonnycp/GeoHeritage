import type { GeofenceEvent, LatLng, LocationSample } from "@geoheritage/types";
import { haversineMeters } from "../../utils/geo";
import { AppConfigManager } from "../config/AppConfigManager";
import { GeofenceFSM } from "./GeofenceFSM";

/** INTERFACCIA dell'Observer */
export interface ILocationObserver {
  onGeofenceEvent(event: GeofenceEvent): void;
  onLocation?(sample: LocationSample): void;
  onError?(error: GeolocationPositionError | Error): void;
}

/** INTERFACCIA del Subject */
export interface ILocationObservable {
  attach(observer: ILocationObserver): () => void;
  detach(observer: ILocationObserver): void;
  notify(event: GeofenceEvent): void;
}

export interface WatchedPoi extends LatLng {
  id: string;
}

/**
 * Observer + Publish-Subscribe.
 * Incapsula la Geolocation API e una FSM per ogni POI osservato.
 * Pubblica solo eventi discreti (POI_ENTERED, POI_DWELLING, POI_EXITED): 
 * -> i componenti UI non interrogano il GPS direttamente.
 */
export class GeolocationTracker implements ILocationObservable {
  private observers = new Set<ILocationObserver>();
  private machines = new Map<
    string,
    { poi: WatchedPoi; fsm: GeofenceFSM; enteredAt: number | null; dwellNotified: boolean }
  >();
  private watchId: number | null = null;
  private last: LocationSample | null = null;
  private lastEmit = 0;
  private readonly minIntervalMs = 1000;

  attach(observer: ILocationObserver) {
    this.observers.add(observer);
    if (this.last) observer.onLocation?.(this.last);
    this.ensureWatching();
    return () => this.detach(observer);
  }

  detach(observer: ILocationObserver) {
    this.observers.delete(observer);
    if (this.observers.size === 0) this.stop();
  }

  notify(event: GeofenceEvent) {
    for (const o of this.observers) o.onGeofenceEvent(event);
  }

  /** Imposta i POI da sorvegliare */
  watch(pois: WatchedPoi[]) {
    const { enterMeters, exitMeters } = AppConfigManager.getInstance().geofence;
    const next = new Map<
      string,
      { poi: WatchedPoi; fsm: GeofenceFSM; enteredAt: number | null; dwellNotified: boolean }
    >();
    for (const poi of pois) {
      next.set(
        poi.id,
        this.machines.get(poi.id) ?? {
          poi,
          fsm: new GeofenceFSM(enterMeters, exitMeters),
          enteredAt: null,
          dwellNotified: false,
        },
      );
    }
    this.machines = next;
    if (this.last) this.process(this.last);
  }

  /** Riavvia il watch (es. dopo che l'utente ha concesso il permesso). */
  restart() {
    this.stop();
    if (this.observers.size) this.ensureWatching();
  }

  get lastSample() {
    return this.last;
  }

  stateOf(poiId: string) {
    return this.machines.get(poiId)?.fsm.state ?? "INACTIVE";
  }

  private ensureWatching() {
    if (this.watchId !== null || !("geolocation" in navigator)) {
      if (!("geolocation" in navigator)) {
        this.emitError(new Error("Geolocalizzazione non supportata"));
      }
      return;
    }
    this.watchId = navigator.geolocation.watchPosition(
      (p) => this.onPosition(p),
      (e) => this.emitError(e),
      { enableHighAccuracy: true, maximumAge: 2000, timeout: 15000 },
    );
  }

  private stop() {
    if (this.watchId !== null) navigator.geolocation.clearWatch(this.watchId);
    this.watchId = null;
  }

  private emitError(e: GeolocationPositionError | Error) {
    for (const o of this.observers) o.onError?.(e);
  }

  private onPosition(p: GeolocationPosition) {
    const now = Date.now();
    if (now - this.lastEmit < this.minIntervalMs) return;
    this.lastEmit = now;
    const sample: LocationSample = {
      lat: p.coords.latitude,
      lng: p.coords.longitude,
      accuracy: p.coords.accuracy,
      timestamp: p.timestamp || now,
      speed: p.coords.speed,
    };
    this.last = sample;
    for (const o of this.observers) o.onLocation?.(sample);
    this.process(sample);
  }

  /** Simulazione della posizione (DEV) */
  simulate(sample: LocationSample) {
    this.last = sample;
    for (const o of this.observers) o.onLocation?.(sample);
    this.process(sample);
  }

  private process(sample: LocationSample) {
    const { dwellMs } = AppConfigManager.getInstance().geofence;
    for (const m of this.machines.values()) {
      const distance = haversineMeters(sample, m.poi);
      const transition = m.fsm.next(distance);
      if (transition === "ENTERED") {
        m.enteredAt = sample.timestamp;
        m.dwellNotified = false;
        this.notify({ type: "POI_ENTERED", poiId: m.poi.id, distance, sample });
      } else if (transition === "EXITED") {
        m.enteredAt = null;
        this.notify({ type: "POI_EXITED", poiId: m.poi.id, distance, sample });
      } else if (
        m.fsm.isActive &&
        m.enteredAt &&
        !m.dwellNotified &&
        sample.timestamp - m.enteredAt >= dwellMs
      ) {
        m.dwellNotified = true;
        this.notify({ type: "POI_DWELLING", poiId: m.poi.id, distance, sample });
      }
    }
  }
}
