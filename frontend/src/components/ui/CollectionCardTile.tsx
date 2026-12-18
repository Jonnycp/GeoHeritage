export interface CollectibleCardItem {
  id: string | number;
  title: string;
  routeId: string;
  routeName: string;
  imageUrl?: string; // foto/illustrazione reale dal DB o cache offline
  accentTone?: "sand" | "terracotta" | "lavender"; // colore fallback per titoli generici
  unlocked: boolean;
  isNew?: boolean;
  isFavorite?: boolean;
  rarityPercent?: number; // es. 8 -> "8%"
  unlockedLabel?: string; // es. "OGGI"
}

interface CollectionCardTileProps {
  card: CollectibleCardItem;
  onToggleFavorite?: (cardId: string | number) => void;
  onSelect?: (card: CollectibleCardItem) => void;
}

type IllustrationKind =
  | "basilica"
  | "arco"
  | "piazza"
  | "cattedrale"
  | "focaccia"
  | "orecchiette"
  | "molo"
  | "teatro"
  | "castello"
  | "default";

const FALLBACK_PALETTES = {
  sand: { bg: "#daf0e7", main: "#f2d399", side: "#e2bc78", left: "#e88b76", right: "#d97762" },
  terracotta: { bg: "#daf0e7", main: "#f4b982", side: "#e09f63", left: "#9ec5dc", right: "#7ba9c4" },
  lavender: { bg: "#daf0e7", main: "#d5c2f2", side: "#baa2e0", left: "#f2d399", right: "#e0bd7a" },
};

function detectIllustrationKind(title: string): IllustrationKind {
  const t = title.toLowerCase();
  if (t.includes("basilica") || t.includes("san nicola") && !t.includes("molo") || t.includes("chiesa")) {
    return "basilica";
  }
  if (t.includes("arco") || t.includes("vicolo") || t.includes("porta")) {
    return "arco";
  }
  if (t.includes("piazza") || t.includes("mercantile") || t.includes("palazzo")) {
    return "piazza";
  }
  if (t.includes("cattedrale") || t.includes("duomo") || t.includes("campanile")) {
    return "cattedrale";
  }
  if (t.includes("panificio") || t.includes("focaccia") || t.includes("forno") || t.includes("fiore")) {
    return "focaccia";
  }
  if (t.includes("orecchiett") || t.includes("pasta") || t.includes("tavola")) {
    return "orecchiette";
  }
  if (t.includes("molo") || t.includes("mare") || t.includes("porto") || t.includes("pesce") || t.includes("faro")) {
    return "molo";
  }
  if (t.includes("teatro") || t.includes("petruzzelli")) {
    return "teatro";
  }
  if (t.includes("castello") || t.includes("torre") || t.includes("forte")) {
    return "castello";
  }
  return "default";
}

