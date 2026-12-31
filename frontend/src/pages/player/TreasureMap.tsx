import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import { Icon } from "@iconify/react";
import type { RouteSummary } from "@geoheritage/types";
import clouds from "../../../assets/clouds.svg";
import StopIsland from "../../components/brand/StopIsland";
import NoRoute from "../../components/route/NoRoute";
import BackButton from "../../components/ui/BackButton";
import Button from "../../components/ui/Button";
import MetricPill from "../../components/ui/MetricPill";
import ProgressBar from "../../components/ui/ProgressBar";
import Spinner from "../../components/ui/Spinner";
import { poiRepository, tracker } from "../../composition";
import { useGameSession } from "../../hooks/useGameSession";
import { useAsync, useUserLocation } from "../../hooks/useStores";
import { formatDistance, haversineMeters } from "../../utils/geo";

type DisplayStop = Pick<RouteSummary["stops"][number], "id" | "order" | "name" | "shortName" | "lat" | "lng" | "landmarkType">;

export default function TreasureMap() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const isFromGame = (location.state as { from?: string } | null)?.from === "game";

  const session = useGameSession(id);
  const summaryQuery = useAsync(
    () => (session.pkg ? Promise.resolve(null) : poiRepository.getRouteSummary(id)),
    [id, Boolean(session.pkg)],
  );
  const { sample } = useUserLocation(true);
  const [feedback, setFeedback] = useState<string | null>(null);

  const routeTitle = session.pkg?.title ?? summaryQuery.data?.title ?? "";
  const stops = useMemo<DisplayStop[]>(
    () => session.pkg?.stops ?? summaryQuery.data?.stops ?? [],
    [session.pkg, summaryQuery.data],
  );
  const completedStopIds = session.run?.completedStopIds ?? [];
  const completedCount = completedStopIds.length;
  const totalStops = stops.length;
  const completionPercent = totalStops > 0 ? Math.round((completedCount / totalStops) * 100) : 0;
  const points = session.run?.points ?? 0;

  const nextStop = stops[completedCount] ?? null;

  useEffect(() => {
    if (!nextStop) {
      tracker.watch([]);
      return;
    }
    tracker.watch([{ id: nextStop.id, lat: nextStop.lat, lng: nextStop.lng }]);
  }, [nextStop]);

  const distanceToNextMeters = useMemo(() => {
    if (!sample || !nextStop) return null;
    return haversineMeters(sample, nextStop);
  }, [sample, nextStop]);

  const boardLayout = useMemo(() => {
    const rowHeight = 95;
    const topPadding = 56;
    const bottomPadding = 68;
    const width = 320;
    const height = Math.max(
      360,
      topPadding + bottomPadding + Math.max(0, stops.length - 1) * rowHeight,
    );

    const nodes = stops.map((stop, idx) => {
      const isLeft = idx % 2 === 0;
      const xPercent = isLeft ? 28 : 72;
      const x = (xPercent / 100) * width;
      const y = height - bottomPadding - idx * rowHeight;
      return { stop, xPercent, x, y };
    });

    const pathSegments = nodes.slice(0, -1).map((from, idx) => {
      const to = nodes[idx + 1]!;
      const midY = (from.y + to.y) / 2;
      return `M ${from.x} ${from.y} C ${from.x} ${midY}, ${to.x} ${midY}, ${to.x} ${to.y}`;
    });

    return { width, height, nodes, pathSegments };
  }, [stops]);

  if ((session.loading || summaryQuery.loading) && stops.length === 0) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-bg">
        <Spinner label="Carico la mappa del tesoro…" />
      </main>
    );
  }

  if (stops.length === 0) {
    return <NoRoute />;
  }

  function handleStopPress(stop: DisplayStop) {
    if (completedStopIds.includes(stop.id)) {
      const stars = session.run?.starsByStopId[stop.id] ?? 3;
      setFeedback(
        `Tappa ${stop.order} (${stop.name}) completata · ${stars} stelle e carta sbloccata!`,
      );
      return;
    }

    if (nextStop && stop.id === nextStop.id) {
      if (distanceToNextMeters !== null) {
        const insideZone = tracker.stateOf(stop.id) === "ACTIVE";
        setFeedback(
          insideZone
            ? `Sei nella zona di ${stop.name}! Puoi iniziare la sfida.`
            : `Prossima tappa: ${stop.name} (a circa ${formatDistance(distanceToNextMeters)} da te).`,
        );
      } else {
        setFeedback(
          `Prossima tappa da raggiungere: ${stop.name}. Avvicinati al luogo per giocare!`,
        );
      }
      return;
    }

    setFeedback(
      `Tappa ${stop.order} (${stop.name}) bloccata: completa prima le tappe precedenti.`,
    );
  }

  function handleContinue() {
    if (isFromGame || session.pkg) {
      navigate(`/percorso/${id}/gioca`);
    } else {
      navigate(`/percorso/${id}/download`);
    }
  }

  return (
    <main className="relative flex min-h-dvh w-full flex-col overflow-hidden bg-bg px-4 pt-7 pb-6">
      <img
        src={clouds}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute -z-10 w-full max-w-md object-contain"
      />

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

        <MetricPill
          layout="pill"
          icon={<Icon icon="lucide:star" className="h-3.5 w-3.5 text-primary" />}
          value={`${points} pt`}
          label="Punti"
        />
        <MetricPill
          layout="pill"
          icon={<Icon icon="lucide:layers" className="h-3.5 w-3.5 text-secondary" />}
          value={`${completedCount} ${completedCount === 1 ? "carta" : "carte"}`}
          label="Carte"
        />
      </header>

      <div className="relative z-10 mt-5 flex flex-1 flex-col">
        <div className="relative z-20 mx-auto -mb-5 flex items-center justify-center">
          <span
            aria-hidden="true"
            className="absolute top-2 -left-4 h-8 w-7 -skew-y-6 rounded-l-sm bg-[#3C9442]"
          />
          <span
            aria-hidden="true"
            className="absolute top-2 -right-4 h-8 w-7 skew-y-6 rounded-r-sm bg-[#3C9442]"
          />
          <div className="relative rounded-xl bg-[#54B959] px-6 py-2 shadow-[0_4px_0_#3C9442]">
            <h1 className="font-title text-base font-bold tracking-wide text-white uppercase drop-shadow-[0_1px_1px_rgba(22,56,74,0.45)]">
              {routeTitle}
            </h1>
          </div>
        </div>

        <div className="relative flex-1 rounded-[28px] border-[3.5px] border-paper-border bg-paper pt-8 shadow-soft">
          <div
            className="relative mx-auto w-full max-w-sm"
            style={{ height: `${boardLayout.height}px` }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-8 left-4 h-40 w-40 rounded-full bg-white/30"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-2 bottom-16 h-44 w-44 rounded-full bg-white/30"
            />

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

            {boardLayout.nodes.map(({ stop, xPercent, y }) => {
              const state = completedStopIds.includes(stop.id)
                ? "completed"
                : nextStop && stop.id === nextStop.id
                  ? "current"
                  : "locked";

              return (
                <div
                  key={stop.id}
                  style={{ left: `${xPercent}%`, top: `${y}px` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                >
                  <StopIsland
                    stop={stop}
                    state={state}
                    stars={session.run?.starsByStopId[stop.id] ?? 3}
                    onClick={() => handleStopPress(stop)}
                  />
                </div>
              );
            })}
          </div>
        </div>

        <div className="relative z-20 -mt-4 flex justify-center">
          <div className="flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-extrabold text-text shadow-soft">
            <Icon icon="lucide:check" className="h-4 w-4 stroke-3 text-[#248A4D]" />
            <span>
              {completedCount} di {totalStops} tappe completate
            </span>
          </div>
        </div>
      </div>

      <div className="relative z-20 mt-3 flex flex-col gap-2.5">
        {feedback && (
          <div
            role="status"
            className="mx-2 flex items-center justify-between gap-2 rounded-2xl bg-alert px-3.5 py-2 text-xs font-bold text-text shadow-soft"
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
          {isFromGame || session.pkg
            ? nextStop
              ? `Continua: tappa ${nextStop.order}`
              : "Percorso completato!"
            : "Inizia la partita!"}
        </Button>
      </div>
    </main>
  );
}
