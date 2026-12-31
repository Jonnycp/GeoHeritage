import { useEffect, useMemo, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router";
import { Icon } from "@iconify/react";
import confetti from "canvas-confetti";
import FinalSelfieCamera from "../../components/game/FinalSelfieCamera";
import Button from "../../components/ui/Button";
import MetricPill from "../../components/ui/MetricPill";
import Spinner from "../../components/ui/Spinner";
import { game, localMedia } from "../../composition";
import { useGameSession } from "../../hooks/useGameSession";
import { useAsync, useGameVersion, useSync } from "../../hooks/useStores";

const CONFETTI_COLORS = ["#ff8a3d", "#f7c943", "#22b8a5", "#f36f78", "#ffffff"];

function formatRunDuration(ms: number): string {
  const totalMins = Math.max(1, Math.round(ms / 60000));
  if (totalMins >= 60) {
    return `${Math.floor(totalMins / 60)}h ${totalMins % 60}m`;
  }
  return `${totalMins}m`;
}

export default function RouteSummary() {
  const { id = "", runId = "" } = useParams();
  const navigate = useNavigate();
  const { pkg, run, loading } = useGameSession(id, runId);
  const sync = useSync();
  const version = useGameVersion();
  const photosQuery = useAsync(() => localMedia.byRun(runId), [runId, version]);

  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [openedAt] = useState(() => Date.now());

  const selfiePhoto = photosQuery.data?.find((p) => p.selfie) ?? null;
  const selfieUrl = useMemo(
    () => (selfiePhoto ? URL.createObjectURL(selfiePhoto.blob) : null),
    [selfiePhoto],
  );

  useEffect(() => {
    if (!selfieUrl) return;
    return () => URL.revokeObjectURL(selfieUrl);
  }, [selfieUrl]);

  useEffect(() => {
    if (isCameraOpen) return;
    confetti({
      particleCount: 70,
      spread: 80,
      origin: { y: 0.3 },
      colors: CONFETTI_COLORS,
      disableForReducedMotion: true,
    });
    return () => {
      confetti.reset();
    };
  }, [isCameraOpen]);

  if (loading) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-bg">
        <Spinner label="Carico il riepilogo…" />
      </main>
    );
  }
  if (!pkg || !run) return <Navigate to="/home" replace />;

  const pendingSync = sync.items.some((i) => i.event.runId === run.id);
  const points = run.confirmed && !pendingSync ? run.confirmed.points : run.points;
  const durationLabel = formatRunDuration((run.finishedAt ?? openedAt) - run.startedAt);
  const totalStars = Object.values(run.starsByStopId).reduce((a, b) => a + b, 0);

  if (isCameraOpen) {
    return (
      <FinalSelfieCamera
        onCapture={(imageDataUrl) => {
          setIsCameraOpen(false);
          void (async () => {
            const blob = await (await fetch(imageDataUrl)).blob();
            await localMedia.add({
              runId: run.id,
              routeId: pkg.id,
              blob,
              caption: `Selfie · ${pkg.title}`,
              selfie: true,
            });
            photosQuery.reload();
            setActionMessage("Selfie salvato nel diario sul dispositivo!");
          })();
        }}
        onClose={() => setIsCameraOpen(false)}
      />
    );
  }

  async function handleShare() {
    if (!pkg) return;
    const shareData = {
      title: "Percorso completato!",
      text: `Ho completato «${pkg.title}» su GeoHeritage con ${points} punti e ${totalStars} stelle!`,
      url: window.location.origin,
    };
    setActionMessage(null);
    try {
      if (navigator.share) {
        await navigator.share(shareData);
        return;
      }
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(`${shareData.text} ${shareData.url}`);
        setActionMessage("Link copiato negli appunti, pronto da condividere!");
        return;
      }
      setActionMessage("La condivisione non è supportata da questo browser.");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setActionMessage("Non è stato possibile condividere. Riprova.");
    }
  }

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-linear-to-b from-[#fff0c4] via-[#f8f3d9] to-[#dcf2e6]">
      <main className="relative z-10 mx-auto flex min-h-0 w-full max-w-108 flex-1 flex-col overflow-y-auto px-5 pt-3 pb-5">
        <header className="relative flex shrink-0 flex-col items-center text-center">
          <button
            type="button"
            onClick={() => navigate("/home", { replace: true })}
            aria-label="Torna alla schermata principale"
            className="absolute top-0 right-0 flex h-10 w-10 items-center justify-center rounded-full bg-white/75 text-text shadow-soft transition-transform active:scale-95"
          >
            <Icon icon="lucide:x" className="h-5 w-5 stroke-[2.5]" />
          </button>

          <div
            aria-hidden="true"
            className="flex h-24 w-24 items-center justify-center rounded-full bg-[#ffdc73]/70"
          >
            <svg viewBox="0 0 88 88" className="h-20 w-20">
              <path
                d="M25 14h38v20c0 17-8 27-19 27S25 51 25 34V14Z"
                fill="#ffc83d"
                stroke="#d88428"
                strokeWidth="4"
              />
              <path
                d="M25 20H13v13c0 10 7 15 16 15M63 20h12v13c0 10-7 15-16 15"
                fill="none"
                stroke="#d88428"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <path d="M44 21 48 30l10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1 4-9Z" fill="#fff" />
              <path d="M44 61v9m-13 0h26" stroke="#d88428" strokeWidth="4" strokeLinecap="round" />
              <rect x="30" y="71" width="28" height="9" rx="4" fill="#ff8a3d" />
            </svg>
          </div>

          <h1 className="mt-1 text-[27px] leading-tight text-text">
            Percorso completato!
          </h1>
          <p className="text-sm font-extrabold text-secondary-darker">{pkg.title}</p>
        </header>

        <section
          aria-label="Statistiche del percorso"
          className="mt-4 grid shrink-0 grid-cols-3 gap-2"
        >
          <MetricPill
            layout="stacked"
            icon={<Icon icon="lucide:clock" className="h-5 w-5 text-primary" />}
            label="Tempo"
            value={durationLabel}
          />
          <MetricPill
            layout="stacked"
            icon={<Icon icon="lucide:star" className="h-5 w-5 text-primary" />}
            label={pendingSync ? "Punti (in invio)" : "Punti"}
            value={String(points)}
          />
          <MetricPill
            layout="stacked"
            icon={<Icon icon="lucide:trophy" className="h-5 w-5 text-secondary" />}
            label="Stelle"
            value={`${totalStars}/${pkg.stops.length * 3}`}
          />
        </section>

        {run.confirmed?.rank && !pendingSync && (
          <p className="mt-3 rounded-full bg-white px-4 py-1.5 text-center text-sm font-bold text-text shadow-soft">
            <Icon icon="lucide:trophy" className="mr-1 inline text-primary" />
            Sei {run.confirmed.rank}° in classifica del percorso
          </p>
        )}

        <button
          type="button"
          onClick={() => setIsCameraOpen(true)}
          aria-label={selfieUrl ? "Scatta di nuovo il selfie finale" : "Scatta il selfie finale"}
          className="mx-auto mt-5 w-48 shrink-0 -rotate-2 rounded-3xl bg-white p-2.5 pb-3 text-center shadow-[0_8px_20px_rgba(22,56,74,0.18)] transition-transform active:scale-[0.98]"
        >
          <div className="relative flex h-32 items-center justify-center overflow-hidden rounded-[17px] bg-[#bfe3eb]">
            {selfieUrl ? (
              <img
                src={selfieUrl}
                alt="Selfie finale del percorso"
                className="h-full w-full object-cover"
              />
            ) : (
              <>
                <svg viewBox="0 0 160 126" className="h-full w-full">
                  <circle cx="80" cy="58" r="34" fill="#f3c29d" />
                  <path d="M45 52c1-21 15-34 35-34s34 13 35 34H45Z" fill="#17384a" />
                  <circle cx="69" cy="67" r="3" fill="#17384a" />
                  <circle cx="91" cy="67" r="3" fill="#17384a" />
                  <path
                    d="M70 78c6 6 14 6 20 0"
                    fill="none"
                    stroke="#17384a"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <path d="M0 94h160v32H0z" fill="#f9e6b8" />
                </svg>
                <span className="absolute right-2 bottom-2 flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white shadow-soft">
                  <Icon icon="lucide:camera" className="h-4 w-4" />
                </span>
              </>
            )}
          </div>
          <span className="mt-1.5 block text-[10px] font-extrabold text-text">
            {selfieUrl ? "Selfie finale · Tocca per rifare" : "Scatta il selfie finale"}
          </span>
        </button>

        <section
          aria-labelledby="route-rating-title"
          className="mt-4 shrink-0 rounded-[22px] bg-white/80 px-4 py-3 text-center shadow-soft"
        >
          <h2 id="route-rating-title" className="text-sm text-text">
            Ti è piaciuto questo percorso?
          </h2>
          <div
            role="radiogroup"
            aria-label="Valuta il percorso da 1 a 5 stelle"
            className="mt-1.5 flex justify-center gap-2"
          >
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-label={`${value} ${value === 1 ? "stella" : "stelle"}`}
                aria-checked={run.rating === value}
                onClick={() =>
                  void game
                    .rate(run, value)
                    .then(() => setActionMessage("Grazie per la valutazione!"))
                }
                className="rounded-lg p-0.5 transition-transform active:scale-90"
              >
                <Icon
                  icon="lucide:star"
                  className={`h-8 w-8 stroke-[1.5] ${
                    run.rating && run.rating >= value
                      ? "text-[#e5aa17] [&_path]:fill-[#f9c835]"
                      : "text-[#d7d9d4] [&_path]:fill-white"
                  }`}
                />
              </button>
            ))}
          </div>
        </section>

        <section className="mt-4 shrink-0 rounded-3xl bg-white/90 p-3 shadow-soft">
          <Button type="button" onClick={() => navigate("/diario")}>
            Vai al diario
          </Button>
          <Button
            type="button"
            variant="secondary"
            className="mt-2"
            onClick={() => void handleShare()}
          >
            Condividi
          </Button>
          {actionMessage && (
            <p role="status" className="mt-2 text-center text-xs font-bold text-text/70">
              {actionMessage}
            </p>
          )}
        </section>
      </main>
    </div>
  );
}
