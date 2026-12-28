import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { Icon } from "@iconify/react";
import Button from "../../components/ui/Button";
import Mascot from "../../components/brand/Mascot";
import { getRouteById } from "../../data/routes";
import BackButton from "../../components/ui/BackButton";
import ProgressBar from "../../components/ui/ProgressBar";
import NoRoute from "../../components/route/NoRoute";
import clouds from "../../../assets/clouds.svg";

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

  if (!route) {
    return <NoRoute />;
  }

  const isComplete = progress >= 100;
  const downloadedMb = Math.round((progress / 100) * TOTAL_SIZE_MB);

  return (
    <main className="relative flex min-h-dvh w-full flex-col bg-bg px-5 pt-7 pb-8">
      <img
            src={clouds}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -z-10 w-full max-w-md object-contain"
          />

      <header className="fixed z-20 flex items-center">
        <BackButton />
      </header>

      {/* Mascotte e fumetto */}
      <section className="relative z-10 mt-2 flex justify-center">
        <Mascot
          variant="felice"
          imgClassName="w-42 shrink-0"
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
        className="relative z-10 mt-2 rounded-2xl bg-white p-5 shadow-glass"
      >
        <div className="flex items-center justify-between gap-3">
          <h1 className="font-title text-xl font-bold text-text">
            {isComplete ? "Percorso pronto!" : "Preparo il percorso"}
          </h1>
          <span className="font-title text-2xl font-bold text-primary">
            {progress}%
          </span>
        </div>

        {/* Barra di avanzamento */}
        <ProgressBar progress={progress} />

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
                      <Icon icon="lucide:check" className="h-4 w-4 stroke-3" />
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
                    <span className="h-7 w-7 shrink-0 rounded-full bg-secondary/20" />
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
          <Button
            variant="primary"
            onClick={() => navigate(`/percorso/${route.id}/gioca`)}
            disabled={!isComplete}
          >
            Inizia a giocare
          </Button>
      </div>
    </main>
  );
}
