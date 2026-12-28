import { type DiaryEntry } from "@geoheritage/types";

export const MOCK_ENTRIES: DiaryEntry[] = [
  {
    id: "entry-1",
    runId: "run-1",
    routeId: "tracce-san-nicola",
    routeTitle: "Tracce di San Nicola",
    date: "2026-11-28",
    status: "completed",
    stopsDone: 5,
    stopsTotal: 5,
    durationSeconds: 5040,
    points: 640,
    photos: [
      {
        id: "sn-1",
        url: "/images/diary/sn-1.jpg",
        caption: "Selfie finale",
        isFavorite: true,
        isSelfie: true,
      },
      {
        id: "sn-2",
        url: "/images/diary/sn-2.jpg",
        caption: "Arco Basso",
        isFavorite: false,
        isSelfie: false,
      },
      {
        id: "sn-3",
        url: "/images/diary/sn-3.jpg",
        caption: "Piazza Mercantile",
        isFavorite: true,
        isSelfie: false,
      },
    ],
  },
  {
    id: "entry-2",
    runId: "run-2",
    routeId: "bari-a-tavola",
    routeTitle: "Bari a tavola",
    date: "2026-12-02",
    status: "in_progress",
    stopsDone: 3,
    stopsTotal: 6,
    points: 320,
    photos: [
      {
        id: "bt-1",
        url: "/images/diary/bt-1.jpg",
        caption: "Panificio Fiore",
        isFavorite: false,
        isSelfie: false,
      },
      {
        id: "bt-2",
        url: "/images/diary/bt-2.jpg",
        caption: "Selfie goloso",
        isFavorite: true,
        isSelfie: true,
      },
      {
        id: "bt-3",
        url: "/images/diary/bt-3.jpg",
        caption: "Molo San Nicola",
        isFavorite: false,
        isSelfie: false,
      },
    ],
  },
];
