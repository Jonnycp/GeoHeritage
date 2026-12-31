import { Icon } from "@iconify/react";
import type { LandmarkType, Stop } from "@geoheritage/types";

type IslandStop = Pick<Stop, "id" | "order" | "shortName" | "landmarkType">;

function LandmarkArt({
  type,
  isLocked,
}: {
  type: LandmarkType;
  isLocked: boolean;
}) {
  const colors = isLocked
    ? {
        light: "#E2E6E9",
        mid: "#D3D9DD",
        dark: "#C0C7CC",
        detail: "#8F989E",
        roof: "#AEB6BC",
      }
    : {
        light: "#F6E5CB",
        mid: "#E8C79F",
        dark: "#D4AA80",
        detail: "#7D5636",
        roof: "#DE7A54",
      };

  switch (type) {
    case "square":
      return (
        <g>
          {/* Palazzo civico con porticato e torretta */}
          <rect x="33" y="21" width="38" height="20" rx="2" fill={colors.mid} />
          <polygon points="31,21 52,14 73,21" fill={colors.roof} />
          <rect x="47" y="10" width="10" height="8" rx="1" fill={colors.light} />
          <circle cx="52" cy="14" r="2.2" fill={colors.detail} />
          {/* Tre archi del porticato */}
          <path d="M38 41 V33 A3.5 3.5 0 0 1 45 33 V41 Z" fill={colors.detail} />
          <path d="M48.5 41 V33 A3.5 3.5 0 0 1 55.5 33 V41 Z" fill={colors.detail} />
          <path d="M59 41 V33 A3.5 3.5 0 0 1 66 33 V41 Z" fill={colors.detail} />
          {/* Colonnina/fontana di piazza */}
          <rect x="76" y="34" width="5" height="8" rx="1" fill={colors.light} />
          <circle cx="78.5" cy="33" r="2.5" fill={colors.dark} />
        </g>
      );

    case "arch":
      return (
        <g>
          {/* Case bianche tipiche attorno all'arco */}
          <rect x="31" y="22" width="15" height="20" rx="1.5" fill={colors.light} />
          <rect x="64" y="22" width="15" height="20" rx="1.5" fill={colors.mid} />
          {/* Arco centrale */}
          <rect x="44" y="18" width="22" height="24" fill={colors.mid} />
          <polygon points="42,18 55,12 68,18" fill={colors.roof} />
          <path
            d="M48 42 V30 A7 7 0 0 1 62 30 V42 Z"
            fill={colors.detail}
          />
          {/* Finestre laterali */}
          <rect x="36" y="26" width="4" height="5" rx="0.8" fill={colors.detail} />
          <rect x="70" y="26" width="4" height="5" rx="0.8" fill={colors.detail} />
        </g>
      );

    case "basilica":
      return (
        <g>
          {/* Due campanili laterali */}
          <rect x="33" y="12" width="9" height="30" rx="1" fill={colors.dark} />
          <polygon points="32,12 37.5,6 43,12" fill={colors.roof} />
          <rect x="68" y="12" width="9" height="30" rx="1" fill={colors.dark} />
          <polygon points="67,12 72.5,6 78,12" fill={colors.roof} />
          {/* Corpo centrale basilica */}
          <rect x="41" y="19" width="28" height="23" fill={colors.light} />
          <polygon points="40,19 55,11 70,19" fill={colors.roof} />
          {/* Portale e bifora */}
          <path d="M51 42 V33 A4 4 0 0 1 59 33 V42 Z" fill={colors.detail} />
          <circle cx="55" cy="24" r="3" fill={colors.detail} />
        </g>
      );

    case "cathedral":
      return (
        <g>
          {/* Facciata alta a capanna */}
          <rect x="39" y="18" width="30" height="24" fill={colors.light} />
          <polygon points="37,18 54,7 71,18" fill={colors.roof} />
          {/* Rosone centrale */}
          <circle
            cx="54"
            cy="24"
            r="4.8"
            fill={colors.dark}
            stroke={colors.detail}
            strokeWidth="1.5"
          />
          {/* Portale */}
          <path d="M50 42 V34 A4 4 0 0 1 58 34 V42 Z" fill={colors.detail} />
          {/* Campanile slanciato */}
          <rect x="69" y="10" width="9" height="32" rx="1" fill={colors.mid} />
          <polygon points="68,10 73.5,3 79,10" fill={colors.roof} />
          <rect x="72" y="14" width="3" height="5" rx="0.8" fill={colors.detail} />
        </g>
      );

    case "castle":
      return (
        <g>
          {/* Torri angolari merlate */}
          <rect x="33" y="15" width="11" height="27" fill={colors.dark} />
          <rect x="66" y="15" width="11" height="27" fill={colors.dark} />
          {/* Corpo centrale fortezza */}
          <rect x="42" y="21" width="26" height="21" fill={colors.mid} />
          {/* Merlature */}
          <rect x="33" y="12" width="3" height="3" fill={colors.light} />
          <rect x="37" y="12" width="3" height="3" fill={colors.light} />
          <rect x="41" y="12" width="3" height="3" fill={colors.light} />
          <rect x="45" y="18" width="4" height="3" fill={colors.light} />
          <rect x="53" y="18" width="4" height="3" fill={colors.light} />
          <rect x="61" y="18" width="4" height="3" fill={colors.light} />
          <rect x="66" y="12" width="3" height="3" fill={colors.light} />
          <rect x="70" y="12" width="3" height="3" fill={colors.light} />
          <rect x="74" y="12" width="3" height="3" fill={colors.light} />
          {/* Portone fortificato */}
          <path d="M50 42 V31 A5 5 0 0 1 60 31 V42 Z" fill={colors.detail} />
        </g>
      );

    case "campus":
      return (
        <g>
          {/* Edificio neoclassico con timpano e colonne */}
          <rect x="34" y="21" width="42" height="21" rx="1.5" fill={colors.light} />
          <polygon points="32,21 55,12 78,21" fill={colors.roof} />
          {/* Colonne */}
          <rect x="39" y="24" width="3.5" height="16" fill={colors.mid} />
          <rect x="47" y="24" width="3.5" height="16" fill={colors.mid} />
          <rect x="59.5" y="24" width="3.5" height="16" fill={colors.mid} />
          <rect x="67.5" y="24" width="3.5" height="16" fill={colors.mid} />
          {/* Ingresso */}
          <rect x="52" y="31" width="6" height="11" rx="1" fill={colors.detail} />
        </g>
      );
  }
}

