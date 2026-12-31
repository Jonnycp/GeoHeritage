import type { EnteLookup } from "@geoheritage/types";
import { api } from "../../composition";
import { ApiError } from "../../data/api/RestApiClient";
import { codeFromQr, pendingEnte } from "./pendingEnte";

/** Valida il QR dell'ente lato server (`GET /api/ente/:qrCodeId`) e lo salva per la registrazione. */
export async function validateEnteQr(raw: string): Promise<boolean> {
  const code = codeFromQr(raw);
  if (code.length < 3) return false;
  try {
    const ente = await api.get<EnteLookup>(`/ente/${encodeURIComponent(code)}`);
    if (!ente.verified) return false;
    pendingEnte.set({ ...ente, code });
    return true;
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return false;
    throw e;
  }
}
