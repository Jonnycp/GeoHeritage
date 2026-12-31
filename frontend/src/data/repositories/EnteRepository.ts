import type {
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
  updateQr(
    id: string,
    patch: { label?: string; placement?: string; isPrimary?: boolean },
  ) {
    return this.api.patch<EnteQrCode>(
      `/ente/qrcodes/${encodeURIComponent(id)}`,
      patch,
    );
  }
  deleteQr(id: string) {
    return this.api.delete<void>(`/ente/qrcodes/${encodeURIComponent(id)}`);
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
