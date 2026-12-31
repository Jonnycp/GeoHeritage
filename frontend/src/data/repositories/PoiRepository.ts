import type { RoutePackage, RouteSummary } from "@geoheritage/types";
import { ApiError } from "../api/RestApiClient";
import type { IndexedDbPoiAdapter } from "./IndexedDbPoiAdapter";
import type { IPoiRepository, NearbyFilter } from "./IPoiRepository";
import type { RemoteApiPoiAdapter } from "./RemoteApiPoiAdapter";

/**
 * Repository Pattern: instrada letture 
 * - verso il backend quando c'è rete
 * - verso IndexedDB quando offline
 */
export class PoiRepository implements IPoiRepository {
  private readonly local: IndexedDbPoiAdapter;
  private readonly remote: RemoteApiPoiAdapter;
  private readonly isOnline: () => boolean;

  constructor(
    local: IndexedDbPoiAdapter,
    remote: RemoteApiPoiAdapter,
    isOnline: () => boolean = () => navigator.onLine,
  ) {
    this.local = local;
    this.remote = remote;
    this.isOnline = isOnline;
  }

  private async withFallback<T>(
    remote: () => Promise<T>,
    local: () => Promise<T>,
    save?: (v: T) => Promise<void>,
  ) {
    if (!this.isOnline()) return local();
    try {
      const v = await remote();
      if (save) await save(v).catch(() => undefined);
      return v;
    } catch (e) {
      if (e instanceof ApiError && !e.isNetwork) throw e;
      return local();
    }
  }

  getNearbyRoutes(lat: number, lng: number, radius: number, filter: NearbyFilter) {
    return this.withFallback(
      () => this.remote.getNearbyRoutes(lat, lng, radius, filter),
      () => this.local.getNearbyRoutes(lat, lng, radius, filter),
      (v) => this.local.saveSummaries(v),
    );
  }

  getRouteSummary(routeId: string) {
    return this.withFallback<RouteSummary | null>(
      () => this.remote.getRouteSummary(routeId),
      () => this.local.getRouteSummary(routeId),
      async (v) => {
        if (v) await this.local.saveSummaries([v]);
      },
    );
  }

  getRoutesByIds(ids: string[]) {
    return this.withFallback(
      () => this.remote.getRoutesByIds(ids),
      () => this.local.getRoutesByIds(ids),
      (v) => this.local.saveSummaries(v),
    );
  }

  async getRoutePackage(routeId: string): Promise<RoutePackage | null> {
    // si usa solo pacchetto scaricato, non remoto
    return (await this.local.getRoutePackage(routeId)) ?? null;
  }

  // Scarica pacchetto remoto e salva in IndexedDB (pacchetto + summary)
  async downloadPackage(routeId: string) {
    const pkg = await this.remote.getRoutePackage(routeId);
    await this.local.savePackage(pkg);
    await this.local.saveSummaries([
      {
        ...pkg,
        stops: pkg.stops.map(({ id, order, name, shortName, lat, lng, color, landmarkType }) => ({
          id,
          order,
          name,
          shortName,
          lat,
          lng,
          color,
          landmarkType,
        })),
      },
    ]);
    return pkg;
  }

  deletePackage(routeId: string) {
    return this.local.deletePackage(routeId);
  }
  listPackages() {
    return this.local.listPackages();
  }
}
