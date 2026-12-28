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


interface CardIllustrationProps {
  illustrationKind: IllustrationKind;
  locked?: boolean;
  sizeClass?: string;
}

export default function CardIllustration({
  illustrationKind,
  locked = false,
  sizeClass = "h-24 w-24",
}: CardIllustrationProps) {

  const svg = SVG_MAP[illustrationKind];

  return (
    <div
      className={`overflow-hidden rounded-full bg-[#dff2ec] ${sizeClass} ${
        locked ? "grayscale opacity-60" : ""
      }`}
    >
      <img
        src={svg}
        alt={illustrationKind}
        loading="lazy"
        className="h-full w-full object-cover"
      />
    </div>
  );
}
