import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { Icon } from "@iconify/react";
import Button from "../components/ui/Button";
import ExploreMap, { type MapStop } from "../components/ui/Exploremap";
import { getRouteById, type RouteStop } from "../data/routes";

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

function markStoredId(key: string, id: number) {
  const current = readStoredIds(key);
  if (current.includes(id)) return;
  try {
    localStorage.setItem(key, JSON.stringify([...current, id]));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

export default function RouteDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const route = getRouteById(id);

  const [isFavorite, setIsFavorite] = useState(() =>
    route ? readStoredIds(FAVORITES_STORAGE_KEY).includes(route.id) : false
  );
  const [downloadState, setDownloadState] = useState<
    "idle" | "downloading" | "ready"
  >(() =>
    route && readStoredIds(OFFLINE_STORAGE_KEY).includes(route.id)
      ? "ready"
      : "idle"
  );
  const [selectedStop, setSelectedStop] = useState<RouteStop | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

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
    if (!route || downloadState === "downloading") return;

    if (downloadState === "ready") {
      setStatusMessage("Percorso già disponibile offline! Avvio pronto.");
      return;
    }

    setDownloadState("downloading");
    setStatusMessage("Salvataggio mappe e tappe per l'uso offline...");

    window.setTimeout(() => {
      markStoredId(OFFLINE_STORAGE_KEY, route.id);
      setDownloadState("ready");
      setStatusMessage("Percorso scaricato! Pronto per giocare anche offline.");
    }, 600);
  }

  if (!route) {
    return (
      <div className="flex min-h-dvh w-full flex-col items-center justify-center bg-white px-6 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary/15 text-secondary-darker">
          <Icon icon="lucide:map-pin-off" className="h-8 w-8" />
        </div>
        <h1 className="mt-4 font-title text-2xl font-bold text-text">
          Percorso non trovato
        </h1>
        <p className="mt-2 text-sm font-semibold text-text-darker">
          Il percorso selezionato non è disponibile.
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
      <div className="relative h-[38dvh] min-h-[250px] max-h-[340px] w-full shrink-0 overflow-hidden bg-[#bfe3ee]">
        <img
          src={route.imageUrl}
          alt={route.title}
          className="h-full w-full object-cover"
        />

        <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/15 to-transparent" />

        {/* Pulsanti circolari Indietro e Preferiti */}
        <header className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-4 pt-9">
          <button
            type="button"
            onClick={handleBack}
            aria-label="Torna indietro"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white/95 text-text shadow-soft backdrop-blur-sm transition-transform active:scale-95"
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
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white/95 shadow-soft backdrop-blur-sm transition-transform active:scale-95"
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
      <main className="relative z-10 -mt-7 flex flex-1 flex-col rounded-t-[32px] bg-white px-6 pt-6 pb-8 shadow-[0_-4px_20px_rgb(22_56_74/0.08)]">
        {/* Titolo e sottotitolo */}
        <h1 className="font-title text-[26px] font-bold leading-tight text-text">
          {route.title}
        </h1>
        <p className="mt-1 text-sm font-semibold text-text-darker">
          Percorso offerto da {route.provider}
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
                        className="h-4 w-4 min-w-4 text-primary [&_*]:fill-current"
                      />
                    </span>
                  )}
                </span>
              );
            })}
          </div>
          <span className="text-sm font-bold text-text-darker">
            {formattedRating} · {route.plays} giocate
          </span>
        </div>

        {/* Schede Durata e Distanza */}
        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="flex items-center gap-3 rounded-2xl bg-[#E7F6F3] px-3.5 py-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary text-white">
              <Icon icon="lucide:clock" className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <span className="block text-xs font-semibold text-text-darker">
                Durata
              </span>
              <span className="block truncate text-[15px] font-extrabold text-text">
                {route.durationMinutes} minuti
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-2xl bg-[#E7F6F3] px-3.5 py-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary text-white">
              <Icon icon="lucide:route" className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <span className="block text-xs font-semibold text-text-darker">
                Distanza
              </span>
              <span className="block truncate text-[15px] font-extrabold text-text">
                {formattedDistance}
              </span>
            </div>
          </div>
        </div>

        {/* Sezione tappe sulla mini-mappa */}
        <section className="mt-5" aria-labelledby="route-stops-heading">
          <div className="flex items-center justify-between">
            <h2
              id="route-stops-heading"
              className="font-title text-lg font-bold text-text"
            >
              Le {route.stops.length} tappe
            </h2>
            <span className="text-xs font-semibold text-text-darker">
              Tocca un numero
            </span>
          </div>

          <div className="relative mt-3 h-48 w-full overflow-hidden rounded-3xl border-2 border-[#CDE9E3] shadow-soft">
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
        <div className="mt-auto flex flex-col gap-3.5 pt-7">
          {statusMessage && (
            <div
              role="status"
              className="flex items-center justify-center gap-2 rounded-2xl bg-alert px-4 py-2.5 text-center text-xs font-bold text-text"
            >
              <Icon
                icon={
                  downloadState === "downloading"
                    ? "lucide:loader-circle"
                    : "lucide:check-circle-2"
                }
                className={`h-4 w-4 shrink-0 text-secondary-darker ${downloadState === "downloading" ? "animate-spin" : ""
                  }`}
              />
              <span>{statusMessage}</span>
            </div>
          )}

          <div className="flex items-center gap-3">
            <Button
              variant="primary"
              className="flex-1"
              onClick={handleDownloadAndStart}
              disabled={downloadState === "downloading"}
            >
              {downloadState === "downloading"
                ? "Scaricamento..."
                : downloadState === "ready"
                  ? "Pronto offline · Inizia"
                  : "Scarica e inizia"}
            </Button>

            <Button
              variant="secondary"
              aria-label="Anteprima mappa stilizzata del percorso"
              className="!w-auto shrink-0 px-5 flex items-center justify-center"
              onClick={() =>
                setStatusMessage(
                  "Anteprima mappa stilizzata del percorso in arrivo!"
                )
              }
            >
              <Icon
                icon="gis:pirate-map"
                className="h-7 w-7 text-text"
              />
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
