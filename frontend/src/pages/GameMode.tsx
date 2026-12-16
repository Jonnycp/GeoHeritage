import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router";
import MapboxMap, {
  Layer,
  Marker,
  Source,
  type MapRef,
} from "react-map-gl/mapbox";
import { Icon } from "@iconify/react";
import "mapbox-gl/dist/mapbox-gl.css";
import gabbianoOcchiali from "../../assets/mascot/gabbianoOcchiali.svg";
import Button from "../components/ui/Button";
import ArrivalScreen from "../components/ui/ArrivalScreen";
import { getRouteById } from "../data/routes";

interface RouteProgress {
  completedStops: number;
  points: number;
  starsByStopId: Record<number, number>;
}

type GeofenceState = "INACTIVE" | "BUFFER" | "ACTIVE";

const PROGRESS_STORAGE_KEY = "geoheritage:route-progress";
const T_ENTER_METERS = 20;
const T_EXIT_METERS = 25;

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

function calculateBearingDeg(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const toDeg = (rad: number) => (rad * 180) / Math.PI;
  const dLng = toRad(lng2 - lng1);
  const y = Math.sin(dLng) * Math.cos(toRad(lat2));
  const x =
    Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
    Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(dLng);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

function formatClock(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(1).replace(".", ",")} km`;
}

function getNavigationHint(
  distanceMeters: number | null,
  geofenceState: GeofenceState,
  bearingDeg: number | null
): string {
  if (geofenceState === "ACTIVE") {
    return "Ci sei! Apri la sfida!";
  }
  if (distanceMeters === null) {
    return "Attiva il GPS per farti guidare!";
  }
  if (distanceMeters < 50) {
    return "Sei vicinissimo, guarda intorno!";
  }
  if (bearingDeg !== null && bearingDeg >= 45 && bearingDeg < 135) {
    return "Dritto e poi a destra!";
  }
  if (bearingDeg !== null && bearingDeg >= 225 && bearingDeg < 315) {
    return "Prosegui verso sinistra!";
  }
  return "Segui il sentiero verso la tappa!";
}

export default function GameMode() {
  const { id } = useParams();
  const navigate = useNavigate();
  const route = getRouteById(id);
  const mapRef = useRef<MapRef>(null);

  const [progress] = useState<RouteProgress>(() =>
    route
      ? loadRouteProgress(route.id, route.stops.length)
      : { completedStops: 0, points: 0, starsByStopId: {} }
  );

  // Timer sessione di gioco (in secondi)
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isOnline, setIsOnline] = useState(() => navigator.onLine);
  const [userCoords, setUserCoords] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(() =>
    "geolocation" in navigator
      ? null
      : "Geolocalizzazione non supportata dal browser."
  );
  const [geofenceState, setGeofenceState] = useState<GeofenceState>("INACTIVE");
  const [challengeNotice, setChallengeNotice] = useState<string | null>(null);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [showArrivalScreen, setShowArrivalScreen] = useState(false);
  const arrivalNotifiedRef = useRef(false);
  const hasCenteredOnUserRef = useRef(false);

  const totalStops = route?.stops.length ?? 0;
  const completedCount = Math.min(progress.completedStops, totalStops);
  const nextStopOrder =
    completedCount < totalStops ? completedCount + 1 : totalStops;
  const nextStop = route?.stops.find((s) => s.order === nextStopOrder) ?? null;

  useEffect(() => {
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  useEffect(() => {
    if (!("geolocation" in navigator)) return;

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        setGpsError(null);
        setUserCoords({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      },
      (err) => {
        setGpsError(
          err.code === err.PERMISSION_DENIED
            ? "Permesso GPS negato: abilitalo per tracciare gli spostamenti."
            : "Segnale GPS in attesa..."
        );
      },
      { enableHighAccuracy: true, maximumAge: 1500, timeout: 10000 }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, []);

  useEffect(() => {
    if (!isMapLoaded || !userCoords || hasCenteredOnUserRef.current) return;
    if (!mapRef.current) return;

    mapRef.current.flyTo({
      center: [userCoords.lng, userCoords.lat],
      zoom: 16.5,
      duration: 700,
    });
    hasCenteredOnUserRef.current = true;
  }, [isMapLoaded, userCoords]);

  const distanceMeters = useMemo(() => {
    if (!userCoords || !nextStop) return null;
    return haversineMeters(
      userCoords.lat,
      userCoords.lng,
      nextStop.lat,
      nextStop.lng
    );
  }, [userCoords, nextStop]);

  const bearingDeg = useMemo(() => {
    if (!userCoords || !nextStop) return null;
    return calculateBearingDeg(
      userCoords.lat,
      userCoords.lng,
      nextStop.lat,
      nextStop.lng
    );
  }, [userCoords, nextStop]);

  // Macchina a stati finiti con isteresi (T_enter = 20m, T_exit = 25m) come da architettura
  useEffect(() => {
    if (distanceMeters === null) return;
    setGeofenceState((prev) => {
      if (distanceMeters < T_ENTER_METERS) return "ACTIVE";
      if (distanceMeters > T_EXIT_METERS) return "INACTIVE";
      return prev === "INACTIVE" ? "INACTIVE" : "BUFFER";
    });
  }, [distanceMeters]);

  useEffect(() => {
    if (geofenceState === "INACTIVE") {
      arrivalNotifiedRef.current = false;
      setShowArrivalScreen(false);
      return;
    }
    if (geofenceState !== "ACTIVE" || arrivalNotifiedRef.current) return;

    arrivalNotifiedRef.current = true;
    setShowArrivalScreen(true);
    navigator.vibrate?.([120, 60, 120]);

    if (typeof window.AudioContext === "undefined") return;
    const audio = new window.AudioContext();
    const playTone = () => {
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(740, audio.currentTime);
      oscillator.frequency.setValueAtTime(988, audio.currentTime + 0.12);
      gain.gain.setValueAtTime(0.001, audio.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.16, audio.currentTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.36);
      oscillator.connect(gain);
      gain.connect(audio.destination);
      oscillator.start();
      oscillator.stop(audio.currentTime + 0.36);
      oscillator.addEventListener("ended", () => void audio.close(), {
        once: true,
      });
    };

    if (audio.state === "suspended") {
      void audio.resume().then(playTone, () => void audio.close());
    } else {
      playTone();
    }
  }, [geofenceState]);

  const completedLineGeoJson = useMemo(() => {
    const stops = route?.stops ?? [];
    const endIndex = Math.min(stops.length, completedCount + 1);
    const coords = stops
      .slice(0, Math.max(0, endIndex))
      .map((s) => [s.lng, s.lat]);
    return {
      type: "Feature" as const,
      properties: {},
      geometry: {
        type: "LineString" as const,
        coordinates: coords.length >= 2 ? coords : [],
      },
    };
  }, [route, completedCount]);

  const upcomingLineGeoJson = useMemo(() => {
    const stops = route?.stops ?? [];
    const startIndex = Math.max(0, completedCount);
    const coords = stops.slice(startIndex).map((s) => [s.lng, s.lat]);
    return {
      type: "Feature" as const,
      properties: {},
      geometry: {
        type: "LineString" as const,
        coordinates: coords.length >= 2 ? coords : [],
      },
    };
  }, [route, completedCount]);

  const initialCenter = useMemo(() => {
    if (nextStop) return { longitude: nextStop.lng, latitude: nextStop.lat };
    const first = route?.stops[0];
    return first
      ? { longitude: first.lng, latitude: first.lat }
      : { longitude: 16.8703, latitude: 41.1302 };
  }, [route, nextStop]);

  function handleMapLoad() {
    setIsMapLoaded(true);
    const stops = route?.stops ?? [];
    if (!mapRef.current || stops.length < 2) return;
    const lngs = stops.map((s) => s.lng);
    const lats = stops.map((s) => s.lat);
    mapRef.current.fitBounds(
      [
        [Math.min(...lngs), Math.min(...lats)],
        [Math.max(...lngs), Math.max(...lats)],
      ],
      { padding: { top: 70, bottom: 250, left: 48, right: 48 }, duration: 0, maxZoom: 16.2 }
    );
  }

  function handleRecenter() {
    if (!mapRef.current) return;
    if (userCoords) {
      mapRef.current.flyTo({
        center: [userCoords.lng, userCoords.lat],
        zoom: 16.5,
        duration: 500,
      });
    } else if (nextStop) {
      mapRef.current.flyTo({
        center: [nextStop.lng, nextStop.lat],
        zoom: 16,
        duration: 500,
      });
    }
  }

  function handleConfirmExit() {
    if (route) {
      navigate(`/percorso/${route.id}`, { replace: true });
    } else {
      navigate("/home", { replace: true });
    }
  }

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

  const walkMinutes =
    distanceMeters !== null ? Math.max(1, Math.round(distanceMeters / 75)) : null;
  const approachProgress =
    distanceMeters === null
      ? 18
      : Math.max(10, Math.min(100, Math.round((1 - distanceMeters / 500) * 100)));
  const isInsideGeofence = geofenceState === "ACTIVE";
  const mascotHint = getNavigationHint(distanceMeters, geofenceState, bearingDeg);

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-white">
      {/* Header superiore azzurro con ondina sopra la mappa */}
      <div className="relative z-20 shrink-0 bg-gradient-to-b from-[#bfe3ee] to-[#d5eff4] px-4 pt-9 pb-3">
        <div className="grid grid-cols-3 gap-2">
          {/* Pillola timer */}
          <div className="flex items-center justify-center gap-1.5 rounded-full bg-white/95 px-2.5 py-2 text-xs font-extrabold text-text shadow-soft">
            <Icon icon="lucide:clock" className="h-4 w-4 shrink-0 text-primary" />
            <span className="tabular-nums">{formatClock(elapsedSeconds)}</span>
          </div>

          {/* Pillola tappe */}
          <div className="flex items-center justify-center gap-1.5 rounded-full bg-white/95 px-2.5 py-2 text-xs font-extrabold text-text shadow-soft">
            <Icon
              icon="lucide:map-pin"
              className="h-4 w-4 shrink-0 text-secondary"
            />
            <span>
              {completedCount} / {totalStops}
            </span>
          </div>

          {/* Pulsante Esci dalla partita */}
          <button
            type="button"
            onClick={() => setShowExitConfirm(true)}
            aria-label="Esci dalla partita"
            className="flex items-center justify-center gap-1.5 rounded-full bg-white/95 px-2.5 py-2 text-xs font-extrabold text-[#d94848] shadow-soft transition-transform active:scale-95"
          >
            <Icon icon="lucide:log-out" className="h-4 w-4 shrink-0" />
            <span>Esci</span>
          </button>
        </div>

        {/* Ondina bianca morbida sotto la barra */}
        <svg
          viewBox="0 0 390 14"
          preserveAspectRatio="none"
          className="pointer-events-none absolute -bottom-3 left-0 h-3.5 w-full text-white/90"
        >
          <path
            d="M0,0 Q95,14 195,7 T390,4 L390,0 Z"
            fill="currentColor"
          />
        </svg>
      </div>

      {/* Mappa Mapbox a tutto schermo sotto l'header */}
      <div className="relative flex-1 w-full overflow-hidden">
        <MapboxMap
          ref={mapRef}
          mapboxAccessToken={import.meta.env.VITE_MAPBOX_TOKEN}
          initialViewState={{
            longitude: initialCenter.longitude,
            latitude: initialCenter.latitude,
            zoom: 15.8,
            pitch: 25,
          }}
          onLoad={handleMapLoad}
          style={{ width: "100%", height: "100%" }}
          mapStyle="mapbox://styles/mapbox/streets-v12"
          attributionControl={false}
        >
          {/* Tratto completato (verde pieno) */}
          <Source
            id="completed-route-line"
            type="geojson"
            data={completedLineGeoJson}
          >
            <Layer
              id="completed-route-layer"
              type="line"
              paint={{
                "line-color": "#248A4D",
                "line-width": 5,
              }}
              layout={{
                "line-cap": "round",
                "line-join": "round",
              }}
            />
          </Source>

          {/* Tratto successivo (arancione tratteggiato) */}
          <Source
            id="upcoming-route-line"
            type="geojson"
            data={upcomingLineGeoJson}
          >
            <Layer
              id="upcoming-route-layer"
              type="line"
              paint={{
                "line-color": "#ff8a3d",
                "line-width": 5,
                "line-dasharray": [0.4, 1.8],
              }}
              layout={{
                "line-cap": "round",
                "line-join": "round",
              }}
            />
          </Source>

          {/* Marker delle tappe */}
          {route.stops.map((stop) => {
            const isCompleted = stop.order <= completedCount;
            const isCurrent = stop.order === nextStopOrder && completedCount < totalStops;

            return (
              <Marker
                key={stop.id}
                longitude={stop.lng}
                latitude={stop.lat}
                anchor="center"
              >
                <div className="relative flex flex-col items-center">
                  {/* Cerchio esterno con numero in alto a destra */}
                  <div
                    className={`relative flex items-center justify-center rounded-full bg-white/95 shadow-soft ${isCurrent
                        ? "h-14 w-14 p-1.5 ring-4 ring-primary/25"
                        : "h-12 w-12 p-1.5"
                      }`}
                  >
                    <div
                      className={`flex h-full w-full items-center justify-center rounded-full text-white ${isCompleted
                          ? "bg-[#248A4D]"
                          : isCurrent
                            ? "bg-primary"
                            : "bg-[#9AA7B0]"
                        }`}
                    >
                      {isCompleted ? (
                        <Icon icon="lucide:check" className="h-5 w-5 stroke-[3]" />
                      ) : isCurrent ? (
                        <Icon icon="lucide:map-pin" className="h-5 w-5" />
                      ) : (
                        <Icon icon="lucide:lock" className="h-4 w-4" />
                      )}
                    </div>

                    {/* Numerino tappa in alto a destra */}
                    <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-white text-[10px] font-extrabold text-text shadow-soft ring-1 ring-black/5">
                      {stop.order}
                    </span>
                  </div>
                </div>
              </Marker>
            );
          })}

          {/* Posizione GPS del giocatore */}
          {userCoords && (
            <Marker
              longitude={userCoords.lng}
              latitude={userCoords.lat}
              anchor="center"
            >
              <div className="relative flex items-center justify-center">
                <span className="absolute h-8 w-8 animate-ping rounded-full bg-[#2563EB]/30" />
                <span className="relative h-4 w-4 rounded-full border-[3px] border-white bg-[#2563EB] shadow-soft" />
              </div>
            </Marker>
          )}
        </MapboxMap>

        {/* Pulsante Indietro flottante in alto a sinistra */}
        <button
          type="button"
          onClick={() =>
            window.history.length > 1
              ? navigate(-1)
              : navigate(`/percorso/${route.id}`)
          }
          aria-label="Torna indietro"
          className="absolute top-4 left-4 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/95 text-text shadow-glass backdrop-blur-sm transition-transform active:scale-95"
        >
          <Icon icon="lucide:chevron-left" className="h-6 w-6" />
        </button>

        {/* Pulsanti flottanti in alto a destra: Centra GPS + Mappa stilizzata */}
        <div className="absolute top-4 right-4 z-10 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={handleRecenter}
            aria-label="Centra sulla mia posizione"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white/95 text-text shadow-glass backdrop-blur-sm transition-transform active:scale-95"
          >
            <Icon icon="lucide:locate-fixed" className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() =>
              navigate(`/percorso/${route.id}/mappa`, {
                state: { from: "game" },
              })
            }
            aria-label="Apri mappa stilizzata del tesoro"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white/95 text-text shadow-glass backdrop-blur-sm transition-transform active:scale-95"
          >
            <Icon icon="pinhead:treasure-map" className="h-5 w-5" />
          </button>
        </div>

        {/* Scheda inferiore "Prossima tappa" + Mascotte appoggiata sul bordo */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-4 pb-5">
          <div className="relative mx-auto max-w-md">
            {/* Gabbiano con occhiali e fumetto appoggiato sopra il bordo destro */}
            <div className="pointer-events-none relative z-30 -mb-5 flex items-end justify-end pr-1">
              <div className="mb-9 -mr-3 max-w-[185px] rounded-[18px] border-[2.5px] border-paper-border bg-paper px-3 py-2 text-xs font-bold leading-snug text-paper-text shadow-soft">
                {mascotHint}
              </div>
              <img
                src={gabbianoOcchiali}
                alt=""
                className="h-24 w-24 shrink-0 object-contain drop-shadow-sm"
              />
            </div>

            {/* Card bianca navigazione */}
            <section
              aria-label="Informazioni prossima tappa"
              className="pointer-events-auto relative z-20 rounded-[28px] bg-white/95 p-4 shadow-glass backdrop-blur-md"
            >
              {nextStop ? (
                <>
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-primary">
                    Prossima tappa · {nextStop.order} di {totalStops}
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
                          transform:
                            bearingDeg !== null
                              ? `rotate(${bearingDeg - 45}deg)`
                              : undefined,
                        }}
                      />
                    </div>

                    <div className="min-w-0">
                      <p className="font-title text-2xl font-bold leading-none text-text">
                        {distanceMeters !== null
                          ? formatDistance(distanceMeters)
                          : "GPS in attesa"}
                      </p>
                      <p className="mt-1 text-xs font-semibold text-text-darker">
                        {walkMinutes !== null
                          ? `circa ${walkMinutes} ${walkMinutes === 1 ? "minuto" : "minuti"} a piedi`
                          : gpsError ?? "In attesa della tua posizione"}
                      </p>
                    </div>
                  </div>

                  {/* Barra arancione di avvicinamento */}
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#E3F3F0]">
                    <div
                      className="h-full rounded-full bg-primary transition-all duration-300"
                      style={{ width: `${approachProgress}%` }}
                    />
                  </div>

                  {/* Stato geofence raggiunto o stato offline/sincronizzazione */}
                  {isInsideGeofence ? (
                    <div className="mt-3 flex flex-col gap-2">
                      {challengeNotice && (
                        <p className="text-center text-xs font-bold text-secondary-darker">
                          {challengeNotice}
                        </p>
                      )}
                      <Button
                        variant="primary"
                        className="py-2.5 text-base"
                        onClick={() =>
                          setChallengeNotice(
                            `Sei dentro l'area di ${nextStop.name}! (schermata sfida/quiz in arrivo)`
                          )
                        }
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
                </>
              ) : (
                <div className="text-center py-2">
                  <p className="font-title text-xl font-bold text-text">
                    Percorso completato!
                  </p>
                  <p className="mt-1 text-xs font-semibold text-text-darker">
                    Hai completato tutte le {totalStops} tappe.
                  </p>
                </div>
              )}
            </section>
          </div>
        </div>
      </div>

      {/* Avviso di conferma uscita dalla partita */}
      {showArrivalScreen && nextStop && (
        <ArrivalScreen
          stop={nextStop}
          totalStops={totalStops}
          onDiscoverStory={() => {
            setShowArrivalScreen(false);
            setChallengeNotice(
              `La storia di ${nextStop.name} sarà disponibile a breve.`
            );
          }}
          onClose={() => setShowArrivalScreen(false)}
        />
      )}

      {showExitConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="exit-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-text/45 px-5 backdrop-blur-xs"
        >
          <div className="w-full max-w-sm rounded-[28px] bg-white p-6 text-center shadow-glass">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#ff6b6b]/15 text-[#d94848]">
              <Icon icon="lucide:log-out" className="h-7 w-7" />
            </div>

            <h2
              id="exit-dialog-title"
              className="mt-4 font-title text-xl font-bold text-text"
            >
              Vuoi uscire dalla partita?
            </h2>
            <p className="mt-2 text-sm font-semibold text-text-darker">
              Stai per uscire da «{route.title}». I progressi completati finora
              resteranno salvati.
            </p>

            <div className="mt-6 flex flex-col gap-3">
              <Button
                variant="secondary"
                onClick={() => setShowExitConfirm(false)}
              >
                Continua a giocare
              </Button>
              <Button
                variant="primary"
                className="!bg-[#ff6b6b] !shadow-[0_6px_0_#c94141]"
                onClick={handleConfirmExit}
              >
                Esci dalla partita
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
