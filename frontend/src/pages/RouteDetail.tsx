import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { Icon } from "@iconify/react";
import Button from "../components/ui/Button";
import ExploreMap, { type MapStop } from "../components/map/Exploremap";
import { getRouteById, type RouteStop } from "../data/routes";
import RouteDetailPill from "../components/route/RouteDetailPill";

//TODO: correggere
const FAVORITES_STORAGE_KEY = "geoheritage:favorite-routes";
const OFFLINE_STORAGE_KEY = "geoheritage:offline-routes";

function readStoredIds(key: string): number[] {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.map(Number) : [];
  } catch {
    return [];
  }
}

function toggleStoredId(key: string, id: number): boolean {
  const current = readStoredIds(key);
  const exists = current.includes(id);
  const next = exists ? current.filter((item) => item !== id) : [...current, id];
  try {
    localStorage.setItem(key, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
  return !exists;
}

export default function RouteDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const route = getRouteById(id);

  const [isFavorite, setIsFavorite] = useState(() =>
    route ? readStoredIds(FAVORITES_STORAGE_KEY).includes(route.id) : false
  );
  const isOfflineReady = route
    ? readStoredIds(OFFLINE_STORAGE_KEY).includes(route.id)
    : false;
  const [selectedStop, setSelectedStop] = useState<RouteStop | null>(null);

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

  function handleBack() {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/home");
    }
  }

  function handleToggleFavorite() {
    if (!route) return;
    const next = toggleStoredId(FAVORITES_STORAGE_KEY, route.id);
    setIsFavorite(next);
  }

  function handleDownloadAndStart() {
    if (!route) return;
    navigate(`/percorso/${route.id}/download`);
  }

  if (!route) {
    return (
      <div className="flex min-h-dvh w-full flex-col items-center justify-center bg-bg px-6 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-secondary-darker">
          <Icon icon="lucide:map-pin-off" className="h-8 w-8" />
        </div>
        <h1 className="mt-4 font-title text-2xl font-bold text-text">
          Percorso non trovato
        </h1>
        <p className="mt-2 text-sm font-semibold text-text-darker">
          Il percorso selezionato non è più disponibile.
        </p>
        <div className="mt-6 w-full max-w-xs">
          <Button variant="primary" onClick={() => navigate("/home")}>
            Torna alla mappa
          </Button>
        </div>
      </div>
    );
  }

  const formattedRating = route.rating.toFixed(1).replace(".", ",");
  const formattedDistance = `${route.routeDistanceKm.toFixed(1).replace(".", ",")} km`;

  return (
    <div className="flex min-h-dvh w-full flex-col bg-white">
      {/* Copertina superiore (stessa immagine della card percorso) */}
      <div className="relative h-[30dvh] min-h-62.5 max-h-85 w-full shrink-0 bg-bg">
        <img
          src={route.imageUrl}
          alt={route.title}
          className="h-full w-full object-cover"
        />

        <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-linear-to-b from-black/15 to-transparent" />

        {/* Pulsanti circolari Indietro e Preferiti */}
        <header className="fixed inset-x-0 top-0 z-10 flex items-center justify-between px-4 pt-9">
          <button
            type="button"
            onClick={handleBack}
            aria-label="Torna indietro"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white/95 text-text shadow-soft backdrop-blur-sm transition-transform active:scale-95 pointer-events-auto"
          >
            <Icon icon="lucide:chevron-left" className="h-6 w-6" />
          </button>

          <button
            type="button"
            onClick={handleToggleFavorite}
            aria-label={
              isFavorite ? "Rimuovi dai preferiti" : "Aggiungi ai preferiti"
            }
            aria-pressed={isFavorite}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white/95 shadow-soft backdrop-blur-sm transition-transform active:scale-95 pointer-events-auto"
          >
            <Icon
              icon="lucide:heart"
              className={`h-5 w-5 transition-colors ${isFavorite
                ? "text-[#ff5a5f] [&_path]:fill-current"
                : "text-text"
                }`}
            />
          </button>
        </header>
      </div>

      {/* Scheda bianca arrotondata sovrapposta alla copertina */}
      <main className="relative z-10 -mt-7 flex flex-1 flex-col rounded-t-4xl bg-white px-6 pt-6 pb-8 shadow-soft">
        {/* Titolo e sottotitolo */}
        <h1 className="font-title text-[26px] font-bold leading-tight text-text">
          {route.title}
        </h1>
        <p className="mt-1 mb-2 text-sm font-semibold text-text-darker">
          Offerto da {route.provider}
        </p>

        {/* Valutazione e giocate */}
        <div className="mt-2.5 flex items-center gap-2">
          <div
            className="flex items-center gap-0.5 text-primary"
            aria-label={`Valutazione ${formattedRating} su 5`}
          >
            {Array.from({ length: 5 }, (_, index) => {
              const fillPercent = Math.max(
                0,
                Math.min(1, route.rating - index)
              ) * 100;

              return (
                <span key={index} className="relative h-4 w-4 shrink-0">
                  <Icon
                    icon="lucide:star"
                    className="h-4 w-4 text-primary/40"
                  />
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

        {/* Schede Durata e Distanza */}
        <div className="mt-5 grid grid-cols-2 gap-3">
          <RouteDetailPill label="Durata" value={`${route.durationMinutes} min`} icon="lucide:clock" />
          <RouteDetailPill label="Distanza" value={formattedDistance} icon="lucide:route" />
        </div>

        {/* Sezione tappe sulla mini-mappa */}
        <section className="mt-5 mb-16" aria-labelledby="route-stops-heading">
          <div className="flex items-center justify-between">
            <h2
              id="route-stops-heading"
              className="font-title text-lg font-bold text-text"
            >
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
              selectedStopId={selectedStop?.id ?? null}
              onSelectStop={(clicked) => {
                const matched =
                  route.stops.find((stop) => stop.id === clicked.id) ?? null;
                setSelectedStop((prev) =>
                  prev?.id === matched?.id ? null : matched
                );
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

        {/* Azioni principali */}
        <footer className="mt-auto w-full flex gap-3.5 pt-7 px-4 z-30 fixed inset-x-0 bottom-5">
          <Button
              variant="primary"
              className=""
              onClick={handleDownloadAndStart}
            >
              {isOfflineReady ? "Pronto per iniziare" : "Scarica e inizia"}
            </Button>

            <Button
              variant="secondary"
              aria-label="Anteprima mappa del percorso"
              className="flex flex-1 px-4 justify-center items-center"
              onClick={() =>
                navigate(`/percorso/${route.id}/mappa`, {
                  state: { from: "detail" },
                })
              }
            >
              <Icon
                icon="gis:pirate-map"
                className="h-7 w-7 text-secondary-darker"
              />
            </Button>
        </footer>
      </main>
    </div>
  );
}
