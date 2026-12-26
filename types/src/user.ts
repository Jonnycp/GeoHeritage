export type UserRole = "player" | "ente" | "admin";

/** Stato di validazione di un ente: approvato a mano dagli admin (script). */
export type EnteStatus = "pending" | "approved" | "rejected";

export interface EnteProfile {
  /** Nome pubblico dell'InfoPoint (es. "InfoPoint Bari Vecchia"). */
  name: string;
  city: string;
  address: string;
  /** Partita IVA o codice fiscale, controllati dagli admin. */
  vatNumber: string;
  phone?: string;
  website?: string;
  status: EnteStatus;
  rejectionReason?: string;
}

export interface PublicUser {
  id: string;
  nickname: string;
  avatarSeed: string;
  level: number;
}

export interface Me extends PublicUser {
  email: string;
  role: UserRole;
  xp: number;
  xpForNextLevel: number;
  xpLevelStart: number;
  totalPoints: number;
  /** Ente con cui il giocatore si è registrato (QR scansionato). */
  homeEnte?: { id: string; name: string; avatarSeed: string };
  ente?: EnteProfile;
  createdAt: string;
}

export interface AuthSession {
  token: string;
  /** Chiave per l'HMAC del payload di sincronizzazione (integrità). */
  syncKey: string;
  user: Me;
}
