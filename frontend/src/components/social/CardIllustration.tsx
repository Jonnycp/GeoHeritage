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
  arch: arcoSvg,
  square: piazzaSvg,
  cathedral: cattedraleSvg,
  focaccia: focacciaSvg,
  orecchiette: orecchietteSvg,
  pier: moloSvg,
  theater: teatroSvg,
  castle: castelloSvg,
  campus: piazzaSvg,
  default: defaultSvg,
};

interface CardIllustrationProps {
  illustrationKind: IllustrationKind;
  imageUrl?: string;
  locked?: boolean;
  sizeClass?: string;
}

export default function CardIllustration({
  illustrationKind,
  imageUrl,
  locked = false,
  sizeClass = "h-24 w-24",
}: CardIllustrationProps) {
  const src = imageUrl ?? SVG_MAP[illustrationKind];

  return (
    <div
      className={`overflow-hidden rounded-full bg-[#dff2ec] ${sizeClass} ${
        locked ? "grayscale opacity-60" : ""
      }`}
    >
      <img
        src={src}
        alt={illustrationKind}
        loading="lazy"
        className="h-full w-full object-cover"
      />
    </div>
  );
}
