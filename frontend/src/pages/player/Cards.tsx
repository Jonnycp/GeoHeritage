import { useMemo, useState } from "react";
import { MOCK_CARDS, MOCK_ROUTES } from "../../data/mockCards";
import CollectionCardTile from "../../components/social/CollectionCardTile";
import CardIllustration from "../../components/social/CardIllustration";
import ProgressBar from "../../components/ui/ProgressBar";
import StatCard from "../../components/social/StatCard";
import TabPills from "../../components/layout/TabPills";
import Modal from "../../components/layout/Modal";
import Button from "../../components/ui/Button";
import Pills from "../../components/ui/Pills";
import type { CollectedCard } from "@geoheritage/types";

export default function Cards() {
  const [cards, setCards] = useState<CollectedCard[]>(MOCK_CARDS);
  const [activeTab, setActiveTab] = useState<string>("all");
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(
    MOCK_ROUTES[0]?.id ?? null,
  );
  const [previewCard, setPreviewCard] = useState<CollectedCard | null>(null);

  // Calcolo progresso collezione
  const totalCardsCount = 40;
  const unlockedCount = 14;
  const progressPercent =
    totalCardsCount > 0
      ? Math.min(100, Math.round((unlockedCount / totalCardsCount) * 100))
      : 0;

  // Ultime / più rare calcolate dinamicamente dalle carte sbloccate
  const latestCard = useMemo(() => {
    if (!cards) return null;

    return (
      cards
        .filter((c) => !c.locked && c.collectedAt)
        .sort(
          (a, b) =>
            new Date(b.collectedAt!).getTime() -
            new Date(a.collectedAt!).getTime(),
        )[0] ?? null
    );
  }, [cards]);

  const rarestCard = useMemo(() => {
    const withRarity = cards.filter(
      (c) => !c.locked && typeof c.rarityPercent === "number",
    );
    if (withRarity.length === 0) return null;
    return withRarity.reduce((rarest, curr) =>
      (curr.rarityPercent ?? 100) < (rarest.rarityPercent ?? 100)
        ? curr
        : rarest,
    );
  }, [cards]);

  // Filtro combinato per tab principale + percorso
  const visibleCards = useMemo(() => {
    return cards.filter((card) => {
      if (activeTab === "favorites") {
        return !card.locked && Boolean(card.favorite);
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
        const nextVal = !card.favorite;
        return { ...card, favorite: nextVal };
      }),
    );

    setPreviewCard((curr) =>
      curr && curr.id === cardId ? { ...curr, favorite: !curr.favorite } : curr,
    );
  }

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-linear-to-b from-[#0e6b66] via-[#125560] to-[#134658]">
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
              / {totalCardsCount} carte
            </span>
          </div>

          <span className="text-sm font-extrabold tabular-nums text-white">
            {progressPercent}%
          </span>
        </div>

        {/* Barra progresso giallo -> arancione */}
        <ProgressBar
          progress={progressPercent}
          className="mt-2 h-2 rounded-full *:bg-[#f9c835] *:shadow-[inset_0_-2px_0_#f9c835]"
        />

        {/* Due box in evidenza: ULTIMA e PIÙ RARA */}
        <div className="mt-4 grid grid-cols-2 gap-3">
          <StatCard
            label="ULTIMA"
            value={latestCard?.title ?? "Nessuna"}
            badge={latestCard ? { text: "RECENTE" } : undefined}
          />

          <StatCard
            label="PIÙ RARA"
            value={rarestCard?.title ?? "—"}
            badge={
              rarestCard
                ? {
                    text: `${rarestCard.rarityPercent}%`,
                    className: "bg-[#8b6ce8]",
                  }
                : undefined
            }
            rightSlot={
              rarestCard && (
                <div className="rounded-full border-2 border-white/80 p-0.5">
                  <CardIllustration
                    illustrationKind={rarestCard.landmarkType}
                    imageUrl={rarestCard.imageUrl}
                    sizeClass="h-12 w-12"
                  />
                </div>
              )
            }
          />
        </div>
      </header>

      {/* 2. FOGLIO BIANCO ARROTONDATO CON FILTRI E GRIGLIA CARTE */}
      <main className="flex min-h-0 flex-1 flex-col rounded-t-4xl bg-white px-4 pt-4">
        {/* Switcher principale: Tutte / Percorsi / Preferite */}
        <TabPills
          tabs={[
            { id: "all", label: "Tutte" },
            { id: "routes", label: "Percorsi" },
            { id: "favorites", label: "Preferite" },
          ]}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
        />

        {/* Pillole dei percorsi (nascoste solo in "Preferite") */}
        {activeTab === "routes" && (
          <div className="mt-3">
            <Pills
              variant="route"
              className="mt-3"
              options={MOCK_ROUTES.map((route) => ({
                id: route.id,
                label: route.label,
                badge: `${route.unlockedCount}/${route.totalCount}`,
              }))}
              selected={selectedRouteId}
              onSelect={setSelectedRouteId}
            />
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
                  onSelect={() => setPreviewCard(card)}
                />
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-3xl bg-secondary/10 px-5 py-8 text-center text-sm font-semibold text-text/60">
              {activeTab === "favorites"
                ? "Non hai ancora carte preferite. Tocca il cuoricino!"
                : "Nessuna carta in questo percorso."}
            </div>
          )}
        </div>
      </main>

      <Modal open={Boolean(previewCard)} onClose={() => setPreviewCard(null)}>
        {previewCard && (
          <div className="text-center">
            <div className="flex justify-center">
              <CardIllustration
                illustrationKind={previewCard.landmarkType}
                imageUrl={previewCard.imageUrl}
                locked={previewCard.locked}
                sizeClass="h-32 w-32"
              />
            </div>

            <p className="mt-4 text-xs font-extrabold tracking-wide text-secondary-darker uppercase">
              {previewCard.routeTitle}
            </p>
            <h2 className="mt-1 text-xl font-extrabold text-text">
              {previewCard.title}
            </h2>

            <p className="mt-1.5 text-xs font-semibold text-text/60">
              {!previewCard.locked
                ? previewCard.rarityPercent
                  ? `Posseduta solo dal ${previewCard.rarityPercent}% degli esploratori`
                  : "Carta sbloccata nella tua collezione"
                : "Completa questa tappa del percorso per sbloccarla!"}
            </p>

            <div className="mt-5 flex gap-2.5">
              {!previewCard.locked && (
                <Button
                  type="button"
                  onClick={() => handleToggleFavorite(previewCard.id)}
                  className={`flex-1 cursor-pointer rounded-full py-3 text-sm font-bold transition-transform shadow-soft active:scale-95 ${
                    previewCard.favorite
                      ? "bg-[#feeceb]! text-[#e85d75]!"
                      : "bg-slate-100! text-text!"
                  }`}
                >
                  {previewCard.favorite ? "Preferita ♥" : "Aggiungi ♥"}
                </Button>
              )}

              <Button
                type="button"
                variant="primary"
                onClick={() => setPreviewCard(null)}
                className="flex-1 cursor-pointer rounded-full py-3 text-sm font-bold text-white shadow-soft active:scale-95"
              >
                Chiudi
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
