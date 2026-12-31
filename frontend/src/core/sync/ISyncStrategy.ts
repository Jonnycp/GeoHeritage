export type SyncOutcome = "queued" | "scheduled" | "synced" | "failed";

/** Strategy: famiglia di algoritmi di sincronizzazione */
export interface ISyncStrategy {
  readonly name: string;
  synchronize(): Promise<SyncOutcome>;
}
