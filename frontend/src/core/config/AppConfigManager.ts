import type { RemoteAppConfig } from "@geoheritage/types";

/**
 * Singleton (pattern creazionale).
 * Unica fonte di verità per i parametri runtime:
 * - soglie di isteresi della geofence,
 * - endpoint API, 
 * - intervalli di retry della sincronizzazione e mappa. 

 */
export class AppConfigManager {
  private static instance: AppConfigManager | null = null;
  private config: RemoteAppConfig;
  readonly apiBaseUrl: string;

  private constructor() {
    this.apiBaseUrl = import.meta.env.VITE_API_URL ?? "/api";
    this.config = AppConfigManager.defaults();
    try {
      const cached = localStorage.getItem("gh:config");
      if (cached) {
        this.config = { ...this.config, ...(JSON.parse(cached) as RemoteAppConfig) };
      }
    } catch {
      /* configurazione di default */
    }
  }

  static getInstance(): AppConfigManager {
    if (!AppConfigManager.instance) AppConfigManager.instance = new AppConfigManager();
    return AppConfigManager.instance;
  }

  private static defaults(): RemoteAppConfig {
    return {
      geofence: { enterMeters: 20, exitMeters: 25, dwellMs: 8000 },
      sync: { retryIntervalMs: 30_000, maxBatch: 50 },
      nearbyRadiusMeters: 3000,
      map: {
        styleUrl: "https://tiles.openfreemap.org/styles/liberty",
        tileHosts: ["tiles.openfreemap.org"],
        offlineZoom: [13, 17],
      },
      version: "1.0.0",
    };
  }

  get geofence() {
    return this.config.geofence;
  }
  get sync() {
    return this.config.sync;
  }
  get map() {
    return this.config.map;
  }
  get nearbyRadiusMeters() {
    return this.config.nearbyRadiusMeters;
  }

  /** Aggiorna i parametri dal server (quando online) e li conserva per l'uso offline. */
  async refresh() {
    try {
      const res = await fetch(`${this.apiBaseUrl}/config`);
      if (!res.ok) return;
      this.config = (await res.json()) as RemoteAppConfig;
      localStorage.setItem("gh:config", JSON.stringify(this.config));
    } catch {
      /* offline: restano i valori in cache */
    }
  }
}
