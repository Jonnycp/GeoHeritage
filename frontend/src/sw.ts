/// <reference lib="webworker" />
/**
 * Service Worker di GeoHeritage
 *  - App Shell: precache di HTML/JS/CSS/icone/font e modello MediaPipe
 *  - Navigazione: qualunque URL dell'app risponde con index.html anche offline (SPA)
 *  - Runtime caching: 
 *      media e tile mappa in CacheFirst, 
 *      stile/font in StaleWhileRevalidate,
 *      /api/config in NetworkFirst, 
 *      altre /api/* solo rete
 *  - Background Sync: all'evento "sync" svuota la Outbox di IndexedDB verso POST /api/sync
 *    anche ad app chiusa, poi avvisa le pagine aperte
 */
import { cleanupOutdatedCaches, createHandlerBoundToURL, precacheAndRoute } from "workbox-precaching";
import { NavigationRoute, registerRoute } from "workbox-routing";
import { CacheFirst, NetworkFirst, StaleWhileRevalidate } from "workbox-strategies";
import { ExpirationPlugin } from "workbox-expiration";
import { flushOutbox } from "./data/sync/flushOutbox";
import { CACHE_MAP_STYLE, CACHE_MEDIA, CACHE_TILES } from "./data/offline/cacheNames";
import { OUTBOX_SYNC_TAG } from "./core/sync/strategies/BackgroundSyncStrategy";

declare let self: ServiceWorkerGlobalScope;

interface SyncEvent extends ExtendableEvent {
  readonly tag: string;
}

precacheAndRoute(self.__WB_MANIFEST);
cleanupOutdatedCaches();

// App Shell per tutte le navigazioni (tranne API e media)
registerRoute(
  new NavigationRoute(createHandlerBoundToURL("/index.html"), {
    denylist: [/^\/api\//, /^\/media\//],
  }),
);

// Media dei percorsi (immagini, audio, illustrazioni): CacheFirst
registerRoute(
  ({ url }) => url.pathname.startsWith("/media/"),
  new CacheFirst({
    cacheName: CACHE_MEDIA,
    plugins: [new ExpirationPlugin({ maxEntries: 600, purgeOnQuotaError: true })],
  }),
);

// Tile vettoriali OpenFreeMap: CacheFirst (prefetch per il bbox del percorso)
registerRoute(
  ({ url }) =>
    url.hostname === "tiles.openfreemap.org" &&
    url.pathname.endsWith(".pbf") &&
    !url.pathname.startsWith("/fonts/"),
  new CacheFirst({
    cacheName: CACHE_TILES,
    plugins: [
      new ExpirationPlugin({
        maxEntries: 8000,
        maxAgeSeconds: 60 * 60 * 24 * 60,
        purgeOnQuotaError: true,
      }),
    ],
  }),
);

// Stile, sprite, font e TileJSON della mappa: aggiornati in background
registerRoute(
  ({ url }) => url.hostname === "tiles.openfreemap.org",
  new StaleWhileRevalidate({ cacheName: CACHE_MAP_STYLE }),
);

// Configurazione remota: rete prima, cache se offline
registerRoute(
  ({ url }) => url.pathname === "/api/config",
  new NetworkFirst({ cacheName: "gh-config", networkTimeoutSeconds: 3 }),
);

self.addEventListener("message", (event) => {
  if ((event.data as { type?: string } | null)?.type === "SKIP_WAITING") {
    void self.skipWaiting();
  }
});

async function notifyClients() {
  const clients = await self.clients.matchAll({ type: "window" });
  for (const c of clients) c.postMessage({ type: "OUTBOX_SYNCED" });
}

self.addEventListener("sync", (event) => {
  const e = event as SyncEvent;
  if (e.tag !== OUTBOX_SYNC_TAG) return;
  e.waitUntil(
    flushOutbox("/api").then(async (r) => {
      await notifyClients();
      // Rilanciando l'errore il browser riprogramma il sync con backoff esponenziale
      if (!r.ok && r.reason === "offline") throw new Error("offline");
    }),
  );
});
