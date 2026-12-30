import { ApiError, type RestApiClient } from "../api/RestApiClient";
import type { IndexedDbClient } from "../db/IndexedDbClient";

export interface Cached<T> {
  data: T;
  stale: boolean; //true -> arriva da cache, false -> arriva da rete
  cachedAt?: number;
}

/**
 * Letture "network first, cache fallback": l'ultima risposta buona viene salvata in
 * IndexedDB, così profilo, carte, diario e classifica restano consultabili offline.
 */
export class CachedApiRepository {
  protected readonly api: RestApiClient;
  protected readonly db: IndexedDbClient;

  constructor(api: RestApiClient, db: IndexedDbClient) {
    this.api = api;
    this.db = db;
  }

  protected async cachedGet<T>(path: string): Promise<Cached<T>> {
    const key = `cache:${path}`;
    if (navigator.onLine) {
      try {
        const data = await this.api.get<T>(path);
        await this.db.kvSet(key, { data, cachedAt: Date.now() });
        return { data, stale: false };
      } catch (e) {
        if (e instanceof ApiError && !e.isNetwork) throw e;
      }
    }
    const hit = await this.db.kvGet<{ data: T; cachedAt: number }>(key);
    if (!hit) {
      throw new ApiError(
        "Serve una connessione per caricare questi dati la prima volta.",
        0,
        "NETWORK",
      );
    }
    return { data: hit.data, stale: true, cachedAt: hit.cachedAt };
  }
}
