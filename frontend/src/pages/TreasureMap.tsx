import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import { Icon } from "@iconify/react";
import Button from "../components/ui/Button";
import {
  getRouteById,
  type RouteStop,
  type StopLandmarkType,
} from "../data/routes";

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

function LandmarkArt({
  type,
  isLocked,
}: {
  type: StopLandmarkType;
  isLocked: boolean;
}) {
  const colors = isLocked
    ? {
        light: "#E2E6E9",
        mid: "#D3D9DD",
        dark: "#C0C7CC",
        detail: "#8F989E",
        roof: "#AEB6BC",
      }
    : {
        light: "#F6E5CB",
        mid: "#E8C79F",
        dark: "#D4AA80",
        detail: "#7D5636",
        roof: "#DE7A54",
      };

  switch (type) {
    case "square":
      return (
        <g>
          {/* Palazzo civico con porticato e torretta */}
          <rect x="33" y="21" width="38" height="20" rx="2" fill={colors.mid} />
          <polygon points="31,21 52,14 73,21" fill={colors.roof} />
          <rect x="47" y="10" width="10" height="8" rx="1" fill={colors.light} />
          <circle cx="52" cy="14" r="2.2" fill={colors.detail} />
          {/* Tre archi del porticato */}
          <path d="M38 41 V33 A3.5 3.5 0 0 1 45 33 V41 Z" fill={colors.detail} />
          <path d="M48.5 41 V33 A3.5 3.5 0 0 1 55.5 33 V41 Z" fill={colors.detail} />
          <path d="M59 41 V33 A3.5 3.5 0 0 1 66 33 V41 Z" fill={colors.detail} />
          {/* Colonnina/fontana di piazza */}
          <rect x="76" y="34" width="5" height="8" rx="1" fill={colors.light} />
          <circle cx="78.5" cy="33" r="2.5" fill={colors.dark} />
        </g>
      );

    case "arch":
      return (
        <g>
          {/* Case bianche tipiche attorno all'arco */}
          <rect x="31" y="22" width="15" height="20" rx="1.5" fill={colors.light} />
          <rect x="64" y="22" width="15" height="20" rx="1.5" fill={colors.mid} />
          {/* Arco centrale */}
          <rect x="44" y="18" width="22" height="24" fill={colors.mid} />
          <polygon points="42,18 55,12 68,18" fill={colors.roof} />
          <path
            d="M48 42 V30 A7 7 0 0 1 62 30 V42 Z"
            fill={colors.detail}
          />
          {/* Finestre laterali */}
          <rect x="36" y="26" width="4" height="5" rx="0.8" fill={colors.detail} />
          <rect x="70" y="26" width="4" height="5" rx="0.8" fill={colors.detail} />
        </g>
      );

    case "basilica":
      return (
        <g>
          {/* Due campanili laterali */}
          <rect x="33" y="12" width="9" height="30" rx="1" fill={colors.dark} />
          <polygon points="32,12 37.5,6 43,12" fill={colors.roof} />
          <rect x="68" y="12" width="9" height="30" rx="1" fill={colors.dark} />
          <polygon points="67,12 72.5,6 78,12" fill={colors.roof} />
          {/* Corpo centrale basilica */}
          <rect x="41" y="19" width="28" height="23" fill={colors.light} />
          <polygon points="40,19 55,11 70,19" fill={colors.roof} />
          {/* Portale e bifora */}
          <path d="M51 42 V33 A4 4 0 0 1 59 33 V42 Z" fill={colors.detail} />
          <circle cx="55" cy="24" r="3" fill={colors.detail} />
        </g>
      );

    case "cathedral":
      return (
        <g>
          {/* Facciata alta a capanna */}
          <rect x="39" y="18" width="30" height="24" fill={colors.light} />
          <polygon points="37,18 54,7 71,18" fill={colors.roof} />
          {/* Rosone centrale */}
          <circle
            cx="54"
            cy="24"
            r="4.8"
            fill={colors.dark}
            stroke={colors.detail}
            strokeWidth="1.5"
          />
          {/* Portale */}
          <path d="M50 42 V34 A4 4 0 0 1 58 34 V42 Z" fill={colors.detail} />
          {/* Campanile slanciato */}
          <rect x="69" y="10" width="9" height="32" rx="1" fill={colors.mid} />
          <polygon points="68,10 73.5,3 79,10" fill={colors.roof} />
          <rect x="72" y="14" width="3" height="5" rx="0.8" fill={colors.detail} />
        </g>
      );

    case "castle":
      return (
        <g>
          {/* Torri angolari merlate */}
          <rect x="33" y="15" width="11" height="27" fill={colors.dark} />
          <rect x="66" y="15" width="11" height="27" fill={colors.dark} />
          {/* Corpo centrale fortezza */}
          <rect x="42" y="21" width="26" height="21" fill={colors.mid} />
          {/* Merlature */}
          <rect x="33" y="12" width="3" height="3" fill={colors.light} />
          <rect x="37" y="12" width="3" height="3" fill={colors.light} />
          <rect x="41" y="12" width="3" height="3" fill={colors.light} />
          <rect x="45" y="18" width="4" height="3" fill={colors.light} />
          <rect x="53" y="18" width="4" height="3" fill={colors.light} />
          <rect x="61" y="18" width="4" height="3" fill={colors.light} />
          <rect x="66" y="12" width="3" height="3" fill={colors.light} />
          <rect x="70" y="12" width="3" height="3" fill={colors.light} />
          <rect x="74" y="12" width="3" height="3" fill={colors.light} />
          {/* Portone fortificato */}
          <path d="M50 42 V31 A5 5 0 0 1 60 31 V42 Z" fill={colors.detail} />
        </g>
      );

    case "campus":
      return (
        <g>
          {/* Edificio neoclassico con timpano e colonne */}
          <rect x="34" y="21" width="42" height="21" rx="1.5" fill={colors.light} />
          <polygon points="32,21 55,12 78,21" fill={colors.roof} />
          {/* Colonne */}
          <rect x="39" y="24" width="3.5" height="16" fill={colors.mid} />
          <rect x="47" y="24" width="3.5" height="16" fill={colors.mid} />
          <rect x="59.5" y="24" width="3.5" height="16" fill={colors.mid} />
          <rect x="67.5" y="24" width="3.5" height="16" fill={colors.mid} />
          {/* Ingresso */}
          <rect x="52" y="31" width="6" height="11" rx="1" fill={colors.detail} />
        </g>
      );
  }
}

