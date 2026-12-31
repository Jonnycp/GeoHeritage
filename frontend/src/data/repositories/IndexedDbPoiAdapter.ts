import type { RoutePackage, RouteSummary } from "@geoheritage/types";
import { haversineMeters } from "../../utils/geo";
import type { IndexedDbClient } from "../db/IndexedDbClient";
import type { IPoiRepository, NearbyFilter } from "./IPoiRepository";

/** Adapter verso IndexedDB */
export class IndexedDbPoiAdapter implements IPoiRepository {
  private readonly db: IndexedDbClient;
  constructor(db: IndexedDbClient) {
    this.db = db;
  }

  async getNearbyRoutes(
    lat: number,
    lng: number,
    radius: number,
    filter: NearbyFilter,
  ): Promise<RouteSummary[]> {
    const all = await this.db.getAll("summaries");
    const monthAgo = Date.now() - 30 * 24 * 3600 * 1000;
    return all
      .map((r) => ({
        ...r,
        distanceMeters:
          r.stops.length > 0
            ? Math.round(Math.min(...r.stops.map((s) => haversineMeters({ lat, lng }, s))))
            : Number.POSITIVE_INFINITY,
      }))
      .filter((r) => r.distanceMeters <= radius)
      .filter((r) => filter !== "new" || (r.publishedAt && Date.parse(r.publishedAt) > monthAgo))
      .sort((a, b) => a.distanceMeters - b.distanceMeters);
  }

  async getRouteSummary(routeId: string) {
    return (await this.db.get("summaries", routeId)) ?? null;
  }

  async getRoutePackage(routeId: string) {
    return (await this.db.get("packages", routeId)) ?? null;
  }

  async getRoutesByIds(ids: string[]) {
    const rows = await Promise.all(ids.map((id) => this.db.get("summaries", id)));
    return rows.filter((r): r is RouteSummary & { cachedAt: number } => Boolean(r));
  }
  
  async saveSummaries(routes: RouteSummary[]) {
    await this.db.putMany("summaries", routes.map((r) => ({ ...r, cachedAt: Date.now() })));
  }
  async savePackage(pkg: RoutePackage) {
    await this.db.put("packages", { ...pkg, downloadedAt: Date.now() });
  }
  async deletePackage(id: string) {
    await this.db.delete("packages", id);
  }
  async listPackages() {
    return this.db.getAll("packages");
  }
}
