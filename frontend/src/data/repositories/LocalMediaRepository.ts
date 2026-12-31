import type { IndexedDbClient } from "../db/IndexedDbClient";
import type { LocalPhoto } from "../db/schema";
import { uuid } from "../../utils/crypto";

/**
 * Foto del diario e selfie: restano solo sul dispositivo (IndexedDB)
 */
export class LocalMediaRepository {
  private readonly db: IndexedDbClient;
  constructor(db: IndexedDbClient) {
    this.db = db;
  }
  async add(p: Omit<LocalPhoto, "id" | "createdAt" | "favorite"> & { favorite?: boolean }) {
    const photo: LocalPhoto = { favorite: false, ...p, id: uuid(), createdAt: Date.now() };
    await this.db.put("photos", photo);
    return photo;
  }
  byRun(runId: string) {
    return this.db.getAllFromIndex("photos", "byRun", runId);
  }
  all() {
    return this.db.getAll("photos");
  }
  async toggleFavorite(id: string) {
    const p = await this.db.get("photos", id);
    if (p) await this.db.put("photos", { ...p, favorite: !p.favorite });
  }
  remove(id: string) {
    return this.db.delete("photos", id);
  }
}
