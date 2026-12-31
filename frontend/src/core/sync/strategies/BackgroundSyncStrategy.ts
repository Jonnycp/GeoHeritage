import type { ISyncStrategy, SyncOutcome } from "../ISyncStrategy";

export const OUTBOX_SYNC_TAG = "gh-outbox-sync";

type SyncRegistration = ServiceWorkerRegistration & {
  sync: { register(tag: string): Promise<void> };
};

/**
 * Chromium/Android: registra un tag di Background Sync. Il Service Worker si sveglia
 * al ritorno della connessione (anche ad app chiusa) e svuota la coda in FIFO.
 */
export class BackgroundSyncStrategy implements ISyncStrategy {
  readonly name = "background-sync";
  static isSupported() {
    return "serviceWorker" in navigator && "SyncManager" in window;
  }
  async synchronize(): Promise<SyncOutcome> {
    try {
      // Senza un SW attivo `ready` non si risolve mai: dopo 3 s si ripiega sul REST.
      const reg = (await Promise.race([
        navigator.serviceWorker.ready,
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("sw-not-ready")), 3000),
        ),
      ])) as SyncRegistration;
      await reg.sync.register(OUTBOX_SYNC_TAG);
      return "scheduled";
    } catch {
      return "failed";
    }
  }
}
