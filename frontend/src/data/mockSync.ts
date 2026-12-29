import { type PendingSyncItem } from "@geoheritage/types"

export const MOCK_PENDING_ITEMS: PendingSyncItem[] = [
  {
    id: "stage-3",
    type: "stage",
    title: "Tappa 3 completata",
    subtitle: "+80 punti",
    status: "pending",
  },
  {
    id: "quiz-3",
    type: "quiz",
    title: "Quiz lampo",
    subtitle: "+50 punti",
    status: "pending",
  },
  {
    id: "photo-3",
    type: "photo",
    title: "Foto · Basilica",
    subtitle: "Dettaglio trovato",
    status: "pending",
  },
];
