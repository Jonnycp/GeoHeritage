import type { AuthSession, Me } from "@geoheritage/types";
import type { RestApiClient } from "../../data/api/RestApiClient";
import type { IndexedDbClient } from "../../data/db/IndexedDbClient";

export type AuthState =
  | { status: "loading" }
  | { status: "anonymous" }
  | { status: "authenticated"; session: AuthSession };

export interface PlayerSignupData {
  nickname: string;
  enteCode: string;
}
export interface EnteSignupData {
  name: string;
  city: string;
  address: string;
  vatNumber: string;
  phone?: string;
  website?: string;
}

/** Sessione dell'utente (giocatore o ente), mantenuta in IndexedDB per l'uso offline */
export class AuthStore {
  private state: AuthState = { status: "loading" };
  private listeners = new Set<() => void>();
  private readonly api: RestApiClient;
  private readonly db: IndexedDbClient;

  constructor(api: RestApiClient, db: IndexedDbClient) {
    this.api = api;
    this.db = db;
    api.setUnauthorizedHandler(() => {
      if (this.state.status === "authenticated") void this.clear();
    });
  }

  async load() {
    const session = await this.db.kvGet<AuthSession>("session");
    this.setSession(session ?? null);
  }

  requestOtp(email: string, signup?: { nickname?: string }) {
    return this.api.post<{ ok: true }>("/auth/otp/request", {
      email,
      ...(signup ? { signup } : {}),
    });
  }

  async verify(
    email: string,
    code: string,
    extra: { player?: PlayerSignupData; ente?: EnteSignupData } = {},
  ) {
    const session = await this.api.post<AuthSession>("/auth/otp/verify", {
      email,
      code,
      ...extra,
    });
    await this.db.kvSet("session", session);
    this.setSession(session);
    return session;
  }

  /** Aggiorna i dati dell'utente dal server quando c'è rete */
  async refreshMe() {
    if (this.state.status !== "authenticated") return;
    try {
      const user = await this.api.get<Me>("/auth/me");
      const session = { ...this.state.session, user };
      await this.db.kvSet("session", session);
      this.setSession(session);
    } catch {
      /* offline */
    }
  }

  /** Rilegge la sessione da IndexedDB (dopo una sync) */
  async reload() {
    const session = await this.db.kvGet<AuthSession>("session");
    if (session) this.setSession(session);
  }

  async logout() {
    try {
      await this.api.post("/auth/logout");
    } catch {
      /* offline: la sessione viene comunque rimossa dal dispositivo */
    }
    await this.clear();
  }

  private async clear() {
    await this.db.kvDelete("session");
    this.setSession(null);
  }

  private setSession(session: AuthSession | null) {
    this.api.setToken(session?.token ?? null);
    this.state = session
      ? { status: "authenticated", session }
      : { status: "anonymous" };
    for (const l of this.listeners) l();
  }

  get user(): Me | null {
    return this.state.status === "authenticated" ? this.state.session.user : null;
  }

  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  };
  getSnapshot = () => this.state;
}
