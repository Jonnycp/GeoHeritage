import type { EnteChallengeDraft } from "@geoheritage/types";

export const CHALLENGE_TYPES: {
  type: EnteChallengeDraft["type"];
  label: string;
  icon: string;
}[] = [
  { type: "quiz", label: "Quiz lampo", icon: "lucide:zap" },
  { type: "detail", label: "Trova il dettaglio", icon: "lucide:scan-search" },
  { type: "chronology", label: "Cronologia", icon: "lucide:list-ordered" },
  { type: "photo", label: "Foto ricordo", icon: "lucide:camera" },
];

const randomId = () => Math.random().toString(36).slice(2, 8);

export function newChallenge(
  type: EnteChallengeDraft["type"],
): EnteChallengeDraft {
  switch (type) {
    case "quiz": {
      const options = [0, 1, 2, 3].map(() => ({ id: randomId(), label: "" }));
      return {
        type,
        points: 50,
        question: "",
        timeLimitSeconds: 20,
        options,
        correctOptionId: options[0].id,
      };
    }
    case "detail":
      return {
        type,
        points: 50,
        instruction: "",
        viewfinderHint: "Centra il dettaglio nel riquadro",
        referenceImageUrl: "",
        similarityThreshold: 0.6,
      };
    case "chronology":
      return {
        type,
        points: 60,
        instruction: "Metti in ordine dal più antico al più recente",
        items: [0, 1, 2].map(() => ({ id: randomId(), label: "" })),
      };
    case "photo":
      return {
        type,
        points: 20,
        instruction: "Scatta una foto ricordo con il monumento",
      };
  }
}
