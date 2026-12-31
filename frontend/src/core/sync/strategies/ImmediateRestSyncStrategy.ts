import { flushOutbox } from "../../../data/sync/flushOutbox";
import { AppConfigManager } from "../../config/AppConfigManager";
import type { ISyncStrategy, SyncOutcome } from "../ISyncStrategy";

/**
 * iOS: Fallback senza Background Sync API o sincronizzazione manuale:
 * la pagina svuota subito la coda chiamando l'endpoint REST.
 */
export class ImmediateRestSyncStrategy implements ISyncStrategy {
  readonly name = "immediate-rest";
  async synchronize(): Promise<SyncOutcome> {
    const cfg = AppConfigManager.getInstance();
    const r = await flushOutbox(cfg.apiBaseUrl, cfg.sync.maxBatch);
    return r.ok ? "synced" : "failed";
  }
}