function renderCustomSvg(
  kind: IllustrationKind,
  accentTone: "sand" | "terracotta" | "lavender",
  locked: boolean
) {
  switch (kind) {
    case "basilica":
      return (
        <svg viewBox="0 0 96 96" className="h-full w-full">
          <rect width="96" height="96" fill="#d8f0ec" />
          <circle cx="75" cy="22" r="7" fill="#f9c835" />
          <path d="M0 70 Q48 63 96 70 L96 96 L0 96 Z" fill="#bce4be" />
          {/* Torri laterali */}
          <rect x="17" y="34" width="13" height="38" rx="1.5" fill="#e6cfa5" />
          <polygon points="16,34 23.5,25 31,34" fill="#e0896b" />
          <rect x="66" y="34" width="13" height="38" rx="1.5" fill="#e6cfa5" />
          <polygon points="65,34 72.5,25 80,34" fill="#e0896b" />
          {/* Corpo centrale a capanna */}
          <path d="M29 72 L29 34 L48 18 L67 34 L67 72 Z" fill="#f5e3be" />
          <path d="M27 35 L48 16 L69 35" fill="none" stroke="#e0896b" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          {/* Rosone */}
          <circle cx="48" cy="36" r="6" fill="#7fc6df" stroke="#ffffff" strokeWidth="2" />
          {/* Portale ad arco */}
          <path d="M40 72 L40 55 A8 8 0 0 1 56 55 L56 72 Z" fill="#8d5a3b" />
          <rect x="21" y="44" width="4" height="6" rx="2" fill="#8d5a3b" fillOpacity="0.55" />
          <rect x="71" y="44" width="4" height="6" rx="2" fill="#8d5a3b" fillOpacity="0.55" />
        </svg>
      );

    case "arco":
      return (
        <svg viewBox="0 0 96 96" className="h-full w-full">
          <rect width="96" height="96" fill="#d9f0ea" />
          <rect x="0" y="70" width="96" height="26" fill="#e6d4b3" />
          {/* Struttura muraria dell'arco */}
          <rect x="16" y="25" width="64" height="47" rx="3" fill="#f2ba84" />
          <rect x="14" y="22" width="68" height="6" rx="2" fill="#d97f5c" />
          {/* Passaggio ad arco profondo + vicolo luminoso */}
          <path d="M32 72 L32 49 A16 16 0 0 1 64 49 L64 72 Z" fill="#3b5a6b" />
          <path d="M39 72 L39 54 A9 9 0 0 1 57 54 L57 72 Z" fill="#fae7be" />
          {/* Bordo pietra dell'arco */}
          <path d="M32 72 L32 49 A16 16 0 0 1 64 49 L64 72" fill="none" stroke="#ffffff" strokeOpacity="0.65" strokeWidth="2.5" />
          {/* Finestre superiori */}
          <rect x="22" y="34" width="7" height="9" rx="1.5" fill="#6aa599" />
          <rect x="67" y="34" width="7" height="9" rx="1.5" fill="#6aa599" />
        </svg>
      );

    case "piazza":
      return (
        <svg viewBox="0 0 96 96" className="h-full w-full">
          <rect width="96" height="96" fill="#dcf1ee" />
          {/* Pavimentazione piazza */}
          <path d="M0 68 L96 68 L96 96 L0 96 Z" fill="#eadec7" />
          <line x1="12" y1="77" x2="84" y2="77" stroke="#d5c4a3" strokeWidth="1.5" />
          {/* Palazzo del Sedile sullo sfondo */}
          <rect x="20" y="34" width="56" height="35" rx="2" fill="#d7c2f0" />
          <polygon points="36,34 48,22 60,34" fill="#c1a6e3" />
          {/* Orologio centrale */}
          <circle cx="48" cy="30" r="5" fill="#ffffff" stroke="#8a6eb5" strokeWidth="1.5" />
          <path d="M48 27.5 V30 H50" fill="none" stroke="#534073" strokeWidth="1.4" strokeLinecap="round" />
          {/* Archi del portico */}
          <path d="M27 69 V56 A5 5 0 0 1 37 56 V69 Z" fill="#8b6fa8" fillOpacity="0.45" />
          <path d="M43 69 V56 A5 5 0 0 1 53 56 V69 Z" fill="#8b6fa8" fillOpacity="0.45" />
          <path d="M59 69 V56 A5 5 0 0 1 69 56 V69 Z" fill="#8b6fa8" fillOpacity="0.45" />
          {/* Colonna della Giustizia davanti */}
          <rect x="19" y="65" width="12" height="5" rx="1" fill="#f3e5c8" />
          <rect x="23" y="45" width="4" height="20" fill="#fbf3e1" />
          <circle cx="25" cy="43" r="3" fill="#f9c835" />
        </svg>
      );

    case "cattedrale":
      return (
        <svg viewBox="0 0 96 96" className="h-full w-full">
          <rect width="96" height="96" fill="#dcefeb" />
          <path d="M0 70 Q48 64 96 70 L96 96 L0 96 Z" fill="#bce4be" />
          {/* Campanile slanciato a destra */}
          <rect x="61" y="20" width="13" height="52" rx="1.5" fill="#e4d0ac" />
          <polygon points="59.5,20 67.5,9 75.5,20" fill="#d4886a" />
          <rect x="65" y="27" width="5" height="8" rx="2.5" fill="#6f5a44" fillOpacity="0.5" />
          {/* Facciata Cattedrale */}
          <path d="M18 72 L18 39 L40 22 L62 39 L62 72 Z" fill="#f4e4c3" />
          <path d="M16 40 L40 20 L64 40" fill="none" stroke="#d4886a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          {/* Rosone + Portale */}
          <circle cx="40" cy="41" r="6.5" fill="#88c5de" stroke="#ffffff" strokeWidth="2" />
          <path d="M33 72 L33 57 A7 7 0 0 1 47 57 L47 72 Z" fill="#8a5a3c" />
        </svg>
      );

    case "focaccia":
      return (
        <svg viewBox="0 0 96 96" className="h-full w-full">
          <rect width="96" height="96" fill="#fef3d8" />
          {/* Tagliere di legno */}
          <circle cx="48" cy="52" r="31" fill="#d9a566" />
          {/* Focaccia dorata */}
          <circle cx="48" cy="50" r="26" fill="#f5bc61" stroke="#de8f2e" strokeWidth="3" />
          {/* Fossette dell'impasto */}
          <circle cx="38" cy="39" r="2.2" fill="#e09a38" fillOpacity="0.6" />
          <circle cx="57" cy="40" r="2.2" fill="#e09a38" fillOpacity="0.6" />
          <circle cx="46" cy="59" r="2.2" fill="#e09a38" fillOpacity="0.6" />
          {/* Pomodorini */}
          <circle cx="36" cy="49" r="5" fill="#e8524a" />
          <circle cx="54" cy="36" r="4.5" fill="#e8524a" />
          <circle cx="59" cy="55" r="5" fill="#e8524a" />
          <circle cx="44" cy="64" r="4.2" fill="#e8524a" />
          {/* Olive */}
          <ellipse cx="47" cy="46" rx="3.4" ry="2.4" fill="#3e4b59" transform="rotate(-20 47 46)" />
          <ellipse cx="36" cy="60" rx="3.2" ry="2.2" fill="#3e4b59" transform="rotate(25 36 60)" />
          <ellipse cx="62" cy="44" rx="3" ry="2.2" fill="#3e4b59" transform="rotate(-10 62 44)" />
          {/* Foglioline origano */}
          <ellipse cx="43" cy="36" rx="2.5" ry="1.3" fill="#3ca36b" transform="rotate(30 43 36)" />
          <ellipse cx="52" cy="55" rx="2.5" ry="1.3" fill="#3ca36b" transform="rotate(-25 52 55)" />
        </svg>
      );

    case "orecchiette":
      return (
        <svg viewBox="0 0 96 96" className="h-full w-full">
          <rect width="96" height="96" fill="#e0f4ee" />
          {/* Piatto in ceramica */}
          <circle cx="48" cy="50" r="30" fill="#ffffff" stroke="#85cfc0" strokeWidth="3" />
          <circle cx="48" cy="50" r="23" fill="#f8fbfa" />
          {/* Orecchiette fatte a mano */}
          {[
            { cx: 39, cy: 43, r: 7.5 },
            { cx: 56, cy: 42, r: 7.5 },
            { cx: 48, cy: 55, r: 8 },
            { cx: 36, cy: 57, r: 7 },
            { cx: 60, cy: 56, r: 7 },
          ].map((o, idx) => (
            <g key={idx}>
              <circle cx={o.cx} cy={o.cy} r={o.r} fill="#f7da82" stroke="#e4bc55" strokeWidth="1.6" />
              <circle cx={o.cx + 1} cy={o.cy + 1} r={o.r * 0.45} fill="#e5be58" />
            </g>
          ))}
          {/* Salsa di pomodoro e basilico */}
          <circle cx="47" cy="46" r="4" fill="#e8524a" />
          <ellipse cx="51" cy="34" rx="5.5" ry="3" fill="#39a368" transform="rotate(-25 51 34)" />
          <ellipse cx="43" cy="35" rx="4.5" ry="2.6" fill="#2d8a56" transform="rotate(20 43 35)" />
        </svg>
      );

    case "molo":
      return (
        <svg viewBox="0 0 96 96" className="h-full w-full">
          <rect width="96" height="96" fill="#cdecf7" />
          <circle cx="72" cy="24" r="8" fill="#f9c835" />
          {/* Faro sul molo a sinistra */}
          <rect x="21" y="34" width="12" height="30" fill="#ffffff" />
          <rect x="21" y="42" width="12" height="6" fill="#ef5b5b" />
          <rect x="21" y="54" width="12" height="6" fill="#ef5b5b" />
          <rect x="22" y="28" width="10" height="6" fill="#f9c835" />
          <polygon points="20,28 27,21 34,28" fill="#ef5b5b" />
          {/* Molo */}
          <rect x="10" y="61" width="32" height="6" rx="2" fill="#c79e6b" />
          {/* Barchetta da pesca */}
          <polygon points="58,36 58,58 72,58" fill="#ffffff" />
          <line x1="58" y1="34" x2="58" y2="60" stroke="#7c5638" strokeWidth="2" />
          <path d="M46 60 L78 60 L72 68 L51 68 Z" fill="#e85a50" />
          {/* Onde del mare */}
          <path d="M0 66 Q24 60 48 66 T96 66 L96 96 L0 96 Z" fill="#38a6c9" />
          <path d="M0 76 Q24 71 48 76 T96 76 L96 96 L0 96 Z" fill="#2286a8" />
        </svg>
      );

    case "teatro":
      return (
        <svg viewBox="0 0 96 96" className="h-full w-full">
          <rect width="96" height="96" fill="#fdebe8" />
          <rect x="0" y="70" width="96" height="26" fill="#e7dac5" />
          {/* Cupola Petruzzelli */}
          <path d="M30 35 A18 16 0 0 1 66 35 Z" fill="#c94444" />
          <rect x="46" y="14" width="4" height="6" fill="#f5d57a" />
          {/* Facciata rossa neoclassica */}
          <rect x="19" y="35" width="58" height="37" rx="2" fill="#df5553" />
          <rect x="16" y="33" width="64" height="5" rx="1.5" fill="#f8ecd8" />
          {/* Colonne bianche */}
          <rect x="24" y="40" width="3.5" height="30" fill="#f8ecd8" />
          <rect x="38" y="40" width="3.5" height="30" fill="#f8ecd8" />
          <rect x="54.5" y="40" width="3.5" height="30" fill="#f8ecd8" />
          <rect x="68.5" y="40" width="3.5" height="30" fill="#f8ecd8" />
          {/* Archi d'ingresso */}
          <path d="M43 72 V58 A5 5 0 0 1 53 58 V72 Z" fill="#6b2525" />
          <path d="M29.5 72 V61 A3.5 3.5 0 0 1 36.5 61 V72 Z" fill="#6b2525" />
          <path d="M59.5 72 V61 A3.5 3.5 0 0 1 66.5 61 V72 Z" fill="#6b2525" />
        </svg>
      );

    case "castello":
      return (
        <svg viewBox="0 0 96 96" className="h-full w-full">
          <rect width="96" height="96" fill="#ddf1ee" />
          <path d="M0 70 Q48 63 96 70 L96 96 L0 96 Z" fill="#bce4be" />
          {/* Torri e mura merlate */}
          <rect x="20" y="30" width="15" height="42" fill="#d9c6a3" />
          <rect x="61" y="30" width="15" height="42" fill="#d9c6a3" />
          <rect x="32" y="38" width="32" height="34" fill="#ead9b7" />
          {/* Merli */}
          <rect x="20" y="25" width="4" height="5" fill="#d9c6a3" />
          <rect x="26" y="25" width="4" height="5" fill="#d9c6a3" />
          <rect x="31" y="25" width="4" height="5" fill="#d9c6a3" />
          <rect x="61" y="25" width="4" height="5" fill="#d9c6a3" />
          <rect x="66" y="25" width="4" height="5" fill="#d9c6a3" />
          <rect x="72" y="25" width="4" height="5" fill="#d9c6a3" />
          {/* Bandierina */}
          <line x1="48" y1="22" x2="48" y2="38" stroke="#7d6447" strokeWidth="2" />
          <polygon points="48,22 58,26 48,30" fill="#ff7a29" />
          {/* Portone */}
          <path d="M41 72 V57 A7 7 0 0 1 55 57 V72 Z" fill="#7c5338" />
        </svg>
      );

    case "default":
    default: {
      const p = locked
        ? { bg: "#eceff1", main: "#cbd5dc", side: "#b3c0c9", left: "#d7dfe5", right: "#bec9d1" }
        : FALLBACK_PALETTES[accentTone];

      return (
        <svg viewBox="0 0 96 96" className="h-full w-full">
          <rect width="96" height="96" fill={p.bg} />
          <path
            d="M0 68 Q48 58 96 68 L96 96 L0 96 Z"
            fill={locked ? "#e2e7eb" : "#bce4be"}
          />
          <rect x="30" y="34" width="34" height="34" rx="2" fill={p.main} />
          <polygon points="64,34 72,28 72,62 64,68" fill={p.side} />
          <polygon points="30,34 38,28 72,28 64,34" fill="#ffffff" fillOpacity="0.35" />
          <rect x="38" y="44" width="5" height="6" rx="1" fill="#5e4c3b" fillOpacity="0.45" />
          <rect x="51" y="44" width="5" height="6" rx="1" fill="#5e4c3b" fillOpacity="0.45" />
          <rect x="16" y="50" width="18" height="20" rx="1.5" fill={p.left} />
          <rect x="21" y="56" width="4" height="5" rx="0.8" fill="#5e4c3b" fillOpacity="0.4" />
          <rect x="64" y="52" width="16" height="18" rx="1.5" fill={p.right} />
          <rect x="69" y="58" width="4" height="5" rx="0.8" fill="#5e4c3b" fillOpacity="0.4" />
        </svg>
      );
    }
  }
}

