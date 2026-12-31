import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { OutboxItem, RoutePackage, RouteRun, RouteSummary } from "@geoheritage/types";

export interface LocalPhoto {
  id: string;
  runId: string;
  routeId: string;
  stopId?: string;
  blob: Blob;
  caption?: string;
  favorite: boolean;
  selfie: boolean;
  createdAt: number;
}

/**
 * Schema IndexedDB lato client, condiviso tra pagina e Service Worker:
 * pacchetti culturali scaricati, riepiloghi, partite, Outbox Queue e foto locali.
 */
export interface GeoHeritageDB extends DBSchema {
  kv: { key: string; value: unknown };
  packages: { key: string; value: RoutePackage & { downloadedAt: number } };
  summaries: { key: string; value: RouteSummary & { cachedAt: number } };
  runs: { key: string; value: RouteRun; indexes: { byRoute: string } };
  outbox: { key: string; value: OutboxItem; indexes: { bySeq: number; byStatus: string } };
  photos: { key: string; value: LocalPhoto; indexes: { byRun: string } };
}

export const DB_NAME = "geoheritage";
export const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<GeoHeritageDB>> | null = null;

export function openGeoHeritageDb() {
  dbPromise ??= openDB<GeoHeritageDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      db.createObjectStore("kv");
      db.createObjectStore("packages", { keyPath: "id" });
      db.createObjectStore("summaries", { keyPath: "id" });
      db.createObjectStore("runs", { keyPath: "id" }).createIndex("byRoute", "routeId");
      const outbox = db.createObjectStore("outbox", { keyPath: "id" });
      outbox.createIndex("bySeq", "seq");
      outbox.createIndex("byStatus", "status");
      db.createObjectStore("photos", { keyPath: "id" }).createIndex("byRun", "runId");
    },
  });
  return dbPromise;
}
