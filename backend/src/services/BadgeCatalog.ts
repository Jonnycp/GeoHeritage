import type { Badge } from "@geoheritage/types";

/** Catalogo dei badge e regole di sblocco (valutate dal server, mai dal client). */
export const BADGES: Omit<Badge, "unlockedAt" | "isNew">[] = [
  { id: "primo-passo", title: "Primo passo", description: "Completa la tua prima tappa", icon: "lucide:map-pin" },
  { id: "occhio-da-falco", title: "Occhio da falco", description: "Trova un dettaglio con la fotocamera", icon: "lucide:camera" },
  { id: "esploratore", title: "Esploratore", description: "Completa il tuo primo percorso", icon: "lucide:compass" },
  { id: "cervellone", title: "Cervellone", description: "Rispondi bene a 10 quiz", icon: "lucide:brain" },
  { id: "apriforziere", title: "Apriforziere", description: "Supera una sfida finale", icon: "lucide:gem" },
  { id: "maratoneta", title: "Maratoneta", description: "Completa 3 percorsi", icon: "lucide:footprints" },
];

export const badgeTitle = (id: string) => BADGES.find((b) => b.id === id)?.title ?? id;
