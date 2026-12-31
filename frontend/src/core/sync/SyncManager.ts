import type { OutboxItem } from "@geoheritage/types";
import { OutboxDAO } from "../../data/sync/OutboxDAO";
import { AppConfigManager } from "../config/AppConfigManager";
import { SyncContext } from "./SyncContext";
import type { SyncOutcome } from "./ISyncStrategy";
import { BackgroundSyncStrategy } from "./strategies/BackgroundSyncStrategy";
import { DeferredLocalQueueStrategy } from "./strategies/DeferredLocalQueueStrategy";
import { ImmediateRestSyncStrategy } from "./strategies/ImmediateRestSyncStrategy";

export interface SyncSnapshot {
  online: boolean;
  syncing: boolean;
  items: OutboxItem[];
  strategy: string;
  lastOutcome: SyncOutcome | null;
}

/**
 * Sync Manager: monitora la connettività e sceglie la strategia giusta
 * - offline -> coda locale; 
 * - online + Background Sync -> deferred local queue; 
 * - altrimenti REST immediato.
 */
export class SyncManager {
  private readonly ctx = new SyncContext(new DeferredLocalQueueStrategy());
  private readonly deferred = new DeferredLocalQueueStrategy();
  private readonly background = new BackgroundSyncStrategy();
  private readonly immediate = new ImmediateRestSyncStrategy();
  private listeners = new Set<() => void>();
  private snapshot: SyncSnapshot = {
    online: navigator.onLine,
    syncing: false,
    items: [],
    strategy: "deferred-local-queue",
    lastOutcome: null,
  };
  private timer: number | null = null;
  private watchdog: number | null = null;
  private onSynced: (() => void) | null = null;

  start(onSynced?: () => void) {
    this.onSynced = onSynced ?? null;
    window.addEventListener("online", this.handleConnectivity);
    window.addEventListener("offline", this.handleConnectivity);
    document.addEventListener("visibilitychange", this.handleVisibility);
    navigator.serviceWorker?.addEventListener("message", this.handleSwMessage);
    this.timer = window.setInterval(
      () => void this.trigger(),
      AppConfigManager.getInstance().sync.retryIntervalMs,
    );
    this.handleConnectivity();
  }

  stop() {
    window.removeEventListener("online", this.handleConnectivity);
    window.removeEventListener("offline", this.handleConnectivity);
    document.removeEventListener("visibilitychange", this.handleVisibility);
    navigator.serviceWorker?.removeEventListener("message", this.handleSwMessage);
    if (this.timer) window.clearInterval(this.timer);
    if (this.watchdog) window.clearTimeout(this.watchdog);
    this.timer = null;
    this.watchdog = null;
  }

  private handleConnectivity = () => {
    this.selectStrategy();
    void this.trigger();
  };

  private handleVisibility = () => {
    if (document.visibilityState === "visible") void this.trigger();
  };

  private handleSwMessage = (e: MessageEvent<{ type?: string }>) => {
    if (e.data?.type === "OUTBOX_SYNCED") {
      void this.refresh().then(() => this.onSynced?.());
    }
  };

  private selectStrategy() {
    if (!navigator.onLine) this.ctx.setStrategy(this.deferred);
    else if (BackgroundSyncStrategy.isSupported()) this.ctx.setStrategy(this.background);
    else this.ctx.setStrategy(this.immediate);
    this.set({ online: navigator.onLine, strategy: this.ctx.current.name });
  }

  /** Chiamato dopo ogni mutazione locale e al ritorno della rete. */
  async trigger(): Promise<SyncOutcome> {
    this.selectStrategy();
    await this.refresh();
    if (!this.snapshot.items.some((i) => i.status === "pending" || i.status === "syncing")) {
      return "synced";
    }
    this.set({ syncing: this.ctx.current !== this.deferred });
    let outcome = await this.ctx.synchronize();
    // Background Sync non disponibile in pratica (SW non attivo): fallback REST immediato.
    if (outcome === "failed" && this.ctx.current === this.background) {
      outcome = await this.immediate.synchronize();
    }
    // Rete di sicurezza: se il SW non ha svuotato la coda entro 10 s, ci pensa la pagina.
    if (outcome === "scheduled") this.scheduleWatchdog();
    this.set({ syncing: false, lastOutcome: outcome });
    await this.refresh();
    if (outcome === "synced") this.onSynced?.();
    return outcome;
  }

  private scheduleWatchdog() {
    if (this.watchdog) window.clearTimeout(this.watchdog);
    this.watchdog = window.setTimeout(async () => {
      this.watchdog = null;
      await this.refresh();
      if (navigator.onLine && this.snapshot.items.some((i) => i.status === "pending")) {
        await this.syncNow();
      }
    }, 10_000);
  }

  /** Sincronizzazione manuale dal pulsante "Sincronizza ora". */
  async syncNow() {
    if (!navigator.onLine) return "queued" as const;
    this.set({ syncing: true });
    const outcome = await this.immediate.synchronize();
    this.set({ syncing: false, lastOutcome: outcome });
    await this.refresh();
    this.onSynced?.();
    return outcome;
  }

  async refresh() {
    this.set({ items: await OutboxDAO.all() });
  }

  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  };
  getSnapshot = () => this.snapshot;

  private set(patch: Partial<SyncSnapshot>) {
    this.snapshot = { ...this.snapshot, ...patch };
    for (const l of this.listeners) l();
  }
}
