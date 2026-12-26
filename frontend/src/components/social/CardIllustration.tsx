import basilicaSvg from "../../../assets/cards/basilica.svg";
import arcoSvg from "../../../assets/cards/arco.svg";
import piazzaSvg from "../../../assets/cards/piazza.svg";
import cattedraleSvg from "../../../assets/cards/cattedrale.svg";
import focacciaSvg from "../../../assets/cards/focaccia.svg";
import orecchietteSvg from "../../../assets/cards/orecchiette.svg";
import moloSvg from "../../../assets/cards/molo.svg";
import teatroSvg from "../../../assets/cards/teatro.svg";
import castelloSvg from "../../../assets/cards/castello.svg";
import defaultSvg from "../../../assets/cards/default.svg";
import { type IllustrationKind } from "@geoheritage/types";

const SVG_MAP: Record<IllustrationKind, string> = {
  basilica: basilicaSvg,
  arco: arcoSvg,
  piazza: piazzaSvg,
  cattedrale: cattedraleSvg,
  focaccia: focacciaSvg,
  orecchiette: orecchietteSvg,
  molo: moloSvg,
  teatro: teatroSvg,
  castello: castelloSvg,
    default: defaultSvg,
};

const KEYWORD_RULES: Array<{ kind: IllustrationKind; keywords: string[] }> = [
  { kind: "molo", keywords: ["molo", "mare", "porto", "pesce", "faro"] },
  { kind: "basilica", keywords: ["basilica", "san nicola", "chiesa"] },
  { kind: "cattedrale", keywords: ["cattedrale", "duomo", "campanile"] },
  { kind: "arco", keywords: ["arco", "vicolo", "porta"] },
  { kind: "piazza", keywords: ["piazza", "mercantile", "palazzo"] },
  { kind: "focaccia", keywords: ["panificio", "focaccia", "forno", "fiore"] },
  { kind: "orecchiette", keywords: ["orecchiett", "pasta", "tavola"] },
  { kind: "teatro", keywords: ["teatro", "petruzzelli"] },
  { kind: "castello", keywords: ["castello", "torre", "forte"] },
];

function detectIllustrationKind(title: string): IllustrationKind {
  const normalized = title.toLowerCase();
  const match = KEYWORD_RULES.find((rule) =>
    rule.keywords.some((kw) => normalized.includes(kw))
  );
  return match ? match.kind : "default";
}

interface CardIllustrationProps {
  title: string;
  locked?: boolean;
  sizeClass?: string;
}

export default function CardIllustration({
  title,
  locked = false,
  sizeClass = "h-24 w-24",
}: CardIllustrationProps) {

  const svg = SVG_MAP[detectIllustrationKind(title)];

  return (
    <div
      className={`overflow-hidden rounded-full bg-[#dff2ec] ${sizeClass} ${
        locked ? "grayscale opacity-60" : ""
      }`}
    >
      <img
        src={svg}
        alt={title}
        loading="lazy"
        className="h-full w-full object-cover"
      />
    </div>
  );
}
