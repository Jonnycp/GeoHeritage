import type { StopColor } from "@geoheritage/types";

export function formatNumberIt(value: number): string {
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export type ChallengeType =
  | "Quiz lampo"
  | "Trova il dettaglio"
  | "Cronologia"
  | "Foto ricordo";

export interface ChallengeMeta {
  label: ChallengeType;
  icon: string;
  badgeBg: string;
  badgeColor: string;
  pinColor: StopColor;
}

export const CHALLENGE_META: Record<ChallengeType, ChallengeMeta> = {
  "Quiz lampo": {
    label: "Quiz lampo",
    icon: "lucide:help-circle",
    badgeBg: "bg-[#e1f5f1]",
    badgeColor: "text-secondary-darker",
    pinColor: "secondary",
  },
  "Trova il dettaglio": {
    label: "Trova il dettaglio",
    icon: "lucide:camera",
    badgeBg: "bg-[#ffece0]",
    badgeColor: "text-primary-darker",
    pinColor: "primary",
  },
  Cronologia: {
    label: "Cronologia",
    icon: "lucide:clock",
    badgeBg: "bg-[#eee8ff]",
    badgeColor: "text-[#7053c8]",
    pinColor: "coral",
  },
  "Foto ricordo": {
    label: "Foto ricordo",
    icon: "lucide:camera",
    badgeBg: "bg-[#ffe8ea]",
    badgeColor: "text-[#d9535f]",
    pinColor: "navy",
  },
};

export interface EditableStop {
  id: number;
  name: string;
  challenge: ChallengeType;
  lat: number;
  lng: number;
  x: number;
  y: number;
  durationMinutes: number;
}
