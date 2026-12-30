import type { CollectedCard } from "@geoheritage/types";

export interface RouteCollectionSummary {
  id: string;
  label: string;
  unlockedCount: number;
  totalCount: number;
}

export const MOCK_ROUTES: RouteCollectionSummary[] = [
  { id: "san-nicola", label: "San Nicola", unlockedCount: 3, totalCount: 5 },
  { id: "bari-tavola", label: "Bari a tavola", unlockedCount: 3, totalCount: 6 },
  { id: "il-borgo", label: "Il borgo", unlockedCount: 0, totalCount: 5 },
];

export const MOCK_CARDS: CollectedCard[] = [
  {
    id: "basilica",
    routeId: "san-nicola",
    routeTitle: "San Nicola",
    stopId: "stop-basilica",
    title: "Basilica di San Nicola",
    landmarkType: "basilica",
    collectedAt: "2026-12-26T08:30:00.000Z",
    rarityPercent: 42,
    favorite: false,
    locked: false,
  },
  {
    id: "arco-basso",
    routeId: "san-nicola",
    routeTitle: "San Nicola",
    stopId: "stop-arco-basso",
    title: "Arco Basso",
    landmarkType: "arch",
    collectedAt: "2026-12-24T15:10:00.000Z",
    rarityPercent: 8,
    favorite: true,
    locked: false,
  },
  {
    id: "piazza-mercantile",
    routeId: "san-nicola",
    routeTitle: "San Nicola",
    stopId: "stop-piazza-mercantile",
    title: "Piazza Mercantile",
    landmarkType: "square",
    collectedAt: "2026-12-20T11:45:00.000Z",
    rarityPercent: 27,
    favorite: false,
    locked: false,
  },
  {
    id: "cattedrale",
    routeId: "san-nicola",
    routeTitle: "San Nicola",
    stopId: "stop-cattedrale",
    title: "Cattedrale di San Sabino",
    landmarkType: "cathedral",
    rarityPercent: 35,
    favorite: false,
    locked: true,
  },
  {
    id: "focaccia-barese",
    routeId: "bari-tavola",
    routeTitle: "Bari a tavola",
    stopId: "stop-panificio-fiore",
    title: "Panificio Fiore",
    landmarkType: "focaccia",
    collectedAt: "2026-12-18T12:20:00.000Z",
    rarityPercent: 19,
    favorite: true,
    locked: false,
  },
  {
    id: "orecchiette",
    routeId: "bari-tavola",
    routeTitle: "Bari a tavola",
    stopId: "stop-orecchiette",
    title: "Via delle Orecchiette",
    landmarkType: "orecchiette",
    collectedAt: "2026-12-15T17:00:00.000Z",
    rarityPercent: 31,
    favorite: false,
    locked: false,
  },
  {
    id: "mercato-pesce",
    routeId: "bari-tavola",
    routeTitle: "Bari a tavola",
    stopId: "stop-molo-san-nicola",
    title: "Molo San Nicola",
    landmarkType: "pier",
    rarityPercent: 22,
    favorite: false,
    locked: true,
  },
  {
    id: "teatro-petruzzelli",
    routeId: "il-borgo",
    routeTitle: "Il borgo",
    stopId: "stop-teatro-petruzzelli",
    title: "Teatro Petruzzelli",
    landmarkType: "theater",
    rarityPercent: 14,
    favorite: false,
    locked: true,
  },
];