function StopIsland({
  stop,
  state,
  stars,
  onClick,
}: {
  stop: RouteStop;
  state: "completed" | "current" | "locked";
  stars: number;
  onClick: () => void;
}) {
  const isLocked = state === "locked";
  const isCurrent = state === "current";
  const isCompleted = state === "completed";

  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative flex flex-col items-center focus:outline-none"
    >
      {/* Alone luminoso dietro l'isola successiva / corrente */}
      {isCurrent && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-2 h-24 w-28 rounded-full bg-[#F7C531]/45 blur-md"
        />
      )}

      {/* Isola 3D stilizzata + monumento */}
      <div className="relative flex flex-col items-center transition-transform active:scale-95">
        {/* Badge numero o lucchetto */}
        <span
          className={`absolute -top-2 -left-1 z-20 flex h-8 w-8 items-center justify-center rounded-full font-title text-sm font-bold ring-2 ring-white shadow-soft ${
            isLocked
              ? "bg-[#8C9BA5] text-white"
              : isCurrent
                ? "bg-primary text-white"
                : "bg-secondary text-white"
          }`}
        >
          {isLocked ? (
            <Icon icon="lucide:lock" className="h-4 w-4" />
          ) : (
            stop.order
          )}
        </span>

        {/* Edificio/monumento stilizzato */}
        <svg
          viewBox="0 0 110 82"
          className="relative z-10 h-20 w-28 drop-shadow-[0_6px_8px_rgba(107,74,43,0.16)]"
          aria-hidden="true"
        >
          {/* Base terra sotto l'isola */}
          <path
            d="M15 44 C15 67, 34 78, 55 78 C76 78, 95 67, 95 44 Z"
            fill={isLocked ? "#A7ADB2" : "#9E7043"}
          />
          {/* Piattaforma superiore (prato o pietra) */}
          <ellipse
            cx="55"
            cy="44"
            rx="42"
            ry="15"
            fill={isLocked ? "#CFD4D8" : "#56C25A"}
          />
          <ellipse
            cx="55"
            cy="42"
            rx="38"
            ry="12"
            fill={isLocked ? "#DDE1E4" : "#70D46E"}
          />
          {/* Cespuglietti laterali */}
          <circle
            cx="26"
            cy="42"
            r="4.5"
            fill={isLocked ? "#B3B9BE" : "#3E9F45"}
          />
          <circle
            cx="84"
            cy="40"
            r="3.8"
            fill={isLocked ? "#B3B9BE" : "#3E9F45"}
          />

          {/* Sagoma 3D differenziata per tipo di tappa */}
          <LandmarkArt type={stop.landmarkType} isLocked={isLocked} />
        </svg>
      </div>

      {/* Etichetta bianca nome tappa */}
      <span className="-mt-1 z-10 rounded-full bg-white px-3.5 py-0.5 text-xs font-extrabold text-text shadow-soft">
        {stop.shortName}
      </span>

      {/* Stelle guadagnate se completata */}
      {isCompleted && (
        <div
          className="mt-1 flex items-center gap-0.5"
          aria-label={`${stars} stelle su 3`}
        >
          {[1, 2, 3].map((idx) => (
            <Icon
              key={idx}
              icon="lucide:star"
              className={`h-3.5 w-3.5 ${
                idx <= stars
                  ? "text-[#F7C531] [&_*]:fill-current"
                  : "text-[#D9C7A3] [&_*]:fill-current"
              }`}
            />
          ))}
        </div>
      )}

      {/* Badge "Sei qui!" sulla prossima tappa da raggiungere */}
      {isCurrent && (
        <span className="mt-1 rounded-full bg-primary px-3 py-0.5 text-[11px] font-extrabold text-white shadow-soft">
          Sei qui!
        </span>
      )}
    </button>
  );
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
    const rowHeight = 112;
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
      <div className="flex min-h-dvh w-full flex-col items-center justify-center bg-gradient-to-b from-[#bfe3ee] to-[#ddf5ef] px-6 text-center">
        <h1 className="font-title text-2xl font-bold text-text">
          Percorso non trovato
        </h1>
        <div className="mt-6 w-full max-w-xs">
          <Button variant="primary" onClick={() => navigate("/home")}>
            Torna alla mappa
          </Button>
        </div>
      </div>
    );
  }

  function handleBack() {
    if (window.history.length > 1) {
      navigate(-1);
    } else if (route) {
      navigate(`/percorso/${route.id}`);
    } else {
      navigate("/home");
    }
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
    <div className="relative flex min-h-dvh w-full flex-col overflow-hidden bg-gradient-to-b from-[#bfe3ee] to-[#ddf5ef] px-4 pt-9 pb-6">
      {/* Nuvole decorative sullo sfondo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-20 -left-10 h-14 w-44 rounded-full bg-white/35"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-16 -right-8 h-14 w-40 rounded-full bg-white/35"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-6 -right-6 h-12 w-36 rounded-full bg-white/35"
      />

      {/* HUD superiore: Indietro + Barra avanzamento (%) + Punti + Carte */}
      <header className="relative z-20 flex items-center gap-2">
        <button
          type="button"
          onClick={handleBack}
          aria-label="Torna al dettaglio percorso"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/95 text-text shadow-soft transition-transform active:scale-95"
        >
          <Icon icon="lucide:chevron-left" className="h-5 w-5" />
        </button>

        {/* Pillola avanzamento percorso con percentuale */}
        <div
          className="flex flex-1 items-center gap-2 rounded-full bg-white/95 px-3 py-2 shadow-soft"
          aria-label={`Avanzamento percorso ${completionPercent}%`}
        >
          <span className="font-title text-xs font-bold text-secondary-darker">
            {completionPercent}%
          </span>
          <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#E3F3F0]">
            <div
              className="h-full rounded-full bg-secondary transition-all duration-300"
              style={{ width: `${completionPercent}%` }}
            />
          </div>
        </div>

        {/* Pillola punti */}
        <div className="flex shrink-0 items-center gap-1 rounded-full bg-white/95 px-2.5 py-2 text-xs font-extrabold text-text shadow-soft">
          <Icon icon="lucide:star" className="h-3.5 w-3.5 text-primary" />
          <span>{progress.points} pt</span>
        </div>

        {/* Pillola carte (sfide completate) */}
        <div className="flex shrink-0 items-center gap-1 rounded-full bg-white/95 px-2.5 py-2 text-xs font-extrabold text-text shadow-soft">
          <Icon icon="lucide:layers" className="h-3.5 w-3.5 text-secondary" />
          <span>
            {cardsCount} {cardsCount === 1 ? "carta" : "carte"}
          </span>
        </div>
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
        <div className="relative flex-1 overflow-y-auto rounded-[28px] border-[3.5px] border-paper-border bg-paper shadow-soft">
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
              className="h-4 w-4 text-[#248A4D] stroke-[3]"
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
            className="flex items-center justify-between gap-2 rounded-2xl bg-alert px-3.5 py-2 text-xs font-bold text-text shadow-soft"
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
    </div>
  );
}
