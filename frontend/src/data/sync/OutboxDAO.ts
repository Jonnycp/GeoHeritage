import type { OutboxItem } from "@geoheritage/types";
import { openGeoHeritageDb } from "../db/schema";

/** DAO della Outbox Queue persistente (IndexedDB). */
export const OutboxDAO = {
  async enqueue(item: Omit<OutboxItem, "seq" | "status" | "attempts">) {
    const db = await openGeoHeritageDb();
    const seq = Date.now() * 1000 + Math.floor(Math.random() * 1000);
    await db.put("outbox", { ...item, seq, status: "pending", attempts: 0 });
  },
  /** Elementi da inviare in ordine FIFO. */
  async pending(limit = 50) {
    const db = await openGeoHeritageDb();
    const all = await db.getAllFromIndex("outbox", "bySeq");
    return all.filter((i) => i.status === "pending" || i.status === "syncing").slice(0, limit);
  },
  async all() {
    const db = await openGeoHeritageDb();
    return db.getAllFromIndex("outbox", "bySeq");
  },
  async setStatus(ids: string[], status: OutboxItem["status"], error?: string) {
    const db = await openGeoHeritageDb();
    const tx = db.transaction("outbox", "readwrite");
    for (const id of ids) {
      const item = await tx.store.get(id);
      if (item) {
        await tx.store.put({
          ...item,
          status,
          attempts: item.attempts + (status === "syncing" ? 1 : 0),
          ...(error ? { error } : {}),
        });
      }
    }
    await tx.done;
  },
  async remove(ids: string[]) {
    const db = await openGeoHeritageDb();
    const tx = db.transaction("outbox", "readwrite");
    await Promise.all([...ids.map((id) => tx.store.delete(id)), tx.done]);
  },
  async clearRejected() {
    const db = await openGeoHeritageDb();
    const all = await db.getAll("outbox");
    await this.remove(all.filter((i) => i.status === "rejected").map((i) => i.id));
  },
  async clearAll() {
    const db = await openGeoHeritageDb();
    await db.clear("outbox");
  },
};
