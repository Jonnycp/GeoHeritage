import type { RoutePackage, RouteSummary } from "@geoheritage/types";

export type NearbyFilter = "all" | "new" | "friends";

/**
 * Interfaccia dell'Adapter: dominio e presentazione vedono solo
 * questa interfaccia, senza sapere se i dati arrivano da IndexedDB o dalle api.
 */
export interface IPoiRepository {
  getNearbyRoutes(lat: number, lng: number, radius: number, filter: NearbyFilter): Promise<RouteSummary[]>;
  getRouteSummary(routeId: string): Promise<RouteSummary | null>;
  getRoutePackage(routeId: string): Promise<RoutePackage | null>;
  getRoutesByIds(ids: string[]): Promise<RouteSummary[]>;
}
