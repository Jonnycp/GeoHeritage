import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { Icon } from "@iconify/react";
import clouds from "../../../assets/clouds.svg";
import Mascot from "../../components/brand/Mascot";
import BackButton from "../../components/ui/BackButton";
import Button from "../../components/ui/Button";
import ProgressBar from "../../components/ui/ProgressBar";
import { game, offlinePacks, poiRepository } from "../../composition";
import { ApiError } from "../../data/api/RestApiClient";
import type { DownloadProgress, DownloadStepId } from "../../data/offline/OfflinePackService";

const STEPS: { id: DownloadStepId; label: string }[] = [
  { id: "map", label: "Mappa e percorso" },
  { id: "stories", label: "Storie e quiz" },
  { id: "media", label: "Immagini e audio" },
  { id: "surroundings", label: "Mappa dei dintorni" },
];

export default function DownloadOffline() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<DownloadProgress>({
    step: "map",
    done: [],
    percent: 0,
    bytes: 0,
  });
  const [error, setError] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();
    offlinePacks
      .download(id, setState, controller.signal)
      .catch((e: unknown) => {
        if ((e as DOMException)?.name === "AbortError") return;
        setError(
          e instanceof ApiError
            ? e.message
            : "Errore durante il download. Controlla la connessione e riprova.",
        );
      });
    return () => controller.abort();
  }, [id, attempt]);

  const isComplete = state.percent >= 100 && !error;
  const downloadedMb = (state.bytes / (1024 * 1024)).toFixed(1).replace(".", ",");

  async function handleStart() {
    if (!isComplete || starting) return;
    setStarting(true);
    try {
      const pkg = await poiRepository.getRoutePackage(id);
      if (pkg) await game.startRun(pkg);
    } finally {
      setStarting(false);
      navigate(`/percorso/${id}/gioca`, { replace: true });
    }
  }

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

      <section className="relative z-10 mt-2 flex justify-center">
        <Mascot
          variant="felice"
          imgClassName="w-42 shrink-0"
          bubbleClassName="-ml-2 max-w-[195px]"
        >
          {error
            ? "Ops, serve internet per scaricare il percorso!"
            : isComplete
              ? "Tutto pronto! Ora puoi giocare anche senza rete!"
              : "Scarico tutto adesso: dopo puoi giocare anche senza rete!"}
        </Mascot>
      </section>

      <section
        aria-label="Avanzamento download offline"
        className="relative z-10 mt-2 rounded-2xl bg-white p-5 shadow-glass"
      >
        <div className="flex items-center justify-between gap-3">
          <h1 className="font-title text-xl font-bold text-text">
            {error ? "Download interrotto" : isComplete ? "Percorso pronto!" : "Preparo il percorso"}
          </h1>
          <span className="font-title text-2xl font-bold text-primary">
            {state.percent}%
          </span>
        </div>

        <ProgressBar progress={state.percent} />

        <ul className="mt-5 flex flex-col gap-3.5">
          {STEPS.map((step) => {
            const status = state.done.includes(step.id)
              ? "done"
              : state.step === step.id && !error
                ? "active"
                : "pending";

            return (
              <li key={step.id} className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  {status === "done" && (
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#248A4D] text-white">
                      <Icon icon="lucide:check" className="h-4 w-4 stroke-3" />
                    </span>
                  )}
                  {status === "active" && (
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F7C531] text-text">
                      <Icon icon="lucide:arrow-down-to-line" className="h-4 w-4" />
                    </span>
                  )}
                  {status === "pending" && (
                    <span className="h-7 w-7 shrink-0 rounded-full bg-secondary/20" />
                  )}

                  <span
                    className={`text-[15px] ${
                      status === "pending"
                        ? "font-semibold text-text-darker/75"
                        : "font-bold text-text"
                    }`}
                  >
                    {step.label}
                  </span>
                </div>

                <span
                  className={`text-xs ${
                    status === "active" ? "font-bold text-text-darker" : "font-semibold text-text-darker/75"
                  }`}
                >
                  {status === "done" ? "fatto" : status === "active" ? "in corso" : "in attesa"}
                </span>
              </li>
            );
          })}
        </ul>

        <p className="mt-5 text-xs font-semibold text-text-darker">
          {error ? error : `${downloadedMb} MB scaricati sul dispositivo`}
        </p>
      </section>

      <div className="relative z-10 mt-auto flex flex-col gap-3 pt-6">
        {error ? (
          <Button
            variant="primary"
            onClick={() => {
              setError(null);
              setState({ step: "map", done: [], percent: 0, bytes: 0 });
              setAttempt((a) => a + 1);
            }}
          >
            Riprova download
          </Button>
        ) : (
          <Button
            variant="primary"
            onClick={() => void handleStart()}
            disabled={!isComplete || starting}
          >
            {starting ? "Avvio…" : "Inizia a giocare"}
          </Button>
        )}
      </div>
    </main>
  );
}
