import { MOCK_ROUTES, type StopBadgeColor } from "./routes";

export function formatNumberIt(value: number): string {
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export const ENTE_PROFILE = {
  initials: "IP",
  shortName: "InfoPoint",
  fullName: "InfoPoint Bari Vecchia",
  area: "Bari Vecchia",
  email: "infopoint@comune.it",
};

export interface EnteKpi {
  id: string;
  label: string;
  value: string;
  badge: string;
  icon: string;
  iconBg: string;
  iconColor: string;
  badgeBg: string;
  badgeColor: string;
}

export const ENTE_KPIS: EnteKpi[] = [
  {
    id: "players",
    label: "Giocatori oggi",
    value: "128",
    badge: "+12%",
    icon: "lucide:users",
    iconBg: "bg-[#e1f5f1]",
    iconColor: "text-secondary-darker",
    badgeBg: "bg-[#e1f7e4]",
    badgeColor: "text-[#248a4d]",
  },
  {
    id: "completed",
    label: "Percorsi completati",
    value: "342",
    badge: "+8%",
    icon: "lucide:flag",
    iconBg: "bg-[#ffe9dc]",
    iconColor: "text-primary-darker",
    badgeBg: "bg-[#e1f7e4]",
    badgeColor: "text-[#248a4d]",
  },
  {
    id: "points",
    label: "Punti medi",
    value: "486",
    badge: "+5%",
    icon: "lucide:star",
    iconBg: "bg-[#fff3cf]",
    iconColor: "text-[#c79500]",
    badgeBg: "bg-[#e1f7e4]",
    badgeColor: "text-[#248a4d]",
  },
  {
    id: "rating",
    label: "Valutazione",
    value: "4,8",
    badge: "326 voti",
    icon: "lucide:star",
    iconBg: "bg-[#ffe6e6]",
    iconColor: "text-[#d9534f]",
    badgeBg: "bg-[#e1f5f1]",
    badgeColor: "text-secondary-darker",
  },
];

export interface DailyPlaysPoint {
  day: string;
  plays: number;
}

export const WEEKLY_PLAYS: DailyPlaysPoint[] = [
  { day: "Lun", plays: 62 },
  { day: "Mar", plays: 94 },
  { day: "Mer", plays: 78 },
  { day: "Gio", plays: 132 },
  { day: "Ven", plays: 118 },
  { day: "Sab", plays: 162 },
  { day: "Dom", plays: 184 },
];

export interface LeaderboardEntry {
  rank: number;
  initial: string;
  name: string;
  points: number;
  avatarBg: string;
  highlighted?: boolean;
}

export const ENTE_LEADERBOARD: LeaderboardEntry[] = [
  {
    rank: 1,
    initial: "S",
    name: "Sofia",
    points: 1240,
    avatarBg: "bg-secondary",
    highlighted: true,
  },
  {
    rank: 2,
    initial: "G",
    name: "Giulia",
    points: 1105,
    avatarBg: "bg-[#ff6b6b]",
  },
  {
    rank: 3,
    initial: "D",
    name: "Davide",
    points: 980,
    avatarBg: "bg-[#9b7ce8]",
  },
  {
    rank: 4,
    initial: "E",
    name: "Elena",
    points: 820,
    avatarBg: "bg-primary",
  },
];

export interface EnteRouteSummary {
  id: number;
  title: string;
  status: "Pubblicato" | "Bozza";
  plays: number | null;
  completionRate: number | null;
  rating: number | null;
  iconBg: string;
  iconColor: string;
}

export const ENTE_ROUTES_SUMMARY: EnteRouteSummary[] = [
  {
    id: MOCK_ROUTES[0]?.id ?? 1,
    title: "Tracce di San Nicola",
    status: "Pubblicato",
    plays: 1204,
    completionRate: 72,
    rating: 4.8,
    iconBg: "bg-[#f5ebd2]",
    iconColor: "text-[#c49746]",
  },
  {
    id: MOCK_ROUTES[1]?.id ?? 2,
    title: "Il borgo murattiano",
    status: "Pubblicato",
    plays: 866,
    completionRate: 64,
    rating: 4.6,
    iconBg: "bg-[#f5ebd2]",
    iconColor: "text-[#c49746]",
  },
  {
    id: 3,
    title: "Bari a tavola",
    status: "Bozza",
    plays: null,
    completionRate: null,
    rating: null,
    iconBg: "bg-[#e1edf2]",
    iconColor: "text-[#6394ad]",
  },
];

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
  pinColor: StopBadgeColor;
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

export interface FinaleOption {
  id: string;
  label: string;
  icon: string;
}

export const FINALE_OPTIONS: FinaleOption[] = [
  { id: "forziere", label: "Forziere con puzzle", icon: "lucide:archive" },
  { id: "boss", label: "Quiz del boss", icon: "lucide:help-circle" },
  { id: "inventario", label: "Inventario a tappe", icon: "lucide:star" },
  { id: "combo", label: "Puzzle + boss", icon: "lucide:route" },
];

export interface EditableStop {
  id: number;
  name: string;
  challenge: ChallengeType;
  lat: number;
  lng: number;
  // Percent coordinates for the stylized SVG map fallback
  x: number;
  y: number;
  durationMinutes: number;
}

export const DEFAULT_BUILDER_STOPS: EditableStop[] = [
  {
    id: 1,
    name: "Piazza Mercantile",
    challenge: "Quiz lampo",
    lat: 41.1268,
    lng: 16.8726,
    x: 18,
    y: 78,
    durationMinutes: 15,
  },
  {
    id: 2,
    name: "Arco Basso",
    challenge: "Trova il dettaglio",
    lat: 41.1277,
    lng: 16.8686,
    x: 41,
    y: 59,
    durationMinutes: 20,
  },
  {
    id: 3,
    name: "Basilica di San Nicola",
    challenge: "Quiz lampo",
    lat: 41.1302,
    lng: 16.8703,
    x: 72,
    y: 44,
    durationMinutes: 20,
  },
  {
    id: 4,
    name: "Cattedrale",
    challenge: "Cronologia",
    lat: 41.1286,
    lng: 16.8687,
    x: 84,
    y: 28,
    durationMinutes: 15,
  },
  {
    id: 5,
    name: "Castello Svevo",
    challenge: "Foto ricordo",
    lat: 41.1282,
    lng: 16.8668,
    x: 91,
    y: 19,
    durationMinutes: 20,
  },
];

export interface QrPlacement {
  id: string;
  title: string;
  location: string;
  scans: number;
  code: string;
}

export const DEFAULT_QR_PLACEMENTS: QrPlacement[] = [
  {
    id: "banco",
    title: "Banco accoglienza",
    location: "Ingresso InfoPoint",
    scans: 946,
    code: "BARI-VECCHIA-7F3K",
  },
  {
    id: "vetrina",
    title: "Locandina vetrina",
    location: "Strada Vallisa",
    scans: 612,
    code: "BARI-VALLISA-2M9P",
  },
  {
    id: "brochure",
    title: "Brochure turistiche",
    location: "Distribuite in hotel",
    scans: 284,
    code: "BARI-HOTEL-8K4R",
  },
];

export interface QrBarPoint {
  day: string;
  scans: number;
  highlight?: boolean;
}

export const QR_WEEKLY_BARS: QrBarPoint[] = [
  { day: "Lun", scans: 26 },
  { day: "Mar", scans: 48 },
  { day: "Mer", scans: 36 },
  { day: "Gio", scans: 58 },
  { day: "Ven", scans: 50 },
  { day: "Sab", scans: 74, highlight: true },
  { day: "Dom", scans: 61 },
];
