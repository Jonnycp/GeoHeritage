import type { StoreNames, StoreValue, StoreKey, IndexNames, IndexKey } from "idb";
import { openGeoHeritageDb, type GeoHeritageDB } from "./schema";

/**
 * Client a basso livello verso IndexedDB (transazioni asincrone del browser).
 * È l'"Adaptee" che gli adapter del Repository avvolgono.
 */
export class IndexedDbClient {
  private db = openGeoHeritageDb;

  async get<S extends StoreNames<GeoHeritageDB>>(store: S, key: StoreKey<GeoHeritageDB, S>) {
    return (await this.db()).get(store, key);
  }
  async getAll<S extends StoreNames<GeoHeritageDB>>(store: S) {
    return (await this.db()).getAll(store);
  }
  async getAllFromIndex<S extends StoreNames<GeoHeritageDB>, I extends IndexNames<GeoHeritageDB, S>>(
    store: S,
    index: I,
    query?: IndexKey<GeoHeritageDB, S, I>,
  ) {
    return (await this.db()).getAllFromIndex(store, index, query);
  }
  async put<S extends StoreNames<GeoHeritageDB>>(
    store: S,
    value: StoreValue<GeoHeritageDB, S>,
    key?: StoreKey<GeoHeritageDB, S>,
  ) {
    return (await this.db()).put(store, value, key);
  }
  async putMany<S extends StoreNames<GeoHeritageDB>>(store: S, values: StoreValue<GeoHeritageDB, S>[]) {
    const tx = (await this.db()).transaction(store, "readwrite");
    await Promise.all([...values.map((v) => tx.store.put(v)), tx.done]);
  }
  async delete<S extends StoreNames<GeoHeritageDB>>(store: S, key: StoreKey<GeoHeritageDB, S>) {
    return (await this.db()).delete(store, key);
  }
  async clear<S extends StoreNames<GeoHeritageDB>>(store: S) {
    return (await this.db()).clear(store);
  }

  // Helper chiave-valore
  async kvGet<T>(key: string): Promise<T | undefined> {
    return (await this.get("kv", key)) as T | undefined;
  }
  async kvSet(key: string, value: unknown) {
    await this.put("kv", value, key);
  }
  async kvDelete(key: string) {
    await this.delete("kv", key);
  }
}
