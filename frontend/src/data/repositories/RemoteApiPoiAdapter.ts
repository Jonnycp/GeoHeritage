import type { RoutePackage, RouteSummary } from "@geoheritage/types";
import type { RestApiClient } from "../api/RestApiClient";
import type { IPoiRepository, NearbyFilter } from "./IPoiRepository";

/** Adapter verso le API REST */
export class RemoteApiPoiAdapter implements IPoiRepository {
  private readonly api: RestApiClient;
  constructor(api: RestApiClient) {
    this.api = api;
  }

  getNearbyRoutes(lat: number, lng: number, radius: number, filter: NearbyFilter) {
    return this.api.get<RouteSummary[]>(
      `/routes/nearby?lat=${lat}&lng=${lng}&radius=${Math.round(radius)}&filter=${filter}`,
    );
  }
  getRouteSummary(routeId: string) {
    return this.api.get<RouteSummary>(`/routes/${encodeURIComponent(routeId)}`);
  }
  getRoutePackage(routeId: string) {
    return this.api.get<RoutePackage>(`/routes/${encodeURIComponent(routeId)}/package`);
  }
  getRoutesByIds(ids: string[]) {
    return ids.length
      ? this.api.get<RouteSummary[]>(`/routes?ids=${ids.map(encodeURIComponent).join(",")}`)
      : Promise.resolve([]);
  }
}
