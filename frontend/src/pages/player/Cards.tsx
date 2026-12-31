import { useMemo, useState } from "react";
import type { CollectedCard } from "@geoheritage/types";
import Modal from "../../components/layout/Modal";
import TabPills from "../../components/layout/TabPills";
import CardIllustration from "../../components/social/CardIllustration";
import CollectionCardTile from "../../components/social/CollectionCardTile";
import StatCard from "../../components/social/StatCard";
import Button from "../../components/ui/Button";
import Pills from "../../components/ui/Pills";
import ProgressBar from "../../components/ui/ProgressBar";
import Spinner from "../../components/ui/Spinner";
import { favoriteCards, socialRepository } from "../../composition";
import { useAsync, useFavoriteCards } from "../../hooks/useStores";

export default function Cards() {
  const query = useAsync(() => socialRepository.cards(), []);
  const favIds = useFavoriteCards();
  const [activeTab, setActiveTab] = useState<string>("all");
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const [previewCardId, setPreviewCardId] = useState<string | null>(null);

  const cards = useMemo<CollectedCard[]>(
    () => (query.data?.data ?? []).map((c) => ({ ...c, favorite: favIds.includes(c.id) })),
    [query.data, favIds],
  );

  const routeOptions = useMemo(() => {
    const map = new Map<string, { id: string; label: string; unlocked: number; total: number }>();
    for (const c of cards) {
      const prev = map.get(c.routeId) ?? { id: c.routeId, label: c.routeTitle, unlocked: 0, total: 0 };
      prev.total += 1;
      if (!c.locked) prev.unlocked += 1;
      map.set(c.routeId, prev);
    }
    return [...map.values()];
  }, [cards]);

  const effectiveRouteId = selectedRouteId ?? routeOptions[0]?.id ?? null;

  const totalCardsCount = cards.length;
  const unlockedCount = cards.filter((c) => !c.locked).length;
  const progressPercent =
    totalCardsCount > 0
      ? Math.min(100, Math.round((unlockedCount / totalCardsCount) * 100))
      : 0;

  const latestCard = useMemo(
    () =>
      cards
        .filter((c) => !c.locked && c.collectedAt)
        .sort((a, b) => Date.parse(b.collectedAt!) - Date.parse(a.collectedAt!))[0] ?? null,
    [cards],
  );

  const rarestCard = useMemo(() => {
    const withRarity = cards.filter((c) => !c.locked);
    if (withRarity.length === 0) return null;
    return withRarity.reduce((rarest, curr) =>
      curr.rarityPercent < rarest.rarityPercent ? curr : rarest,
    );
  }, [cards]);

  const visibleCards = useMemo(
    () =>
      cards.filter((card) => {
        if (activeTab === "favorites") return !card.locked && card.favorite;
        if (activeTab === "routes" && effectiveRouteId) return card.routeId === effectiveRouteId;
        return true;
      }),
    [cards, activeTab, effectiveRouteId],
  );

  const previewCard = previewCardId
    ? (cards.find((c) => c.id === previewCardId) ?? null)
    : null;

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-linear-to-b from-[#0e6b66] via-[#125560] to-[#134658]">
      <header className="shrink-0 px-4 pt-10 pb-5 text-white">
        <h1 className="text-center text-[22px] font-extrabold tracking-tight">
          Le mie carte
        </h1>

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

        <ProgressBar
          progress={progressPercent}
          className="mt-2 h-2 rounded-full *:bg-[#f9c835] *:shadow-[inset_0_-2px_0_#f9c835]"
        />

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
                ? { text: `${rarestCard.rarityPercent}%`, className: "bg-[#8b6ce8]" }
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

      <main className="flex min-h-0 flex-1 flex-col rounded-t-4xl bg-white px-4 pt-4">
        <TabPills
          tabs={[
            { id: "all", label: "Tutte" },
            { id: "routes", label: "Percorsi" },
            { id: "favorites", label: "Preferite" },
          ]}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
        />

        {activeTab === "routes" && routeOptions.length > 0 && (
          <div className="mt-3">
            <Pills
              variant="route"
              className="mt-3"
              options={routeOptions.map((route) => ({
                id: route.id,
                label: route.label,
                badge: `${route.unlocked}/${route.total}`,
              }))}
              selected={effectiveRouteId}
              onSelect={setSelectedRouteId}
            />
          </div>
        )}

        <div className="mt-3.5 min-h-0 flex-1 overflow-y-auto pb-28">
          {query.loading && cards.length === 0 ? (
            <Spinner label="Carico la collezione…" />
          ) : visibleCards.length > 0 ? (
            <div className="grid grid-cols-2 gap-3.5">
              {visibleCards.map((card) => (
                <CollectionCardTile
                  key={card.id}
                  card={card}
                  onToggleFavorite={(id) => favoriteCards.toggle(String(id))}
                  onSelect={(c) => setPreviewCardId(c.id)}
                />
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-3xl bg-secondary/10 px-5 py-8 text-center text-sm font-semibold text-text/60">
              {activeTab === "favorites"
                ? "Non hai ancora carte preferite. Tocca il cuoricino!"
                : "Completa una tappa per sbloccare la tua prima carta!"}
            </div>
          )}
        </div>
      </main>

      <Modal open={Boolean(previewCard)} onClose={() => setPreviewCardId(null)}>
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
                ? `Posseduta dal ${previewCard.rarityPercent}% degli esploratori`
                : "Completa questa tappa del percorso per sbloccarla!"}
            </p>

            <div className="mt-5 flex gap-2.5">
              {!previewCard.locked && (
                <Button
                  type="button"
                  onClick={() => favoriteCards.toggle(previewCard.id)}
                  className={`flex-1 cursor-pointer rounded-full py-3 text-sm font-bold shadow-soft transition-transform active:scale-95 ${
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
                onClick={() => setPreviewCardId(null)}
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
