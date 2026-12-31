import type { ISyncStrategy, SyncOutcome } from "../ISyncStrategy";

/**
 * Offline: le mutazioni restano nella Outbox Queue in IndexedDB
 */
export class DeferredLocalQueueStrategy implements ISyncStrategy {
  readonly name = "deferred-local-queue";
  async synchronize(): Promise<SyncOutcome> {
    return "queued";
  }
}
