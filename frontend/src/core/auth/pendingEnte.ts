import type { EnteLookup } from "@geoheritage/types";

const KEY = "gh:pending-ente";

export interface PendingEnte extends EnteLookup {
  code: string;
}

/** Estrae il codice ente da un QR */
export function codeFromQr(raw: string) {
  const text = raw.trim();
  const m = text.match(/\/join\/([A-Za-z0-9-]+)/);
  return (m ? (m[1] ?? text) : text).toUpperCase();
}

export const pendingEnte = {
  get(): PendingEnte | null {
    try {
      return JSON.parse(sessionStorage.getItem(KEY) ?? "null") as PendingEnte | null;
    } catch {
      return null;
    }
  },
  set(e: PendingEnte) {
    sessionStorage.setItem(KEY, JSON.stringify(e));
  },
  clear() {
    sessionStorage.removeItem(KEY);
  },
};