function StopIsland({
  stop,
  state,
  stars,
  onClick,
}: {
  stop: IslandStop;
  state: "completed" | "current" | "locked";
  stars: number;
  onClick: () => void;
}) {
  const isLocked = state === "locked";
  const isCurrent = state === "current";
  const isCompleted = state === "completed";

  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative flex flex-col items-center focus:outline-none"
    >
      {/* Alone luminoso dietro l'isola successiva / corrente */}
      {isCurrent && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-2 h-24 w-28 rounded-full bg-[#F7C531]/45 blur-md"
        />
      )}

      {/* Isola 3D stilizzata + monumento */}
      <div className="relative flex flex-col items-center transition-transform active:scale-95">
        {/* Badge numero o lucchetto */}
        <span
          className={`absolute -top-2 -left-1 z-20 flex h-8 w-8 items-center justify-center rounded-full font-title text-sm font-bold ring-2 ring-white shadow-soft ${
            isLocked
              ? "bg-[#8C9BA5] text-white"
              : isCurrent
                ? "bg-primary text-white"
                : "bg-secondary text-white"
          }`}
        >
          {isLocked ? (
            <Icon icon="lucide:lock" className="h-4 w-4" />
          ) : (
            stop.order
          )}
        </span>

        {/* Edificio/monumento stilizzato */}
        <svg
          viewBox="0 0 110 82"
          className="relative z-10 h-20 w-28 drop-shadow-[0_6px_8px_rgba(107,74,43,0.16)]"
          aria-hidden="true"
        >
          {/* Base terra sotto l'isola */}
          <path
            d="M15 44 C15 67, 34 78, 55 78 C76 78, 95 67, 95 44 Z"
            fill={isLocked ? "#A7ADB2" : "#9E7043"}
          />
          {/* Piattaforma superiore (prato o pietra) */}
          <ellipse
            cx="55"
            cy="44"
            rx="42"
            ry="15"
            fill={isLocked ? "#CFD4D8" : "#56C25A"}
          />
          <ellipse
            cx="55"
            cy="42"
            rx="38"
            ry="12"
            fill={isLocked ? "#DDE1E4" : "#70D46E"}
          />
          {/* Cespuglietti laterali */}
          <circle
            cx="26"
            cy="42"
            r="4.5"
            fill={isLocked ? "#B3B9BE" : "#3E9F45"}
          />
          <circle
            cx="84"
            cy="40"
            r="3.8"
            fill={isLocked ? "#B3B9BE" : "#3E9F45"}
          />

          {/* Sagoma 3D differenziata per tipo di tappa */}
          <LandmarkArt type={stop.landmarkType} isLocked={isLocked} />
        </svg>
      </div>

      {/* Etichetta bianca nome tappa */}
      <span className="-mt-1 z-10 rounded-full bg-white px-3.5 py-0.5 text-xs font-extrabold text-text shadow-soft">
        {stop.shortName}
      </span>

      {/* Stelle guadagnate se completata */}
      {isCompleted && (
        <div
          className="mt-1 flex items-center gap-0.5"
          aria-label={`${stars} stelle su 3`}
        >
          {[1, 2, 3].map((idx) => (
            <Icon
              key={idx}
              icon="lucide:star"
              className={`h-3.5 w-3.5 ${
                idx <= stars
                  ? "text-[#F7C531] **:fill-current"
                  : "text-[#D9C7A3] **:fill-current"
              }`}
            />
          ))}
        </div>
      )}

      {/* Badge "Sei qui!" sulla prossima tappa da raggiungere */}
      {isCurrent && (
        <span className="mt-1 rounded-full bg-primary px-3 py-0.5 text-[11px] font-extrabold text-white shadow-soft">
          Sei qui!
        </span>
      )}
    </button>
  );
}

export default StopIsland;