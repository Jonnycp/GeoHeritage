import type { GeofenceState, LatLng } from "@geoheritage/types";

export const T_ENTER_METERS = 20;
export const T_EXIT_METERS = 25;

export function haversineMeters(a: LatLng, b: LatLng): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const earthRadius = 6371000;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h =
    sinDLat * sinDLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinDLng * sinDLng;
  return 2 * earthRadius * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function calculateBearingDeg(from: LatLng, to: LatLng): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const toDeg = (rad: number) => (rad * 180) / Math.PI;
  const dLng = toRad(to.lng - from.lng);
  const y = Math.sin(dLng) * Math.cos(toRad(to.lat));
  const x =
    Math.cos(toRad(from.lat)) * Math.sin(toRad(to.lat)) -
    Math.sin(toRad(from.lat)) * Math.cos(toRad(to.lat)) * Math.cos(dLng);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

export function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(1).replace(".", ",")} km`;
}

/**
 * Macchina a stati finiti con isteresi (T_enter = 20m, T_exit = 25m):
 * evita oscillazioni continue dovute al jitter GPS sul bordo della tappa.
 */
export function stepGeofenceHysteresis(
  prev: GeofenceState,
  distanceMeters: number,
  enterMeters = T_ENTER_METERS,
  exitMeters = T_EXIT_METERS,
): GeofenceState {
  if (distanceMeters < enterMeters) return "ACTIVE";
  if (distanceMeters > exitMeters) return "INACTIVE";
  return prev === "INACTIVE" ? "INACTIVE" : "BUFFER";
}

/** Tile XYZ che coprono un bounding box a un certo zoom (per il download offline). */
export function tilesForBbox(
  [minLng, minLat, maxLng, maxLat]: [number, number, number, number],
  z: number,
): [number, number, number][] {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const n = 2 ** z;
  const x = (lng: number) => Math.floor(((lng + 180) / 360) * n);
  const y = (lat: number) =>
    Math.floor(
      ((1 - Math.log(Math.tan(toRad(lat)) + 1 / Math.cos(toRad(lat))) / Math.PI) / 2) * n,
    );
  const out: [number, number, number][] = [];
  for (let tx = x(minLng); tx <= x(maxLng); tx++) {
    for (let ty = y(maxLat); ty <= y(minLat); ty++) {
      out.push([z, tx, ty]);
    }
  }
  return out;
}
