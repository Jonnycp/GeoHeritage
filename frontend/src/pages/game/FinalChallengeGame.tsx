import { useMemo, useState } from "react";
import type { PointerEvent, KeyboardEvent } from "react";
import { useNavigate, useParams } from "react-router";
import { Icon } from "@iconify/react";
import Mascot from "../../components/brand/Mascot";
import Button from "../../components/ui/Button";
import NoRoute from "../../components/route/NoRoute";
import TreasureChestSvg from "../../components/game/TreasureChestSvg";
import { getRouteById, type StopBadgeColor } from "../../data/routes";

interface StopCard {
  id: string;
  name: string;
  order: number;
  color: string;
}

const BADGE_BG_COLOR: Record<StopBadgeColor, string> = {
  secondary: "#22b8a5",
  primary: "#ff8a3d",
  yellow: "#f7e1ab",
  coral: "#e9a18b",
  navy: "#b9d8ef",
};

const MAX_ATTEMPTS = 3;

export default function FinalChallengeGame() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const route = getRouteById(id);

  const correctOrderIds = useMemo(
    () => (route ? [...route.stops].sort((a, b) => a.order - b.order).map((s) => String(s.id)) : []),
    [route],
  );

  const initialStops = useMemo<StopCard[]>(() => {
    if (!route) return [];
    const sorted = [...route.stops].sort((a, b) => a.order - b.order);
    const cards = sorted.map((s) => ({
      id: String(s.id),
      name: s.shortName,
      order: s.order,
      color: BADGE_BG_COLOR[s.color],
    }));
    // Ordine iniziale mescolato in modo deterministico (evita Math.random nel render)
    return cards.length > 1 ? [...cards].reverse() : cards;
  }, [route]);

  const [stops, setStops] = useState<StopCard[]>(initialStops);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [attemptsUsed, setAttemptsUsed] = useState(0);
  const [isChestOpen, setIsChestOpen] = useState(false);
  const [feedback, setFeedback] = useState("Pensa a come sei arrivato fin qui!");

  if (!route) {
    return <NoRoute />;
  }

  function moveStop(fromId: string, toId: string) {
    if (fromId === toId || isChestOpen) return;

    setStops((currentStops) => {
      const fromIndex = currentStops.findIndex((stop) => stop.id === fromId);
      const toIndex = currentStops.findIndex((stop) => stop.id === toId);
      if (fromIndex < 0 || toIndex < 0) return currentStops;

      const nextStops = [...currentStops];
      const [movedStop] = nextStops.splice(fromIndex, 1);
      if (!movedStop) return currentStops;
      nextStops.splice(toIndex, 0, movedStop);
      return nextStops;
    });
  }

  function handlePointerMove(event: PointerEvent<HTMLButtonElement>) {
    if (!draggedId) return;
    const target = document
      .elementFromPoint(event.clientX, event.clientY)
      ?.closest<HTMLElement>("[data-stop-id]");
    const targetId = target?.dataset.stopId;
    if (targetId) moveStop(draggedId, targetId);
  }

  function handlePointerUp(event: PointerEvent<HTMLButtonElement>) {
    handlePointerMove(event);
    setDraggedId(null);
  }

  function handleHandleKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    stopId: string,
  ) {
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    event.preventDefault();

    const currentIndex = stops.findIndex((stop) => stop.id === stopId);
    const targetIndex = currentIndex + (event.key === "ArrowUp" ? -1 : 1);
    const targetStop = stops[targetIndex];
    if (targetStop) moveStop(stopId, targetStop.id);
  }

  function handleOpenChest() {
    if (isChestOpen) return;

    const isCorrectOrder = stops.every(
      (stop, index) => correctOrderIds[index] === stop.id,
    );

    if (isCorrectOrder) {
      setIsChestOpen(true);
      setFeedback("Ce l'hai fatta! Il tesoro è tuo!");
      return;
    }

    const nextAttempt = attemptsUsed + 1;
    setAttemptsUsed(nextAttempt);
    if (nextAttempt >= MAX_ATTEMPTS) {
      setStops((currentStops) =>
        [...currentStops].sort(
          (first, second) =>
            correctOrderIds.indexOf(first.id) -
            correctOrderIds.indexOf(second.id),
        ),
      );
      setFeedback("Ecco l'ordine corretto! Ora puoi aprire il forziere.");
      return;
    }

    setFeedback("Non è ancora l'ordine giusto. Riprova!");
  }

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-linear-to-b from-[#1c5872] via-[#126b75] to-[#098477]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <Icon icon="lucide:star" className="absolute top-[10%] left-[11%] h-3.5 w-3.5 text-white/55 [&_path]:fill-current" />
        <Icon icon="lucide:star" className="absolute top-[14%] left-[20%] h-4.5 w-4.5 text-[#f5d477]/70 [&_path]:fill-current" />
        <Icon icon="lucide:star" className="absolute top-[32%] right-[14%] h-5 w-5 text-white/55 [&_path]:fill-current" />
        <Icon icon="lucide:star" className="absolute top-[27%] right-[24%] h-3 w-3 text-[#f5d477]/80 [&_path]:fill-current" />
        <Icon icon="lucide:star" className="absolute top-[18%] right-[30%] h-3.5 w-3.5 text-white/55 [&_path]:fill-current" />
      </div>

      <main className="relative z-10 mx-auto flex min-h-0 w-full max-w-[430px] flex-1 flex-col overflow-y-auto px-5 pt-5 pb-3">
        <header className="shrink-0 text-center">
          <span className="inline-flex rounded-full bg-primary px-3.5 py-1 text-[11px] font-extrabold tracking-wide text-white">
            SFIDA FINALE
          </span>
          <h1 className="mt-2 text-[29px] leading-tight tracking-tight text-white">
            Apri il forziere!
          </h1>
          <p className="mx-auto mt-1 max-w-[340px] text-sm leading-snug text-white/95">
            Rimetti in ordine le {stops.length} tappe che hai completato, dalla
            prima all&apos;ultima.
          </p>
        </header>

        <div
          aria-hidden="true"
          className="flex h-[124px] shrink-0 items-center justify-center"
        >
          <TreasureChestSvg open={isChestOpen} />
        </div>

        <ol
          aria-label="Carte del percorso, trascina per riordinare"
          className="flex shrink-0 flex-col gap-2"
        >
          {stops.map((stop, index) => {
            const isCorrect = correctOrderIds[index] === stop.id;
            return (
              <li
                key={stop.id}
                data-stop-id={stop.id}
                className={`flex h-16 items-center gap-3 rounded-[20px] px-3 shadow-soft transition-transform ${
                  draggedId === stop.id ? "scale-[1.02] opacity-75" : ""
                } ${
                  isChestOpen && isCorrect
                    ? "bg-[#e6faef] ring-[3px] ring-[#56c77b]"
                    : "bg-white"
                }`}
              >
                <div
                  className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl text-white"
                  style={{ backgroundColor: stop.color }}
                  aria-hidden="true"
                >
                  <Icon icon="lucide:landmark" className="h-5 w-5" />
                </div>
                <span className="min-w-0 flex-1 text-[15px] font-extrabold text-text">
                  {stop.name} · Tappa {stop.order}
                </span>
                {isChestOpen ? (
                  <Icon
                    icon="lucide:check"
                    aria-label="Carta in posizione corretta"
                    className="h-5 w-5 shrink-0 stroke-[3] text-[#258d58]"
                  />
                ) : (
                  <button
                    type="button"
                    aria-label={`Trascina per spostare ${stop.name}. Usa le frecce su e giù per riordinare.`}
                    className="flex h-10 w-8 shrink-0 touch-none cursor-grab items-center justify-center text-[#9aa8aa] active:cursor-grabbing"
                    onPointerDown={(event) => {
                      event.preventDefault();
                      event.currentTarget.setPointerCapture(event.pointerId);
                      setDraggedId(stop.id);
                    }}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={() => setDraggedId(null)}
                    onKeyDown={(event) => handleHandleKeyDown(event, stop.id)}
                  >
                    <Icon icon="lucide:grip-vertical" className="h-5 w-5" />
                  </button>
                )}
              </li>
            );
          })}
        </ol>

        <div className="mt-4 flex justify-center">
          <div
            role="status"
            className="inline-flex items-center gap-2 rounded-full border-2 border-white/80 bg-white/20 px-3 py-1.5 text-[11px] font-bold text-white"
          >
            <Icon icon="lucide:clock" className="h-4 w-4 stroke-[2.8]" />
            {attemptsUsed < MAX_ATTEMPTS
              ? `Trascina per riordinare · tentativo ${attemptsUsed + 1} di ${MAX_ATTEMPTS}`
              : "Soluzione sbloccata"}
          </div>
        </div>
      </main>

      <footer className="relative z-10 mx-auto w-full max-w-[430px] shrink-0 px-5 pt-1 pb-6">
        <Mascot
          variant="felice"
          imgClassName="h-14 w-14 object-contain"
          bubbleClassName="text-sm!"
        >
          {feedback}
        </Mascot>
        <Button
          type="button"
          onClick={() => {
            if (isChestOpen) {
              navigate(`/percorso/${id}/riepilogo/demo`, { replace: true });
            } else {
              handleOpenChest();
            }
          }}
        >
          {isChestOpen ? "Vai al riepilogo" : "Apri il forziere"}
        </Button>
      </footer>
    </div>
  );
}
