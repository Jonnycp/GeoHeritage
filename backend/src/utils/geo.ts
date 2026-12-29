const R = 6371000;
const toRad = (d: number) => (d * Math.PI) / 180;

/** Distanza ortodromica in metri (formula dell'emisenoverso). */
export function haversineMeters(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function pathLengthKm(points: { lat: number; lng: number }[]) {
  let m = 0;
  for (let i = 1; i < points.length; i++) m += haversineMeters(points[i - 1]!, points[i]!);
  return Math.round((m / 1000) * 10) / 10;
}

export function bbox(points: { lat: number; lng: number }[]): [number, number, number, number] {
  const lngs = points.map((p) => p.lng);
  const lats = points.map((p) => p.lat);
  const pad = 0.004;
  return [Math.min(...lngs) - pad, Math.min(...lats) - pad, Math.max(...lngs) + pad, Math.max(...lats) + pad];
}
