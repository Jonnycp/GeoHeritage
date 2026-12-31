import type { AuthSession, SyncRequest, SyncResponse } from "@geoheritage/types";
import { openGeoHeritageDb } from "../db/schema";
import { hmacHex } from "../../utils/crypto";
import { OutboxDAO } from "./OutboxDAO";

export type FlushResult =
  | { ok: true; sent: number; rejected: number; response: SyncResponse | null }
  | { ok: false; reason: "offline" | "unauthorized" | "error"; message?: string };

/**
 * Svuota la Outbox in ordine FIFO:
 * - firma il lotto (HMAC), 
 * - lo invia a POST /api/sync
 * - alla conferma, rimuove gli elementi dalla coda
 */
export async function flushOutbox(apiBase: string, maxBatch = 50): Promise<FlushResult> {
  // Web Locks: pagina e Service Worker non svuotano mai la coda in contemporanea.
  if (typeof navigator !== "undefined" && "locks" in navigator) {
    return navigator.locks.request("gh-outbox-flush", () => flushLocked(apiBase, maxBatch));
  }
  return flushLocked(apiBase, maxBatch);
}

async function flushLocked(apiBase: string, maxBatch: number): Promise<FlushResult> {
  const db = await openGeoHeritageDb();
  const session = (await db.get("kv", "session")) as AuthSession | undefined;
  if (!session) return { ok: false, reason: "unauthorized" };
  let deviceId = (await db.get("kv", "deviceId")) as string | undefined;
  if (!deviceId) {
    deviceId = crypto.randomUUID();
    await db.put("kv", deviceId, "deviceId");
  }
  let sent = 0;
  let rejected = 0;
  let last: SyncResponse | null = null;
  while(true) {
    const batch = await OutboxDAO.pending(maxBatch);
    if (!batch.length) break;
    const events = batch.map((i) => i.event);
    const body: SyncRequest = {
      deviceId,
      events,
      signature: await hmacHex(session.syncKey, JSON.stringify(events)),
    };
    await OutboxDAO.setStatus(batch.map((i) => i.id), "syncing");
    let res: Response;
    try {
      res = await fetch(`${apiBase}/sync`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${session.token}`,
        },
        body: JSON.stringify(body),
      });
    } catch {
      await OutboxDAO.setStatus(batch.map((i) => i.id), "pending");
      return { ok: false, reason: "offline" };
    }
    if (res.status === 401) {
      await OutboxDAO.setStatus(batch.map((i) => i.id), "pending");
      return { ok: false, reason: "unauthorized" };
    }
    if (!res.ok) {
      await OutboxDAO.setStatus(batch.map((i) => i.id), "pending");
      const err = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
      return {
        ok: false,
        reason: "error",
        ...(err?.error?.message ? { message: err.error.message } : {}),
      };
    }
    const data = (await res.json()) as SyncResponse;
    last = data;
    const done = data.results.filter((r) => r.status !== "rejected").map((r) => r.id);
    await OutboxDAO.remove(done);
    for (const r of data.results) {
      if (r.status === "rejected") await OutboxDAO.setStatus([r.id], "rejected", r.reason);
    }
    sent += done.length;
    rejected += data.results.length - done.length;
    await applyServerState(data);
  }
  await db.put("kv", Date.now(), "lastSyncAt");
  return { ok: true, sent, rejected, response: last };
}

/** Merge stato locale con quello db Mongo */
async function applyServerState(data: SyncResponse) {
  const db = await openGeoHeritageDb();
  for (const s of data.runs) {
    const run = await db.get("runs", s.runId);
    if (!run) continue;
    await db.put("runs", {
      ...run,
      confirmed: {
        points: s.points,
        completedStopIds: s.completedStopIds,
        ...(s.rank ? { rank: s.rank } : {}),
      },
    });
  }
  const session = (await db.get("kv", "session")) as AuthSession | undefined;
  if (session) {
    await db.put(
      "kv",
      {
        ...session,
        user: {
          ...session.user,
          totalPoints: data.totals.totalPoints,
          xp: data.totals.xp,
          level: data.totals.level,
        },
      },
      "session",
    );
  }
}