export function CardThumbnail({
  imageUrl,
  title,
  locked = false,
  accentTone = "sand",
  sizeClass = "h-24 w-24",
}: {
  imageUrl?: string;
  title: string;
  locked?: boolean;
  accentTone?: "sand" | "terracotta" | "lavender";
  sizeClass?: string;
}) {
  if (imageUrl) {
    return (
      <div
        className={`overflow-hidden rounded-full bg-[#dff2ec] ${sizeClass} ${
          locked ? "grayscale opacity-50" : ""
        }`}
      >
        <img
          src={imageUrl}
          alt={title}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  const kind = detectIllustrationKind(title);

  return (
    <div
      className={`flex items-center justify-center overflow-hidden rounded-full ${sizeClass} ${
        locked ? "grayscale opacity-65" : ""
      }`}
    >
      {renderCustomSvg(kind, accentTone, locked)}
    </div>
  );
}

export default function CollectionCardTile({
  card,
  onToggleFavorite,
  onSelect,
}: CollectionCardTileProps) {
  const isLocked = !card.unlocked;

  return (
    <div
      onClick={() => onSelect?.(card)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect?.(card);
        }
      }}
      className={`relative flex cursor-pointer flex-col items-center justify-between rounded-[24px] px-3 pt-5 pb-4 text-center transition-transform active:scale-[0.98] ${
        isLocked
          ? "border border-slate-200/70 bg-[#f4f6f7]"
          : "border border-[#d5ede6] bg-[#f5fbf9] shadow-xs"
      }`}
    >
      {/* Badge NUOVA in alto a sinistra */}
      {!isLocked && card.isNew && (
        <span className="absolute top-3 left-3 rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-extrabold tracking-wide text-white uppercase">
          NUOVA
        </span>
      )}

      {/* Cuore preferiti (sbloccata) oppure Lucchetto (bloccata) in alto a destra */}
      {isLocked ? (
        <span
          aria-label="Carta bloccata"
          className="absolute top-3 right-3 text-slate-400"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.1}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4.5 w-4.5"
          >
            <rect x="5" y="11" width="14" height="10" rx="2" />
            <path d="M8 11V7a4 4 0 0 1 8 0v4" />
          </svg>
        </span>
      ) : (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite?.(card.id);
          }}
          aria-label={
            card.isFavorite ? "Rimuovi dai preferiti" : "Aggiungi ai preferiti"
          }
          aria-pressed={Boolean(card.isFavorite)}
          className="absolute top-2.5 right-2.5 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full transition-transform active:scale-90"
        >
          <svg
            viewBox="0 0 24 24"
            fill={card.isFavorite ? "#e85d75" : "none"}
            stroke="currentColor"
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`h-4.5 w-4.5 transition-colors ${
              card.isFavorite
                ? "text-[#e85d75]"
                : "text-slate-300 hover:text-[#e85d75]/70"
            }`}
          >
            <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
          </svg>
        </button>
      )}

      {/* Immagine reale dal DB oppure illustrazione SVG a tema */}
      <div className="mt-2">
        <CardThumbnail
          imageUrl={card.imageUrl}
          title={card.title}
          locked={isLocked}
          accentTone={card.accentTone}
          sizeClass="h-24 w-24"
        />
      </div>

      {/* Titolo carta */}
      <p
        className={`mt-3 line-clamp-2 text-[15px] font-extrabold leading-tight ${
          isLocked ? "text-slate-400" : "text-text"
        }`}
      >
        {card.title}
      </p>
    </div>
  );
}