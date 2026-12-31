/** Formato standard degli errori REST. */
export interface ApiErrorBody {
  error: { code: string; message: string; details?: unknown };
}

/** Configurazione runtime servita da GET /api/config e gestita dall'AppConfigManager. */
export interface RemoteAppConfig {
  geofence: { enterMeters: number; exitMeters: number; dwellMs: number };
  sync: { retryIntervalMs: number; maxBatch: number };
  nearbyRadiusMeters: number;
  map: { styleUrl: string; tileHosts: string[]; offlineZoom: [number, number] };
  version: string;
}

export interface EnteLookup {
  id: string;
  name: string;
  city: string;
  userImageUrl?: string;
  verified: boolean;
  qrCodeId: string;
}
