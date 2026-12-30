import type {
  CollectedCard,
  DiaryEntry,
  Friend,
  FriendRequest,
  LeaderboardEntry,
  ProfileStats,
} from "@geoheritage/types";
import { CachedApiRepository } from "./CachedApiRepository";

/** Profilo, carte, diario, classifica e amici. */
export class SocialRepository extends CachedApiRepository {
  profile() {
    return this.cachedGet<ProfileStats>("/me/profile");
  }
  cards() {
    return this.cachedGet<CollectedCard[]>("/me/cards");
  }
  diary() {
    return this.cachedGet<DiaryEntry[]>("/me/diary");
  }
  leaderboard(period: "week" | "all", scope: "all" | "friends") {
    return this.cachedGet<LeaderboardEntry[]>(
      `/leaderboard?period=${period}&scope=${scope}`,
    );
  }
  friends() {
    return this.cachedGet<Friend[]>("/friends");
  }
  requests() {
    return this.cachedGet<FriendRequest[]>("/friends/requests");
  }
  sendRequest(nickname: string) {
    return this.api.post<{ ok: true }>("/friends/requests", { nickname });
  }
  answerRequest(id: string, action: "accept" | "decline") {
    return this.api.post<{ ok: true }>(
      `/friends/requests/${encodeURIComponent(id)}/${action}`,
    );
  }
}
