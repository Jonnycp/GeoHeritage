import { useMemo, useState } from "react";
import BottomNavBar from "../components/ui/BottomNavBar";
import CollectionCardTile, {
  CardThumbnail,
  type CollectibleCardItem,
} from "../components/ui/CollectionCardTile";

export interface RouteCollectionSummary {
  id: string;
  label: string;
  unlockedCount: number;
  totalCount: number;
}

export interface CardsPageProps {
  initialCards?: CollectibleCardItem[];
  routes?: RouteCollectionSummary[];
  totalCatalogCount?: number; // es. 40 carte totali dal DB
  unlockedCatalogCount?: number; // opzionale se dal DB arrivano paginate
  onToggleFavorite?: (cardId: string | number, nextValue: boolean) => void;
  onSelectCard?: (card: CollectibleCardItem) => void;
}

const MOCK_ROUTES: RouteCollectionSummary[] = [
  { id: "san-nicola", label: "San Nicola", unlockedCount: 3, totalCount: 5 },
  { id: "bari-tavola", label: "Bari a tavola", unlockedCount: 3, totalCount: 6 },
  { id: "il-borgo", label: "Il borgo", unlockedCount: 0, totalCount: 5 },
];

const MOCK_CARDS: CollectibleCardItem[] = [
  {
    id: "basilica",
    title: "Basilica",
    routeId: "san-nicola",
    routeName: "San Nicola",
    accentTone: "sand",
    unlocked: true,
    isNew: true,
    isFavorite: false,
    rarityPercent: 42,
    unlockedLabel: "OGGI",
  },
  {
    id: "arco-basso",
    title: "Arco Basso",
    routeId: "san-nicola",
    routeName: "San Nicola",
    accentTone: "terracotta",
    unlocked: true,
    isFavorite: true,
    rarityPercent: 8,
    unlockedLabel: "2 GIORNI FA",
  },
  {
    id: "piazza-mercantile",
    title: "Piazza Mercantile",
    routeId: "san-nicola",
    routeName: "San Nicola",
    accentTone: "lavender",
    unlocked: true,
    isFavorite: false,
    rarityPercent: 27,
  },
  {
    id: "cattedrale",
    title: "Cattedrale",
    routeId: "san-nicola",
    routeName: "San Nicola",
    accentTone: "sand",
    unlocked: false,
    isFavorite: false,
  },
  {
    id: "focaccia-barese",
    title: "Panificio Fiore",
    routeId: "bari-tavola",
    routeName: "Bari a tavola",
    accentTone: "terracotta",
    unlocked: true,
    isFavorite: true,
    rarityPercent: 19,
  },
  {
    id: "orecchiette",
    title: "Via delle Orecchiette",
    routeId: "bari-tavola",
    routeName: "Bari a tavola",
    accentTone: "sand",
    unlocked: true,
    isFavorite: false,
    rarityPercent: 31,
  },
  {
    id: "mercato-pesce",
    title: "Molo San Nicola",
    routeId: "bari-tavola",
    routeName: "Bari a tavola",
    accentTone: "lavender",
    unlocked: false,
    isFavorite: false,
  },
  {
    id: "teatro-petruzzelli",
    title: "Teatro Petruzzelli",
    routeId: "il-borgo",
    routeName: "Il borgo",
    accentTone: "lavender",
    unlocked: false,
    isFavorite: false,
  },
];

type MainFilterTab = "all" | "routes" | "favorites";

