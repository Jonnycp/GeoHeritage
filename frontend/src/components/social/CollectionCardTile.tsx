import { Icon } from "@iconify/react";
import type { CollectedCard } from "@geoheritage/types";
import CardIllustration from "./CardIllustration";

interface CollectionCardTileProps {
  card: CollectedCard;
  onToggleFavorite?: (cardId: string | number) => void;
  onSelect?: (card: CollectedCard) => void;
}

export default function CollectionCardTile({
  card,
  onToggleFavorite,
  onSelect,
}: CollectionCardTileProps) {
  const isNew =
    card.collectedAt &&
    new Date().getTime() - new Date(card.collectedAt).getTime() <
      7 * 24 * 60 * 60 * 1000;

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
      className={`relative flex cursor-pointer flex-col items-center justify-between rounded-3xl px-3 pt-5 pb-4 text-center transition-transform active:scale-[0.98] ${
        card.locked
          ? "border border-slate-200/70 bg-[#f4f6f7]"
          : "border border-[#d5ede6] bg-[#f5fbf9] shadow-xs"
      }`}
    >
      {/* Badge NUOVA in alto a sinistra */}
      {!card.locked && isNew && (
        <span className="absolute top-3 left-3 rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-extrabold tracking-wide text-white uppercase">
          NUOVA
        </span>
      )}

      {/* Cuore preferiti (sbloccata) oppure Lucchetto (bloccata) in alto a destra */}
      {card.locked ? (
        <span
          aria-label="Carta bloccata"
          className="absolute top-3 right-3 text-slate-400"
        >
          <Icon icon="lucide:lock" className="h-4.5 w-4.5 stroke-[2.1]" />
        </span>
      ) : (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite?.(card.id);
          }}
          aria-label={
            card.favorite ? "Rimuovi dai preferiti" : "Aggiungi ai preferiti"
          }
          aria-pressed={Boolean(card.favorite)}
          className="absolute top-2.5 right-2.5 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full transition-transform active:scale-90"
        >
          <Icon
            icon="lucide:heart"
            className={`h-4.5 w-4.5 stroke-[2.2] transition-colors ${
              card.favorite
                ? "fill-[#e85d75] text-[#e85d75]"
                : "text-slate-300 hover:text-[#e85d75]/70"
            }`}
          />
        </button>
      )}

      {/* Immagine reale dal DB oppure illustrazione SVG a tema */}
      <div className="mt-2">
        <CardIllustration
          illustrationKind={card.landmarkType}
          imageUrl={card.imageUrl}
          locked={card.locked}
          sizeClass="h-24 w-24"
        />
      </div>

      {/* Titolo carta */}
      <p
        className={`mt-3 line-clamp-2 text-[15px] font-extrabold leading-tight ${
          card.locked ? "text-slate-400" : "text-text"
        }`}
      >
        {card.title}
      </p>
    </div>
  );
}
