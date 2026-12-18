export interface CollectibleCardItem {
  id: string | number;
  title: string;
  routeId: string;
  routeName: string;
  imageUrl?: string; // foto/illustrazione reale dal DB o cache offline
  accentTone?: "sand" | "terracotta" | "lavender"; // colore fallback se non c'è ancora imageUrl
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

const FALLBACK_PALETTES = {
  sand: { bg: "#daf0e7", main: "#f2d399", side: "#e2bc78", left: "#e88b76", right: "#d97762" },
  terracotta: { bg: "#daf0e7", main: "#f4b982", side: "#e09f63", left: "#9ec5dc", right: "#7ba9c4" },
  lavender: { bg: "#daf0e7", main: "#d5c2f2", side: "#baa2e0", left: "#f2d399", right: "#e0bd7a" },
};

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

  const p = locked
    ? { bg: "#eceff1", main: "#cbd5dc", side: "#b3c0c9", left: "#d7dfe5", right: "#bec9d1" }
    : FALLBACK_PALETTES[accentTone];

  return (
    <div
      style={{ backgroundColor: p.bg }}
      className={`flex items-center justify-center overflow-hidden rounded-full ${sizeClass}`}
    >
      <svg viewBox="0 0 96 96" className="h-full w-full">
        {/* Prato in basso */}
        <path
          d="M0 68 Q48 58 96 68 L96 96 L0 96 Z"
          fill={locked ? "#e2e7eb" : "#bce4be"}
        />
        {/* Edificio centrale */}
        <rect x="30" y="34" width="34" height="34" rx="2" fill={p.main} />
        <polygon points="64,34 72,28 72,62 64,68" fill={p.side} />
        <polygon points="30,34 38,28 72,28 64,34" fill="#ffffff" fillOpacity="0.35" />
        {/* Finestre */}
        <rect x="38" y="44" width="5" height="6" rx="1" fill="#5e4c3b" fillOpacity="0.45" />
        <rect x="51" y="44" width="5" height="6" rx="1" fill="#5e4c3b" fillOpacity="0.45" />
        {/* Casetta sinistra */}
        <rect x="16" y="50" width="18" height="20" rx="1.5" fill={p.left} />
        <rect x="21" y="56" width="4" height="5" rx="0.8" fill="#5e4c3b" fillOpacity="0.4" />
        {/* Casetta destra */}
        <rect x="64" y="52" width="16" height="18" rx="1.5" fill={p.right} />
        <rect x="69" y="58" width="4" height="5" rx="0.8" fill="#5e4c3b" fillOpacity="0.4" />
      </svg>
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

      {/* Immagine / Illustrazione tonda */}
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