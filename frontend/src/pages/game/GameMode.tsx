import { useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router";
import MapGL, { Layer, Source, type MapRef } from "react-map-gl/maplibre";
import { Icon } from "@iconify/react";
import type { RouteRun } from "@geoheritage/types";
import Mascot from "../../components/brand/Mascot";
import GameExitModal from "../../components/game/GameExitModal";
import GeolocalizeButton from "../../components/map/GeolocalizeButton";
import MapMarker from "../../components/map/MapMarker";
import { MAP_STYLE_URL } from "../../components/map/mapStyle";
import UserPosition from "../../components/map/UserPosition";
import Button from "../../components/ui/Button";
import MetricPill from "../../components/ui/MetricPill";
import ProgressBar from "../../components/ui/ProgressBar";
import Spinner from "../../components/ui/Spinner";
import { config, feedback, game, tracker } from "../../composition";
import type { ILocationObserver } from "../../core/geo/GeolocationTracker";
import { useGameSession } from "../../hooks/useGameSession";
import { useGeolocation } from "../../hooks/useGeolocation";
import { useOnline, useSync } from "../../hooks/useStores";
import { browserAllowed } from "../../pwa/platform";
import {
  calculateBearingDeg,
  formatDistance,
  haversineMeters,
} from "../../utils/geo";
import ArrivalScreen from "./ArrivalScreen";

function formatClock(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  return `${h > 0 ? `${h}:` : ""}${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function getNavigationHint(
  distanceMeters: number | null,
  inside: boolean,
  bearingDeg: number | null,
): string {
  if (inside) return "Ci sei! Apri la sfida!";
  if (distanceMeters === null) return "Attiva il GPS per farti guidare!";
  if (distanceMeters < 50) return "Sei vicinissimo, guarda intorno!";
  if (bearingDeg !== null && bearingDeg >= 45 && bearingDeg < 135) {
    return "Dritto e poi a destra!";
  }
  if (bearingDeg !== null && bearingDeg >= 225 && bearingDeg < 315) {
    return "Prosegui verso sinistra!";
  }
  return "Segui il sentiero verso la tappa!";
}

/**
 * Modalità gioco: Observer del GeolocationTracker condiviso
 */
export default function GameMode() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const isOnline = useOnline();
  const sync = useSync();
  const { pkg, run, loading } = useGameSession(id);
  const { coords: userCoords, sample, error: gpsError } = useGeolocation();
  const mapRef = useRef<MapRef>(null);

  const [now, setNow] = useState(() => Date.now());
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [showArrivalScreen, setShowArrivalScreen] = useState(false);
  const startingRef = useRef(false);
  const hasCenteredOnUserRef = useRef(false);
  const runRef = useRef<RouteRun | null>(run);

  useEffect(() => {
    runRef.current = run;
  });

  // Avvia la partita offline se non ce n'è già una attiva
  useEffect(() => {
    if (!pkg || loading || run || startingRef.current) return;
    startingRef.current = true;
    void game.startRun(pkg).finally(() => {
      startingRef.current = false;
    });
  }, [pkg, run, loading]);

  const nextStop = pkg && run ? game.nextStop(pkg, run) : null;

  // Observer della geofence + MultimodalFeedbackController sulla prossima tappa
  useEffect(() => {
    if (!nextStop) return;
    tracker.watch([{ id: nextStop.id, lat: nextStop.lat, lng: nextStop.lng }]);
    const observer: ILocationObserver = {
      onGeofenceEvent(event) {
        if (event.poiId !== nextStop.id) return;
        if (event.type === "POI_ENTERED") {
          setShowArrivalScreen(true);
          if (runRef.current) void game.reachStop(runRef.current, nextStop);
        } else if (event.type === "POI_EXITED") {
          setShowArrivalScreen(false);
        }
      },
    };
    const detachGame = tracker.attach(observer);
    const detachFeedback = tracker.attach(feedback);
    return () => {
      detachGame();
      detachFeedback();
      tracker.watch([]);
    };
  }, [nextStop]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!isMapLoaded || !userCoords || hasCenteredOnUserRef.current || !mapRef.current) return;
    mapRef.current.flyTo({
      center: [userCoords.lng, userCoords.lat],
      zoom: 16.5,
      duration: 700,
    });
    hasCenteredOnUserRef.current = true;
  }, [isMapLoaded, userCoords]);

  const distanceMeters = useMemo(() => {
    if (!sample || !nextStop) return null;
    return haversineMeters(sample, nextStop);
  }, [sample, nextStop]);

  const bearingDeg = useMemo(() => {
    if (!sample || !nextStop) return null;
    return calculateBearingDeg(sample, nextStop);
  }, [sample, nextStop]);

  const completedCount = run?.completedStopIds.length ?? 0;

  const completedLineGeoJson = useMemo(() => {
    const stops = pkg?.stops ?? [];
    const endIndex = Math.min(stops.length, completedCount + 1);
    const coords = stops.slice(0, Math.max(0, endIndex)).map((s) => [s.lng, s.lat]);
    return {
      type: "Feature" as const,
      properties: {},
      geometry: {
        type: "LineString" as const,
        coordinates: coords.length >= 2 ? coords : [],
      },
    };
  }, [pkg, completedCount]);

  const upcomingLineGeoJson = useMemo(() => {
    const stops = pkg?.stops ?? [];
    const coords = stops.slice(Math.max(0, completedCount)).map((s) => [s.lng, s.lat]);
    return {
      type: "Feature" as const,
      properties: {},
      geometry: {
        type: "LineString" as const,
        coordinates: coords.length >= 2 ? coords : [],
      },
    };
  }, [pkg, completedCount]);

  const initialCenter = useMemo(() => {
    if (nextStop) return { longitude: nextStop.lng, latitude: nextStop.lat };
    const first = pkg?.stops[0];
    return first
      ? { longitude: first.lng, latitude: first.lat }
      : { longitude: 16.8703, latitude: 41.1302 };
  }, [pkg, nextStop]);

  if (loading) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-bg">
        <Spinner label="Preparo la partita…" />
      </main>
    );
  }
  if (!pkg) return <Navigate to={`/percorso/${id}/download`} replace />;
  if (!run) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-bg">
        <Spinner label="Preparo la partita…" />
      </main>
    );
  }
  if (!nextStop) return <Navigate to={`/percorso/${id}/finale`} replace />;

  const totalStops = pkg.stops.length;
  const reached = run.reachedStopIds.includes(nextStop.id);
  const inside =
    tracker.stateOf(nextStop.id) === "ACTIVE" ||
    (distanceMeters !== null && distanceMeters <= config.geofence.enterMeters);
  const canStart = reached || inside;
  const walkMinutes =
    distanceMeters !== null ? Math.max(1, Math.round(distanceMeters / 75)) : null;
  const approachProgress =
    distanceMeters === null
      ? 18
      : Math.max(10, Math.min(100, Math.round((1 - distanceMeters / 500) * 100)));
  const pendingCount = sync.items.filter(
    (i) => i.status === "pending" || i.status === "syncing",
  ).length;
  const elapsedSeconds = Math.max(0, Math.floor((now - run.startedAt) / 1000));
  const mascotHint =
    inside && nextStop.challenges[0]?.mascotHint
      ? nextStop.challenges[0].mascotHint
      : getNavigationHint(distanceMeters, canStart, bearingDeg);

  function handleMapLoad() {
    setIsMapLoaded(true);
    const stops = pkg?.stops ?? [];
    if (!mapRef.current || stops.length < 2) return;
    const lngs = stops.map((s) => s.lng);
    const lats = stops.map((s) => s.lat);
    mapRef.current.fitBounds(
      [
        [Math.min(...lngs), Math.min(...lats)],
        [Math.max(...lngs), Math.max(...lats)],
      ],
      { padding: { top: 70, bottom: 250, left: 48, right: 48 }, duration: 0, maxZoom: 16.2 },
    );
  }

  async function openStop() {
    if (!run || !nextStop) return;
    feedback.unlockAudio();
    if (!run.reachedStopIds.includes(nextStop.id)) {
      await game.reachStop(run, nextStop);
    }
    navigate(`/percorso/${id}/tappa/${nextStop.id}`);
  }

  return (
    <main className="relative flex h-dvh w-full flex-col">
      <div className="relative z-20 shrink-0 bg-bg pb-3">
        <header className="flex items-center gap-3 px-4 pt-7 pb-3">
          <MetricPill
            layout="pill"
            icon={<Icon icon="lucide:clock" className="h-4 w-4 shrink-0 text-primary" />}
            value={formatClock(elapsedSeconds)}
            label="Tempo di gioco"
            className="flex-1 tabular-nums"
          />
          <MetricPill
            layout="pill"
            icon={<Icon icon="lucide:map-pin" className="h-4 w-4 shrink-0 text-secondary" />}
            value={`${completedCount} / ${totalStops}`}
            label="Tappe completate"
            className="flex-1"
          />
          <Button
            className="flex-1 text-[#d94848]"
            variant="pill"
            onClick={() => setShowExitConfirm(true)}
            aria-label="Esci dalla partita"
          >
            <Icon icon="lucide:log-out" className="h-4 w-4 shrink-0" /> Esci
          </Button>
        </header>
        <svg
          viewBox="0 0 390 14"
          preserveAspectRatio="none"
          className="pointer-events-none absolute -bottom-3 left-0 h-3.5 w-full text-[#bfe3ee]"
        >
          <path d="M0,0 Q95,14 195,7 T390,4 L390,0 Z" fill="currentColor" />
        </svg>
      </div>

      <div className="relative flex-1 w-full overflow-hidden">
        <MapGL
          ref={mapRef}
          initialViewState={{
            longitude: initialCenter.longitude,
            latitude: initialCenter.latitude,
            zoom: 14,
            pitch: 25,
          }}
          onLoad={handleMapLoad}
          style={{ width: "100%", height: "100%" }}
          mapStyle={MAP_STYLE_URL}
          attributionControl={false}
        >
          <Source id="completed-route-line" type="geojson" data={completedLineGeoJson}>
            <Layer
              id="completed-route-layer"
              type="line"
              paint={{ "line-color": "#248A4D", "line-width": 5 }}
              layout={{ "line-cap": "round", "line-join": "round" }}
            />
          </Source>

          <Source id="upcoming-route-line" type="geojson" data={upcomingLineGeoJson}>
            <Layer
              id="upcoming-route-layer"
              type="line"
              paint={{ "line-color": "#ff8a3d", "line-width": 5, "line-dasharray": [0.4, 1.8] }}
              layout={{ "line-cap": "round", "line-join": "round" }}
            />
          </Source>

          {pkg.stops.map((stop) => {
            const isCompleted = run.completedStopIds.includes(stop.id);
            const isCurrent = stop.id === nextStop.id;
            return (
              <MapMarker
                key={stop.id}
                stop={{
                  id: stop.id,
                  order: stop.order,
                  name: stop.name,
                  lat: stop.lat,
                  lng: stop.lng,
                  color: stop.color,
                  status: isCompleted ? "completed" : isCurrent ? "current" : "locked",
                }}
              />
            );
          })}

          {userCoords && <UserPosition lat={userCoords.lat} lng={userCoords.lng} />}
        </MapGL>

        <div className="absolute top-4 right-4 z-10 flex flex-col gap-2.5">
          <GeolocalizeButton mapRef={mapRef} userCoords={userCoords} nextStop={nextStop} />

          <Link
            to={`/percorso/${pkg.id}/mappa`}
            state={{ from: "game" }}
            aria-label="Apri mappa stilizzata del tesoro"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white/95 text-text shadow-glass backdrop-blur-sm transition-transform active:scale-95"
          >
            <Icon icon="pinhead:treasure-map" className="h-5 w-5" />
          </Link>

          <Link
            to="/sync"
            aria-label="Sincronizzazione"
            className="relative flex h-11 w-11 items-center justify-center rounded-full bg-white/95 text-text shadow-glass backdrop-blur-sm transition-transform active:scale-95"
          >
            <Icon icon={isOnline ? "lucide:cloud" : "lucide:cloud-off"} className="h-5 w-5" />
            {pendingCount > 0 && (
              <span className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[10px] font-extrabold text-white">
                {pendingCount}
              </span>
            )}
          </Link>
        </div>

        {(browserAllowed()) && (
          <button
            type="button"
            onClick={() => {
              feedback.unlockAudio();
              tracker.simulate({
                lat: nextStop.lat + 0.00003,
                lng: nextStop.lng,
                accuracy: 8,
                timestamp: Date.now(),
                speed: 0,
              });
            }}
            className="absolute top-4 left-4 z-10 rounded-full bg-white/80 px-3 py-2 text-[11px] font-bold text-red shadow-soft"
          >
            DEV - Simula arrivo
          </button>
        )}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-4 pb-5">
          <div className="relative mx-auto max-w-md">
            <Mascot
              imgClassName="h-24 w-24 ml-32 pl-16"
              bubbleClassName="max-w-[185px] text-xs!"
            >
              {mascotHint}
            </Mascot>

            <section
              aria-label="Informazioni prossima tappa"
              className="pointer-events-auto relative z-20 rounded-[28px] bg-white/95 p-4 shadow-glass backdrop-blur-md"
            >
              <p className="text-[11px] font-extrabold tracking-wider text-primary uppercase">
                Prossima tappa - {nextStop.order} di {totalStops}
              </p>
              <h1 className="mt-0.5 font-title text-[22px] font-bold leading-tight text-text">
                {nextStop.name}
              </h1>

              <div className="mt-2.5 flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-secondary text-white shadow-soft">
                  <Icon
                    icon="lucide:navigation"
                    className="h-5 w-5 transition-transform duration-300"
                    style={{
                      transform: bearingDeg !== null ? `rotate(${bearingDeg - 45}deg)` : undefined,
                    }}
                  />
                </div>

                <div className="min-w-0">
                  <p className="font-title text-2xl font-bold leading-none text-text">
                    {distanceMeters !== null ? formatDistance(distanceMeters) : "GPS in attesa"}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-text-darker">
                    {walkMinutes !== null
                      ? `circa ${walkMinutes} ${walkMinutes === 1 ? "minuto" : "minuti"} a piedi`
                      : (gpsError ?? "In attesa della tua posizione")}
                  </p>
                </div>
              </div>

              <ProgressBar
                progress={canStart ? 100 : approachProgress}
                className="mt-3 h-3! *:bg-primary *:shadow-[inset_0_-2px_0_var(--color-primary-darker)]"
              />

              {canStart ? (
                <div className="mt-3">
                  <Button
                    variant="primary"
                    className="py-2.5 text-base"
                    onClick={() => void openStop()}
                  >
                    Sei arrivato! Avvia sfida
                  </Button>
                </div>
              ) : (
                <div className="mt-3 flex items-center gap-2 rounded-full bg-alert px-3.5 py-1.5 text-xs font-bold text-paper-text">
                  <Icon
                    icon={isOnline ? "lucide:wifi" : "lucide:wifi-off"}
                    className="h-4 w-4 shrink-0 text-primary-darker"
                  />
                  <span>
                    {isOnline
                      ? "GPS attivo · progressi salvati anche offline"
                      : "Offline: i progressi si sincronizzano dopo"}
                  </span>
                </div>
              )}
            </section>
          </div>
        </div>
      </div>

      {showArrivalScreen && (
        <ArrivalScreen
          stop={nextStop}
          totalStops={totalStops}
          onDiscoverStory={() => {
            setShowArrivalScreen(false);
            void openStop();
          }}
          onClose={() => setShowArrivalScreen(false)}
        />
      )}

      <GameExitModal
        open={showExitConfirm}
        title="Vuoi uscire dalla partita?"
        description={`Stai per uscire da «${pkg.title}». I progressi completati finora resteranno salvati.`}
        onCancel={() => setShowExitConfirm(false)}
        onConfirm={() => navigate(`/percorso/${pkg.id}`, { replace: true })}
      />
    </main>
  );
}
