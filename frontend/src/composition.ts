/**
 * Composition root: qui si istanziano le classi concrete e si collegano
 * tra loro
 */
import { AuthStore } from "./core/auth/AuthStore";
import type { ChallengeFactory } from "./core/challenges/ChallengeFactory";
import { HeritageChallengeFactory } from "./core/challenges/HeritageChallengeFactory";
import { AppConfigManager } from "./core/config/AppConfigManager";
import { MultimodalFeedbackController } from "./core/feedback/MultimodalFeedbackController";
import { GameService } from "./core/game/GameService";
import { GeolocationTracker } from "./core/geo/GeolocationTracker";
import { FavoritesStore } from "./core/settings/FavoritesStore";
import { SettingsStore } from "./core/settings/SettingsStore";
import { SyncManager } from "./core/sync/SyncManager";
import { RestApiClient } from "./data/api/RestApiClient";
import { IndexedDbClient } from "./data/db/IndexedDbClient";
import { OfflinePackService } from "./data/offline/OfflinePackService";
import { EnteRepository } from "./data/repositories/EnteRepository";
import { IndexedDbPoiAdapter } from "./data/repositories/IndexedDbPoiAdapter";
import { LocalMediaRepository } from "./data/repositories/LocalMediaRepository";
import { PoiRepository } from "./data/repositories/PoiRepository";
import { RemoteApiPoiAdapter } from "./data/repositories/RemoteApiPoiAdapter";
import { SocialRepository } from "./data/repositories/SocialRepository";

export const config = AppConfigManager.getInstance();
export const db = new IndexedDbClient();
export const api = new RestApiClient(() => config.apiBaseUrl);

export const poiRepository = new PoiRepository(
  new IndexedDbPoiAdapter(db),
  new RemoteApiPoiAdapter(api),
);
export const offlinePacks = new OfflinePackService(poiRepository, () => ({
  styleUrl: config.map.styleUrl,
  offlineZoom: config.map.offlineZoom,
  apiBaseUrl: config.apiBaseUrl,
}));
export const socialRepository = new SocialRepository(api, db);
export const enteRepository = new EnteRepository(api);
export const localMedia = new LocalMediaRepository(db);

export const auth = new AuthStore(api, db);
export const settings = new SettingsStore();
export const favoriteRoutes = new FavoritesStore("geoheritage:favorite-routes");
export const favoriteCards = new FavoritesStore("geoheritage:favorite-cards");
export const syncManager = new SyncManager();
export const tracker = new GeolocationTracker();
export const feedback = new MultimodalFeedbackController(() => ({
  vibration: settings.get().vibrationOnArrival,
  sound: settings.get().soundsAndMusic,
}));
export const game = new GameService(db, syncManager, tracker);
export const challengeFactory: ChallengeFactory = new HeritageChallengeFactory();

let bootstrapped = false;

/** Avvio: configurazione remota, sessione da IndexedDB e Sync Manager */
export async function bootstrap() {
  if (bootstrapped) return;
  bootstrapped = true;
  void config.refresh();
  await auth.load();
  syncManager.start(() => {
    void auth.reload();
  });
}
