/** Coordinate WGS-84 come restituite dalla Geolocation API. */
export interface LatLng {
  lat: number;
  lng: number;
}

/** Campione di telemetria GPS allegato agli eventi (usato dall'anticheat). */
export interface LocationSample extends LatLng {
  /** Accuratezza dichiarata dal dispositivo, in metri. */
  accuracy: number;
  /** Timestamp del campione (ms epoch, orologio del dispositivo). */
  timestamp: number;
  speed?: number | null;
}

/** Stati della FSM di geofencing con isteresi (Leem et al.). */
export type GeofenceState = "INACTIVE" | "BUFFER" | "ACTIVE";

/** Eventi discreti emessi dal GeolocationTracker (Observer). */
export type GeofenceEventType = "POI_ENTERED" | "POI_DWELLING" | "POI_EXITED";

export interface GeofenceEvent {
  type: GeofenceEventType;
  poiId: string;
  distance: number;
  sample: LocationSample;
}

/** Punto GeoJSON (formato usato da MongoDB 2dsphere). */
export interface GeoPoint {
  type: "Point";
  /** [lng, lat] */
  coordinates: [number, number];
}
