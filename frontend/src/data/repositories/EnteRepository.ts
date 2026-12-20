import type {
  AuthSession,
  EnteDashboard,
  EntePlayerRow,
  EnteQrCode,
  EnteQrStats,
  EnteRouteDraft,
  EnteRouteRow,
  RoutePackage,
} from "@geoheritage/types";
import type { RestApiClient } from "../api/RestApiClient";

export class EnteRepository {
  private readonly api: RestApiClient;

  constructor(api: RestApiClient) {
    this.api = api;
  }

  requestOtp(email: string, signup?: { nickname?: string }) {
    return this.api.post<{ ok: true }>("/auth/otp/request", {
      email,
      ...(signup ? { signup } : {}),
    });
  }
  verifyOtp(
    email: string,
    code: string,
    ente?: {
      name: string;
      city: string;
      address: string;
      vatNumber: string;
      phone?: string;
      website?: string;
    },
  ) {
    return this.api.post<AuthSession>("/auth/otp/verify", {
      email,
      code,
      ...(ente ? { ente } : {}),
    });
  }
  logout() {
    return this.api.post<void>("/auth/logout").finally(() => this.api.setToken(null));
  }
  status() {
    return this.api.get<{ status: string; rejectionReason?: string }>("/ente/status");
  }
  dashboard() {
    return this.api.get<EnteDashboard>("/ente/dashboard");
  }
  routes() {
    return this.api.get<EnteRouteRow[]>("/ente/routes");
  }
  route(id: string) {
    return this.api.get<EnteRouteDraft>(`/ente/routes/${encodeURIComponent(id)}`);
  }
  createRoute(draft: EnteRouteDraft) {
    return this.api.post<EnteRouteDraft>("/ente/routes", draft);
  }
  saveRoute(id: string, draft: EnteRouteDraft) {
    return this.api.put<EnteRouteDraft>(
      `/ente/routes/${encodeURIComponent(id)}`,
      draft,
    );
  }
  deleteRoute(id: string) {
    return this.api.delete<void>(`/ente/routes/${encodeURIComponent(id)}`);
  }
  publish(id: string, publish: boolean) {
    return this.api.post<EnteRouteDraft>(
      `/ente/routes/${encodeURIComponent(id)}/publish`,
      { publish },
    );
  }
  preview(id: string) {
    return this.api.get<RoutePackage>(
      `/ente/routes/${encodeURIComponent(id)}/preview`,
    );
  }
  qrCodes() {
    return this.api.get<EnteQrCode[]>("/ente/qrcodes");
  }
  qrStats() {
    return this.api.get<EnteQrStats>("/ente/qrcodes/stats");
  }
  createQr(label: string, placement: string) {
    return this.api.post<EnteQrCode>("/ente/qrcodes", { label, placement });
  }
  updateQr(id: string, patch: { label?: string; placement?: string }) {
    return this.api.patch<EnteQrCode>(
      `/ente/qrcodes/${encodeURIComponent(id)}`,
      patch,
    );
  }
  players() {
    return this.api.get<EntePlayerRow[]>("/ente/players");
  }
  async uploadMedia(file: File) {
    const form = new FormData();
    form.append("file", file);
    return this.api.request<{ url: string }>("POST", "/ente/media", form);
  }
}
