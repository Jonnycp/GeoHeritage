import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import { Icon } from "@iconify/react";
import Button from "../../components/ui/Button";
import {
  getRouteById,
  type RouteStop,
} from "../../data/routes";
import StopIsland from "../../components/brand/StopIsland";
import NoRoute from "../../components/route/NoRoute";
import clouds from "../../../assets/clouds.svg";
import BackButton from "../../components/ui/BackButton";
import ProgressBar from "../../components/ui/ProgressBar";

interface RouteProgress {
  completedStops: number;
  points: number;
  starsByStopId: Record<number, number>;
}

const PROGRESS_STORAGE_KEY = "geoheritage:route-progress";
const GEOFENCE_ENTER_METERS = 20;

function getDefaultProgress(routeId: number, totalStops: number): RouteProgress {
  if (routeId === 1 && totalStops >= 3) {
    return {
      completedStops: 2,
      points: 120,
      starsByStopId: { 1: 3, 2: 2 },
    };
  }

  return {
    completedStops: 0,
    points: 0,
    starsByStopId: {},
  };
}

function loadRouteProgress(routeId: number, totalStops: number): RouteProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return getDefaultProgress(routeId, totalStops);
    const parsed = JSON.parse(raw) as Record<string, RouteProgress>;
    const saved = parsed[String(routeId)];
    if (!saved || typeof saved.completedStops !== "number") {
      return getDefaultProgress(routeId, totalStops);
    }
    return {
      completedStops: Math.min(Math.max(0, saved.completedStops), totalStops),
      points: saved.points ?? 0,
      starsByStopId: saved.starsByStopId ?? {},
    };
  } catch {
    return getDefaultProgress(routeId, totalStops);
  }
}

function haversineMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const earthRadius = 6371000;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * earthRadius * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatDistanceLabel(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(1).replace(".", ",")} km`;
}

export default function TreasureMap() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const route = getRouteById(id);
  const isFromGame =
    (location.state as { from?: string } | null)?.from === "game";

  const [progress] = useState<RouteProgress>(() =>
    route
      ? loadRouteProgress(route.id, route.stops.length)
      : { completedStops: 0, points: 0, starsByStopId: {} }
  );
  const [userCoords, setUserCoords] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!("geolocation" in navigator)) return;

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        setUserCoords({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      },
      () => {
        // Ignora silenziosamente se permesso GPS negato o non disponibile
      },
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 8000 }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, []);

  const totalStops = route?.stops.length ?? 0;
  const completedCount = Math.min(progress.completedStops, totalStops);
  const completionPercent =
    totalStops > 0 ? Math.round((completedCount / totalStops) * 100) : 0;
  const cardsCount = completedCount;

  const nextStopOrder =
    completedCount < totalStops ? completedCount + 1 : null;
  const nextStop = route?.stops.find((s) => s.order === nextStopOrder) ?? null;

  const distanceToNextMeters = useMemo(() => {
    if (!userCoords || !nextStop) return null;
    return haversineMeters(
      userCoords.lat,
      userCoords.lng,
      nextStop.lat,
      nextStop.lng
    );
  }, [userCoords, nextStop]);

  const boardLayout = useMemo(() => {
    const stops = route?.stops ?? [];
    const rowHeight = 95;
    const topPadding = 56;
    const bottomPadding = 68;
    const width = 320;
    const height = Math.max(
      360,
      topPadding + bottomPadding + Math.max(0, stops.length - 1) * rowHeight
    );

    const nodes = stops.map((stop, idx) => {
      const isLeft = idx % 2 === 0;
      const xPercent = isLeft ? 28 : 72;
      const x = (xPercent / 100) * width;
      const y = height - bottomPadding - idx * rowHeight;
      return { stop, xPercent, x, y };
    });

    const pathSegments = nodes.slice(0, -1).map((from, idx) => {
      const to = nodes[idx + 1];
      const midY = (from.y + to.y) / 2;
      return `M ${from.x} ${from.y} C ${from.x} ${midY}, ${to.x} ${midY}, ${to.x} ${to.y}`;
    });

    return { width, height, nodes, pathSegments };
  }, [route]);

  if (!route) {
    return (
      <NoRoute />
    );
  }


  function handleStopPress(stop: RouteStop) {
    if (stop.order <= completedCount) {
      const stars = progress.starsByStopId[stop.id] ?? 3;
      setFeedback(
        `Tappa ${stop.order} (${stop.name}) completata · ${stars} stelle e carta sbloccata!`
      );
      return;
    }

    if (stop.order === nextStopOrder) {
      if (distanceToNextMeters !== null) {
        const insideZone = distanceToNextMeters <= GEOFENCE_ENTER_METERS;
        setFeedback(
          insideZone
            ? `Sei nella zona di ${stop.name}! Puoi iniziare la sfida.`
            : `Prossima tappa: ${stop.name} (a circa ${formatDistanceLabel(distanceToNextMeters)} da te).`
        );
      } else {
        setFeedback(
          `Prossima tappa da raggiungere: ${stop.name}. Avvicinati al luogo per giocare!`
        );
      }
      return;
    }

    setFeedback(
      `Tappa ${stop.order} (${stop.name}) bloccata: completa prima le tappe precedenti.`
    );
  }

  function handleContinue() {
    if (!route) return;
    if (isFromGame) {
      navigate(`/percorso/${route.id}/gioca`);
    } else {
      navigate(`/percorso/${route.id}/download`);
    }
  }

  return (
    <main className="relative flex min-h-dvh w-full flex-col overflow-hidden bg-bg px-4 pt-7 pb-6">
      {/* Nuvole decorative sullo sfondo */}
      <img
            src={clouds}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -z-10 w-full max-w-md object-contain"
          />
      {/* HUD superiore: Indietro + Barra avanzamento (%) + Punti + Carte */}
      <header className="relative z-20 flex items-center gap-2">
        <BackButton />
        <div
          className="flex flex-1 items-center gap-2 rounded-full bg-white/95 px-3 py-2 shadow-soft"
          aria-label={`Avanzamento percorso ${completionPercent}%`}
        >
          <span className="font-title text-xs font-bold text-secondary-darker">
            {completionPercent}%
          </span>
          <ProgressBar progress={completionPercent} className="m-0!" />
        </div>

        <Button variant="pill" className="disabled:opacity-100 disabled:shadow-soft" disabled>
           <Icon icon="lucide:star" className="h-3.5 w-3.5 text-primary" />
          {progress.points} pt
        </Button>
        <Button variant="pill" className="disabled:opacity-100 disabled:shadow-soft" disabled>
           <Icon icon="lucide:layers" className="h-3.5 w-3.5 text-secondary" />
          {cardsCount} {cardsCount === 1 ? "carta" : "carte"}
        </Button>
      </header>

      {/* Banner verde + Pergamena mappa del tesoro */}
      <div className="relative z-10 mt-5 flex flex-1 flex-col">
        {/* Nastro verde superiore con titolo percorso */}
        <div className="relative z-20 mx-auto -mb-5 flex items-center justify-center">
          {/* Code laterali del nastro */}
          <span
            aria-hidden="true"
            className="absolute -left-4 top-2 h-8 w-7 -skew-y-6 rounded-l-sm bg-[#3C9442]"
          />
          <span
            aria-hidden="true"
            className="absolute -right-4 top-2 h-8 w-7 skew-y-6 rounded-r-sm bg-[#3C9442]"
          />
          <div className="relative rounded-xl bg-[#54B959] px-6 py-2 shadow-[0_4px_0_#3C9442]">
            <h1 className="font-title text-base font-bold uppercase tracking-wide text-white drop-shadow-[0_1px_1px_rgba(22,56,74,0.45)]">
              {route.title}
            </h1>
          </div>
        </div>

        {/* Scheda pergamena */}
        <div className="relative flex-1 pt-8 rounded-[28px] border-[3.5px] border-paper-border bg-paper shadow-soft">
          <div
            className="relative mx-auto w-full max-w-sm"
            style={{ height: `${boardLayout.height}px` }}
          >
            {/* Aloni crema decorativi */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-8 left-4 h-40 w-40 rounded-full bg-white/30"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-2 bottom-16 h-44 w-44 rounded-full bg-white/30"
            />

            {/* Sentiero tratteggiato tra le tappe */}
            <svg
              viewBox={`0 0 ${boardLayout.width} ${boardLayout.height}`}
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              {boardLayout.pathSegments.map((d, idx) => (
                <path
                  key={idx}
                  d={d}
                  fill="none"
                  stroke="#8C5A2B"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  strokeDasharray="9 9"
                />
              ))}
            </svg>

            {/* Isole delle tappe */}
            {boardLayout.nodes.map(({ stop, xPercent, y }) => {
              const state =
                stop.order <= completedCount
                  ? "completed"
                  : stop.order === nextStopOrder
                    ? "current"
                    : "locked";

              return (
                <div
                  key={stop.id}
                  style={{
                    left: `${xPercent}%`,
                    top: `${y}px`,
                  }}
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                >
                  <StopIsland
                    stop={stop}
                    state={state}
                    stars={progress.starsByStopId[stop.id] ?? 3}
                    onClick={() => handleStopPress(stop)}
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Pillola tappe completate sovrapposta al bordo inferiore */}
        <div className="relative z-20 -mt-4 flex justify-center">
          <div className="flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-extrabold text-text shadow-soft">
            <Icon
              icon="lucide:check"
              className="h-4 w-4 text-[#248A4D] stroke-3"
            />
            <span>
              {completedCount} di {totalStops} tappe completate
            </span>
          </div>
        </div>
      </div>

      {/* Feedback contestuale e pulsante "Continua: tappa N" */}
      <div className="relative z-20 mt-3 flex flex-col gap-2.5">
        {feedback && (
          <div
            role="status"
            className="flex items-center mx-2 justify-between gap-2 rounded-2xl bg-alert px-3.5 py-2 text-xs font-bold text-text shadow-soft"
          >
            <span>{feedback}</span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              aria-label="Chiudi avviso"
              className="shrink-0 text-text-darker"
            >
              <Icon icon="lucide:x" className="h-4 w-4" />
            </button>
          </div>
        )}

        <Button variant="primary" onClick={handleContinue}>
          {isFromGame
            ? nextStop
              ? `Continua: tappa ${nextStop.order}`
              : "Percorso completato!"
            : "Inizia la partita!"}
        </Button>
      </div>
    </main>
  );
}
