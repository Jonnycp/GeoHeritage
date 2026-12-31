import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { Icon } from "@iconify/react";
import type { RouteSummary } from "@geoheritage/types";
import ExploreMap from "../../components/map/Exploremap";
import type { MapStop } from "../../components/map/MapMarker";
import NoRoute from "../../components/route/NoRoute";
import RouteDetailPill from "../../components/route/RouteDetailPill";
import BackButton from "../../components/ui/BackButton";
import Button from "../../components/ui/Button";
import Spinner from "../../components/ui/Spinner";
import { favoriteRoutes, game, poiRepository } from "../../composition";
import { useAsync, useFavoriteRoutes } from "../../hooks/useStores";

type SummaryStop = RouteSummary["stops"][number];

export default function RouteDetail() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const favIds = useFavoriteRoutes();
  const [selectedStop, setSelectedStop] = useState<SummaryStop | null>(null);

  const query = useAsync(
    async () => {
      const [summary, pkg, run] = await Promise.all([
        poiRepository.getRouteSummary(id),
        poiRepository.getRoutePackage(id),
        game.activeRun(id),
      ]);
      return { summary, hasPackage: Boolean(pkg), hasActiveRun: Boolean(run) };
    },
    [id],
  );

  const route = query.data?.summary ?? null;
  const isOfflineReady = query.data?.hasPackage ?? false;
  const hasActiveRun = query.data?.hasActiveRun ?? false;
  const isFavorite = route ? favIds.includes(route.id) : false;

  const mapStops = useMemo<MapStop[]>(() => {
    if (!route) return [];
    return route.stops.map((stop) => ({
      id: stop.id,
      order: stop.order,
      name: `${stop.order}. ${stop.name}`,
      lat: stop.lat,
      lng: stop.lng,
      color: stop.color,
    }));
  }, [route]);

  if (query.loading && !route) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-bg">
        <Spinner label="Carico il percorso…" />
      </main>
    );
  }

  if (!route) {
    return <NoRoute />;
  }

  const formattedRating = route.rating.toFixed(1).replace(".", ",");
  const formattedDistance = `${route.distanceKm.toFixed(1).replace(".", ",")} km`;

  function handlePrimaryAction() {
    if (!route) return;
    if (isOfflineReady) {
      navigate(`/percorso/${route.id}/gioca`);
    } else {
      navigate(`/percorso/${route.id}/download`);
    }
  }

  return (
    <div className="flex min-h-dvh w-full flex-col bg-white">
      <div className="relative h-[30dvh] min-h-62.5 max-h-85 w-full shrink-0 bg-linear-to-br from-secondary/30 to-primary/20">
        {route.imageUrl && (
          <img
            src={route.imageUrl}
            alt={route.title}
            className="h-full w-full object-cover"
          />
        )}

        <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-linear-to-b from-black/15 to-transparent" />

        <header className="fixed inset-x-0 top-0 z-10 flex items-center justify-between px-4 pt-9">
          <BackButton />
          <button
            type="button"
            onClick={() => favoriteRoutes.toggle(route.id)}
            aria-label={isFavorite ? "Rimuovi dai preferiti" : "Aggiungi ai preferiti"}
            aria-pressed={isFavorite}
            className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full bg-white/95 shadow-soft backdrop-blur-sm transition-transform active:scale-95"
          >
            <Icon
              icon="lucide:heart"
              className={`h-5 w-5 transition-colors ${
                isFavorite ? "text-[#ff5a5f] [&_path]:fill-current" : "text-text"
              }`}
            />
          </button>
        </header>
      </div>

      <main className="relative z-10 -mt-7 flex flex-1 flex-col rounded-t-4xl bg-white px-6 pt-6 pb-8 shadow-soft">
        <h1 className="font-title text-[26px] font-bold leading-tight text-text">
          {route.title}
        </h1>
        <p className="mt-1 mb-2 text-sm font-semibold text-text-darker">
          Offerto da {route.ente.name}
        </p>

        <div className="mt-2.5 flex items-center gap-2">
          <div
            className="flex items-center gap-0.5 text-primary"
            aria-label={`Valutazione ${formattedRating} su 5`}
          >
            {Array.from({ length: 5 }, (_, index) => {
              const fillPercent = Math.max(0, Math.min(1, route.rating - index)) * 100;
              return (
                <span key={index} className="relative h-4 w-4 shrink-0">
                  <Icon icon="lucide:star" className="h-4 w-4 text-primary/40" />
                  {fillPercent > 0 && (
                    <span
                      className="absolute inset-y-0 left-0 overflow-hidden"
                      style={{ width: `${fillPercent}%` }}
                    >
                      <Icon
                        icon="lucide:star"
                        className="h-4 w-4 min-w-4 text-primary **:fill-current"
                      />
                    </span>
                  )}
                </span>
              );
            })}
          </div>
          <span className="text-sm font-bold text-text-darker">
            {formattedRating} - {route.plays} giocatori hanno già partecipato
          </span>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <RouteDetailPill
            label="Durata"
            value={`${route.durationMinutes} min`}
            icon="lucide:clock"
          />
          <RouteDetailPill
            label="Distanza"
            value={formattedDistance}
            icon="lucide:route"
          />
        </div>

        <section className="mt-5 mb-16" aria-labelledby="route-stops-heading">
          <div className="flex items-center justify-between">
            <h2 id="route-stops-heading" className="font-title text-lg font-bold text-text">
              Le {route.stops.length} tappe
            </h2>
            <span className="text-xs font-semibold text-text-darker">
              Tocca un numero per scoprire di che tappa si tratta
            </span>
          </div>

          <div className="relative mt-3 h-48 w-full overflow-hidden rounded-3xl border-2 border-secondary/20 shadow-soft">
            <ExploreMap
              key={route.id}
              stops={mapStops}
              showGeolocate={false}
              showLabels={false}
              fitBounds
              selectedStopId={selectedStop?.id}
              onSelectStop={(clicked) => {
                const matched =
                  route.stops.find((stop) => stop.id === clicked.id) ?? null;
                setSelectedStop((prev) => (prev?.id === matched?.id ? null : matched));
              }}
            />
          </div>

          {selectedStop && (
            <div className="mt-2.5 flex items-center justify-between rounded-2xl bg-secondary/10 px-3.5 py-2 text-xs font-bold text-secondary-darker">
              <span>
                Tappa {selectedStop.order}: {selectedStop.name}
              </span>
              <button
                type="button"
                onClick={() => setSelectedStop(null)}
                aria-label="Chiudi dettaglio tappa"
                className="ml-2 text-text-darker"
              >
                <Icon icon="lucide:x" className="h-4 w-4" />
              </button>
            </div>
          )}
        </section>

        <footer className="fixed inset-x-0 bottom-5 z-30 mt-auto flex w-full gap-3.5 px-4 pt-7">
          <Button variant="primary" onClick={handlePrimaryAction}>
            {hasActiveRun
              ? "Continua la partita"
              : isOfflineReady
                ? "Inizia a giocare"
                : "Scarica e inizia"}
          </Button>

          <Button
            variant="secondary"
            aria-label="Anteprima mappa del percorso"
            className="flex flex-1 items-center justify-center px-4"
            onClick={() =>
              navigate(`/percorso/${route.id}/mappa`, {
                state: { from: "detail" },
              })
            }
          >
            <Icon icon="gis:pirate-map" className="h-7 w-7 text-secondary-darker" />
          </Button>
        </footer>
      </main>
    </div>
  );
}