export default function Cards({
  initialCards = MOCK_CARDS,
  routes = MOCK_ROUTES,
  totalCatalogCount = 40,
  unlockedCatalogCount = 14,
  onToggleFavorite,
  onSelectCard,
}: CardsPageProps) {
  const [cards, setCards] = useState<CollectibleCardItem[]>(initialCards);
  const [activeTab, setActiveTab] = useState<MainFilterTab>("all");
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(
    routes[0]?.id ?? null
  );
  const [previewCard, setPreviewCard] = useState<CollectibleCardItem | null>(
    null
  );

  // Calcolo progresso collezione
  const unlockedCount = unlockedCatalogCount;
  const progressPercent =
    totalCatalogCount > 0
      ? Math.min(100, Math.round((unlockedCount / totalCatalogCount) * 100))
      : 0;

  // Ultime / più rare calcolate dinamicamente dalle carte sbloccate
  const latestCard = useMemo(
    () =>
      cards.find((c) => c.unlocked && c.isNew) ??
      cards.find((c) => c.unlocked) ??
      null,
    [cards]
  );

  const rarestCard = useMemo(() => {
    const withRarity = cards.filter(
      (c) => c.unlocked && typeof c.rarityPercent === "number"
    );
    if (withRarity.length === 0) return null;
    return withRarity.reduce((rarest, curr) =>
      (curr.rarityPercent ?? 100) < (rarest.rarityPercent ?? 100) ? curr : rarest
    );
  }, [cards]);

  // Filtro combinato per tab principale + percorso
  const visibleCards = useMemo(() => {
    return cards.filter((card) => {
      if (activeTab === "favorites") {
        return card.unlocked && Boolean(card.isFavorite);
      }
      if (selectedRouteId) {
        return card.routeId === selectedRouteId;
      }
      return true;
    });
  }, [cards, activeTab, selectedRouteId]);

  function handleToggleFavorite(cardId: string | number) {
    setCards((prev) =>
      prev.map((card) => {
        if (card.id !== cardId) return card;
        const nextVal = !card.isFavorite;
        onToggleFavorite?.(cardId, nextVal);
        return { ...card, isFavorite: nextVal };
      })
    );

    setPreviewCard((curr) =>
      curr && curr.id === cardId
        ? { ...curr, isFavorite: !curr.isFavorite }
        : curr
    );
  }

  function handleCardClick(card: CollectibleCardItem) {
    if (onSelectCard) {
      onSelectCard(card);
    } else {
      setPreviewCard(card);
    }
  }

  function handleSelectRouteChip(routeId: string) {
    // In modalità "Tutte", ricliccare il percorso attivo lo deseleziona per mostrarle tutte
    if (activeTab === "all" && selectedRouteId === routeId) {
      setSelectedRouteId(null);
      return;
    }
    setSelectedRouteId(routeId);
  }

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-gradient-to-b from-[#0e6b66] via-[#125560] to-[#134658]">
      {/* 1. HEADER SCURO CON PROGRESSO + CARD ULTIMA E PIÙ RARA */}
      <header className="shrink-0 px-4 pt-10 pb-5 text-white">
        <h1 className="text-center text-[22px] font-extrabold tracking-tight">
          Le mie carte
        </h1>

        {/* Contatore grande + percentuale */}
        <div className="mt-4 flex items-baseline justify-between">
          <div className="flex items-baseline gap-1.5">
            <span className="text-4xl font-extrabold leading-none tabular-nums text-[#f9c835]">
              {unlockedCount}
            </span>
            <span className="text-sm font-bold text-white/85">
              / {totalCatalogCount} carte
            </span>
          </div>

          <span className="text-sm font-extrabold tabular-nums text-white">
            {progressPercent}%
          </span>
        </div>

        {/* Barra progresso giallo -> arancione */}
        <div className="mt-2.5 h-3 w-full overflow-hidden rounded-full bg-white/15">
          <div
            style={{ width: `${progressPercent}%` }}
            className="h-full rounded-full bg-gradient-to-r from-[#f9c835] to-primary transition-all duration-500"
          />
        </div>

        {/* Due box in evidenza: ULTIMA e PIÙ RARA */}
        <div className="mt-4 grid grid-cols-2 gap-3">
          {/* Box ULTIMA */}
          <div className="flex flex-col justify-between rounded-[22px] border border-white/20 bg-white/10 p-3.5 backdrop-blur-xs">
            <div>
              <p className="text-[10px] font-extrabold tracking-wider text-white/65 uppercase">
                ULTIMA
              </p>
              <p className="mt-1 truncate text-base font-extrabold leading-tight text-white">
                {latestCard?.title ?? "Nessuna"}
              </p>
            </div>

            {latestCard && (
              <div className="mt-2.5 flex">
                <span className="inline-flex items-center rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-extrabold tracking-wide text-white uppercase">
                  {latestCard.unlockedLabel ?? "RECENTE"}
                </span>
              </div>
            )}
          </div>

          {/* Box PIÙ RARA */}
          <div className="flex items-center justify-between gap-2 rounded-[22px] border border-white/20 bg-white/10 p-3.5 backdrop-blur-xs">
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-extrabold tracking-wider text-white/65 uppercase">
                PIÙ RARA
              </p>
              <p className="mt-1 truncate text-base font-extrabold leading-tight text-white">
                {rarestCard?.title ?? "—"}
              </p>

              {rarestCard && typeof rarestCard.rarityPercent === "number" && (
                <div className="mt-2.5 flex">
                  <span className="inline-flex items-center rounded-full bg-[#8b6ce8] px-2.5 py-0.5 text-[10px] font-extrabold text-white">
                    {rarestCard.rarityPercent}%
                  </span>
                </div>
              )}
            </div>

            {rarestCard && (
              <div className="shrink-0 rounded-full border-2 border-white/80 p-0.5">
                <CardThumbnail
                  imageUrl={rarestCard.imageUrl}
                  title={rarestCard.title}
                  accentTone={rarestCard.accentTone}
                  sizeClass="h-12 w-12"
                />
              </div>
            )}
          </div>
        </div>
      </header>

      {/* 2. FOGLIO BIANCO ARROTONDATO CON FILTRI E GRIGLIA CARTE */}
      <main className="flex min-h-0 flex-1 flex-col rounded-t-[32px] bg-white px-4 pt-4">
        {/* Switcher principale: Tutte / Percorsi / Preferite */}
        <div className="flex shrink-0 items-center rounded-full bg-[#e4f4f1] p-1">
          {(
            [
              { id: "all", label: "Tutte" },
              { id: "routes", label: "Percorsi" },
              { id: "favorites", label: "Preferite" },
            ] as const
          ).map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  if (tab.id === "routes" && !selectedRouteId && routes[0]) {
                    setSelectedRouteId(routes[0].id);
                  }
                }}
                className={`flex-1 cursor-pointer rounded-full py-2.5 text-sm font-extrabold transition-all ${
                  isActive
                    ? "bg-[#1aa994] text-white shadow-xs"
                    : "text-text/65"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Pillole dei percorsi (nascoste solo in "Preferite") */}
        {activeTab !== "favorites" && (
          <div className="mt-3 flex shrink-0 gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {routes.map((route) => {
              const isSelected = selectedRouteId === route.id;
              return (
                <button
                  key={route.id}
                  type="button"
                  onClick={() => handleSelectRouteChip(route.id)}
                  className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-extrabold transition-colors ${
                    isSelected
                      ? "bg-[#153143] text-white"
                      : "bg-[#e7f5f2] text-text"
                  }`}
                >
                  <span>{route.label}</span>
                  <span
                    className={`tabular-nums ${
                      isSelected ? "text-white/80" : "text-text/50"
                    }`}
                  >
                    {route.unlockedCount}/{route.totalCount}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Griglia 2 colonne scrollabile */}
        <div className="mt-3.5 min-h-0 flex-1 overflow-y-auto pb-28">
          {visibleCards.length > 0 ? (
            <div className="grid grid-cols-2 gap-3.5">
              {visibleCards.map((card) => (
                <CollectionCardTile
                  key={card.id}
                  card={card}
                  onToggleFavorite={handleToggleFavorite}
                  onSelect={handleCardClick}
                />
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-[24px] bg-[#f4f8f7] px-5 py-8 text-center text-sm font-semibold text-text/60">
              {activeTab === "favorites"
                ? "Non hai ancora carte preferite. Tocca il cuoricino su una carta sbloccata!"
                : "Nessuna carta in questo percorso."}
            </div>
          )}
        </div>
      </main>

      {/* 3. BOTTOM NAV BAR FISSA IN BASSO */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 px-4 pb-5">
        <div className="pointer-events-auto">
          <BottomNavBar activeTab="cards" />
        </div>
      </div>

      {/* 4. MODALE DETTAGLIO CARTA AL CLICK */}
      {previewCard && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setPreviewCard(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-6 backdrop-blur-[2px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xs rounded-[28px] bg-white p-6 text-center shadow-2xl"
          >
            <div className="flex justify-center">
              <CardThumbnail
                imageUrl={previewCard.imageUrl}
                title={previewCard.title}
                locked={!previewCard.unlocked}
                accentTone={previewCard.accentTone}
                sizeClass="h-32 w-32"
              />
            </div>

            <p className="mt-4 text-xs font-extrabold tracking-wide text-secondary-darker uppercase">
              {previewCard.routeName}
            </p>
            <h2 className="mt-1 text-xl font-extrabold text-text">
              {previewCard.title}
            </h2>

            <p className="mt-1.5 text-xs font-semibold text-text/60">
              {previewCard.unlocked
                ? previewCard.rarityPercent
                  ? `Posseduta solo dal ${previewCard.rarityPercent}% degli esploratori`
                  : "Carta sbloccata nella tua collezione"
                : "Completa questa tappa del percorso per sbloccarla!"}
            </p>

            <div className="mt-5 flex gap-2.5">
              {previewCard.unlocked && (
                <button
                  type="button"
                  onClick={() => handleToggleFavorite(previewCard.id)}
                  className={`flex-1 cursor-pointer rounded-full py-3 text-sm font-bold transition-transform active:scale-95 ${
                    previewCard.isFavorite
                      ? "bg-[#feeceb] text-[#e85d75]"
                      : "bg-slate-100 text-text"
                  }`}
                >
                  {previewCard.isFavorite ? "Preferita ♥" : "Aggiungi ♥"}
                </button>
              )}

              <button
                type="button"
                onClick={() => setPreviewCard(null)}
                className="flex-1 cursor-pointer rounded-full bg-primary py-3 text-sm font-bold text-white shadow-soft active:scale-95"
              >
                Chiudi
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}