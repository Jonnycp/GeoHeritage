import type { ISyncStrategy, SyncOutcome } from "./ISyncStrategy";

/** Context dello Strategy: delega synchronize() alla strategia attiva, sostituibile a runtime. */
export class SyncContext {
  private strategy: ISyncStrategy;
  constructor(initial: ISyncStrategy) {
    this.strategy = initial;
  }
  setStrategy(strategy: ISyncStrategy) {
    this.strategy = strategy;
  }
  get current() {
    return this.strategy;
  }
  synchronize(): Promise<SyncOutcome> {
    return this.strategy.synchronize();
  }
}
