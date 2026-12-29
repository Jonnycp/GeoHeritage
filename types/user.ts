export interface PublicUser {
  id: string;
  nickname: string;
  userImageUrl?: string;
  level: number;
}

export type SyncItemType = "stage" | "quiz" | "photo";
export type SyncItemStatus = "pending" | "syncing" | "synced";

export interface PendingSyncItem {
  id: string | number;
  type: SyncItemType;
  title: string;
  subtitle: string;
  status?: SyncItemStatus;
}
