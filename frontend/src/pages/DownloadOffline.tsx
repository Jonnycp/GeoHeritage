import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { Icon } from "@iconify/react";
import Button from "../components/ui/Button";
import Mascot from "../components/ui/Mascot";
import { getRouteById } from "../data/routes";

const OFFLINE_STORAGE_KEY = "geoheritage:offline-routes";
const TOTAL_SIZE_MB = 38;

interface DownloadStep {
  id: string;
  label: string;
  minDonePercent: number;
  minActivePercent: number;
}

const DOWNLOAD_STEPS: DownloadStep[] = [
  {
    id: "map",
    label: "Mappa e percorso",
    minActivePercent: 0,
    minDonePercent: 26,
  },
  {
    id: "stories",
    label: "Storie e quiz",
    minActivePercent: 26,
    minDonePercent: 48,
  },
  {
    id: "media",
    label: "Immagini e audio",
    minActivePercent: 48,
    minDonePercent: 84,
  },
  {
    id: "surroundings",
    label: "Mappa dei dintorni",
    minActivePercent: 84,
    minDonePercent: 100,
  },
];

function markOfflineReady(routeId: number) {
  try {
    const raw = localStorage.getItem(OFFLINE_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    const current = Array.isArray(parsed) ? parsed.map(Number) : [];
    if (!current.includes(routeId)) {
      localStorage.setItem(
        OFFLINE_STORAGE_KEY,
        JSON.stringify([...current, routeId])
      );
    }
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

export default function DownloadOffline() {
  const { id } = useParams();
  const navigate = useNavigate();
  const route = getRouteById(id);

  const [progress, setProgress] = useState(0);
  const [startMessage, setStartMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!route) return;

    const timer = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          window.clearInterval(timer);
          return 100;
        }
        const next = Math.min(100, prev + 2);
        if (next === 100) {
          markOfflineReady(route.id);
          window.clearInterval(timer);
        }
        return next;
      });
    }, 65);

    return () => window.clearInterval(timer);
  }, [route]);

  function handleBack() {
    if (window.history.length > 1) {
      navigate(-1);
    } else if (route) {
      navigate(`/percorso/${route.id}`);
    } else {
      navigate("/home");
    }
  }

  if (!route) {
    return (
      <div className="flex min-h-dvh w-full flex-col items-center justify-center bg-gradient-to-b from-[#bfe3ee] to-[#ddf5ef] px-6 text-center">
        <h1 className="font-title text-2xl font-bold text-text">
          Percorso non trovato
        </h1>
        <p className="mt-2 text-sm font-semibold text-text-darker">
          Impossibile scaricare il percorso selezionato.
        </p>
        <div className="mt-6 w-full max-w-xs">
          <Button variant="primary" onClick={() => navigate("/home")}>
            Torna alla mappa
          </Button>
        </div>
      </div>
    );
  }

  const isComplete = progress >= 100;
  const downloadedMb = Math.round((progress / 100) * TOTAL_SIZE_MB);

  return (
    <div className="relative flex min-h-dvh w-full flex-col overflow-hidden bg-gradient-to-b from-[#bfe3ee] to-[#ddf5ef] px-5 pt-9 pb-8">
      {/* Nuvole decorative morbide sullo sfondo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-24 -left-10 h-14 w-48 rounded-full bg-white/35"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-14 -right-8 h-16 w-44 rounded-full bg-white/35"
      />

      {/* Pulsante Indietro */}
      <header className="relative z-10 flex items-center">
        <button
          type="button"
          onClick={handleBack}
          aria-label="Torna al dettaglio percorso"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white/95 text-text shadow-soft backdrop-blur-sm transition-transform active:scale-95"
        >
          <Icon icon="lucide:chevron-left" className="h-6 w-6" />
        </button>
      </header>

      {/* Mascotte e fumetto */}
      <section className="relative z-10 mt-2 flex justify-center">
        <Mascot
          variant="felice"
          className="w-42 shrink-0"
          bubbleClassName="-ml-2 max-w-[195px]"
        >
          {isComplete
            ? "Tutto pronto! Ora puoi giocare anche senza rete!"
            : "Scarico tutto adesso: dopo puoi giocare anche senza rete!"}
        </Mascot>
      </section>

      {/* Scheda avanzamento download */}
      <section
        aria-label="Avanzamento download offline"
        className="relative z-10 mt-2 rounded-[28px] bg-white p-5 shadow-glass"
      >
        <div className="flex items-center justify-between gap-3">
          <h1 className="font-title text-[21px] font-bold text-text">
            {isComplete ? "Percorso pronto!" : "Preparo il percorso"}
          </h1>
          <span className="font-title text-2xl font-bold text-primary">
            {progress}%
          </span>
        </div>

        {/* Barra di avanzamento */}
        <div
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          className="mt-3 h-3.5 w-full overflow-hidden rounded-full bg-[#E3F3F0]"
        >
          <div
            className="h-full rounded-full bg-secondary shadow-[inset_0_-2px_0_var(--color-secondary-darker)] transition-all duration-100 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Checklist risorse offline */}
        <ul className="mt-5 flex flex-col gap-3.5">
          {DOWNLOAD_STEPS.map((step) => {
            const state =
              progress >= step.minDonePercent
                ? "done"
                : progress >= step.minActivePercent
                  ? "active"
                  : "pending";

            return (
              <li
                key={step.id}
                className="flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  {state === "done" && (
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#248A4D] text-white">
                      <Icon icon="lucide:check" className="h-4 w-4 stroke-[3]" />
                    </span>
                  )}

                  {state === "active" && (
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F7C531] text-text">
                      <Icon
                        icon="lucide:arrow-down-to-line"
                        className="h-4 w-4"
                      />
                    </span>
                  )}

                  {state === "pending" && (
                    <span className="h-7 w-7 shrink-0 rounded-full bg-[#D8ECE8]" />
                  )}

                  <span
                    className={`text-[15px] ${
                      state === "pending"
                        ? "font-semibold text-text-darker/75"
                        : "font-bold text-text"
                    }`}
                  >
                    {step.label}
                  </span>
                </div>

                <span
                  className={`text-xs ${
                    state === "active"
                      ? "font-bold text-text-darker"
                      : state === "done"
                        ? "font-semibold text-text-darker"
                        : "font-semibold text-text-darker/75"
                  }`}
                >
                  {state === "done"
                    ? "fatto"
                    : state === "active"
                      ? "in corso"
                      : "in attesa"}
                </span>
              </li>
            );
          })}
        </ul>

        <p className="mt-5 text-xs font-semibold text-text-darker">
          {TOTAL_SIZE_MB} MB in totale · {downloadedMb} MB scaricati
        </p>
      </section>

      {/* Pulsante finale "Inizia a giocare" */}
      <div className="relative z-10 mt-auto flex flex-col gap-3 pt-6">
        {startMessage && (
          <div
            role="status"
            className="flex items-center justify-center gap-2 rounded-2xl bg-alert px-4 py-2.5 text-center text-xs font-bold text-text shadow-soft"
          >
            <Icon
              icon="lucide:check-circle-2"
              className="h-4 w-4 shrink-0 text-secondary-darker"
            />
            <span>{startMessage}</span>
          </div>
        )}

        {isComplete ? (
          <Button
            variant="primary"
            onClick={() =>
              setStartMessage(
                `Avvio di "${route.title}" pronto! (schermata di gioco in arrivo)`
              )
            }
          >
            Inizia a giocare
          </Button>
        ) : (
          <button
            type="button"
            disabled
            className="w-full cursor-not-allowed rounded-full bg-[#F4C29A] py-3.5 font-title text-lg font-semibold text-white"
          >
            Inizia a giocare
          </button>
        )}
      </div>
    </div>
  );
}
