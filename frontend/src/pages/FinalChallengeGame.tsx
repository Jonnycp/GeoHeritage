import { useState } from "react";
import type { PointerEvent, KeyboardEvent } from "react";
import { useNavigate } from "react-router";
import MascotTip from "../components/ui/MascotTip";
import GameActionButton from "../components/ui/GameActionButton";

import gabbianoFelice from "../../assets/mascot/gabbianoFelice.svg";

interface StopCard {
  id: string;
  name: string;
  date: string;
  color: string;
}

const INITIAL_STOPS: StopCard[] = [
  { id: "arco-basso", name: "Arco Basso", date: "XII sec.", color: "#f5c69f" },
  { id: "cattedrale", name: "Cattedrale", date: "1170", color: "#e9a18b" },
  {
    id: "piazza-mercantile",
    name: "Piazza Mercantile",
    date: "XIII sec.",
    color: "#b9d8ef",
  },
  { id: "basilica", name: "Basilica", date: "1087", color: "#f7e1ab" },
];

const CORRECT_ORDER: Record<string, number> = {
  basilica: 0,
  cattedrale: 1,
  "arco-basso": 2,
  "piazza-mercantile": 3,
};
const MAX_ATTEMPTS = 3;

export default function FinalChallengeGame() {
  const navigate = useNavigate();
  const [stops, setStops] = useState(INITIAL_STOPS);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [attemptsUsed, setAttemptsUsed] = useState(0);
  const [isChestOpen, setIsChestOpen] = useState(false);
  const [feedback, setFeedback] = useState(
    "Pensa a come sei arrivato fin qui!"
  );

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
    stopId: string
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
      (stop, index) => CORRECT_ORDER[stop.id] === index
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
            CORRECT_ORDER[first.id] - CORRECT_ORDER[second.id]
        )
      );
      setFeedback("Ecco l'ordine corretto! Ora puoi aprire il forziere.");
      return;
    }

    setFeedback("Non è ancora l'ordine giusto. Riprova!");
  }

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-gradient-to-b from-[#1c5872] via-[#126b75] to-[#098477]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <span className="absolute left-[11%] top-[10%] text-sm text-white/55">★</span>
        <span className="absolute left-[20%] top-[14%] text-lg text-[#f5d477]/70">★</span>
        <span className="absolute right-[14%] top-[32%] text-xl text-white/55">★</span>
        <span className="absolute right-[24%] top-[27%] text-xs text-[#f5d477]/80">★</span>
        <span className="absolute right-[30%] top-[18%] text-sm text-white/55">★</span>
      </div>

      <main className="relative z-10 mx-auto flex min-h-0 w-full max-w-[430px] flex-1 flex-col overflow-y-auto px-5 pt-5 pb-3">
        <header className="shrink-0 text-center">
          <span className="inline-flex rounded-full bg-primary px-3.5 py-1 text-[11px] font-extrabold tracking-wide text-white">
            SFIDA FINALE
          </span>
          <h1 className="mt-2 text-[29px] font-extrabold leading-tight tracking-tight text-white">
            Apri il forziere!
          </h1>
          <p className="mx-auto mt-1 max-w-[340px] text-sm leading-snug text-white/95">
            Rimetti in ordine le 4 carte che hai raccolto, dalla più antica alla
            più recente.
          </p>
        </header>

        <div
          aria-hidden="true"
          className="flex h-[124px] shrink-0 items-center justify-center"
        >
          <svg
            viewBox="0 0 190 135"
            className="h-[124px] w-[180px] drop-shadow-[0_8px_0_rgba(8,56,63,0.28)]"
          >
            <ellipse cx="95" cy="122" rx="72" ry="8" fill="#073f49" opacity=".55" />
            {!isChestOpen && (
              <path
                d="M22 55c0-22 31-39 73-39s73 17 73 39v9H22v-9Z"
                fill="#c98747"
                stroke="#98602f"
                strokeWidth="2"
              />
            )}
            <path
              d="M22 63h146v43c0 7-6 13-13 13H35c-7 0-13-6-13-13V63Z"
              fill="#b27a3f"
            />
            <path d="M22 63h146v10H22z" fill="#f3bd35" />
            {!isChestOpen && (
              <>
                <path d="M22 55h146v9H22z" fill="#f3bd35" />
                <rect
                  x="80"
                  y="57"
                  width="30"
                  height="29"
                  rx="8"
                  fill="#f3bd35"
                  stroke="#98602f"
                  strokeWidth="3"
                />
                <circle cx="95" cy="71" r="4" fill="#98602f" />
              </>
            )}
            {isChestOpen ? (
              <g transform="translate(-5 -14) rotate(-9 95 54)">
                <path
                  d="M22 55c0-22 31-39 73-39s73 17 73 39v9H22v-9Z"
                  fill="#c98747"
                  stroke="#98602f"
                  strokeWidth="2"
                />
              </g>
            ) : null}
          </svg>
        </div>

        <ol
          aria-label="Carte del percorso, trascina per riordinare"
          className="flex shrink-0 flex-col gap-2"
        >
          {stops.map((stop, index) => (
            <li
              key={stop.id}
              data-stop-id={stop.id}
              className={`flex h-16 items-center gap-3 rounded-[20px] bg-white px-3 shadow-soft transition-transform ${
                draggedId === stop.id ? "scale-[1.02] opacity-75" : ""
              } ${
                isChestOpen && CORRECT_ORDER[stop.id] === index
                  ? "ring-[3px] ring-[#56c77b] bg-[#e6faef]"
                  : ""
              }`}
            >
              <div
                className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl"
                style={{ backgroundColor: stop.color }}
                aria-hidden="true"
              >
                <svg viewBox="0 0 32 32" className="h-8 w-8">
                  <path d="M5 14 16 6l11 8v13H5V14Z" fill="#fff" opacity=".83" />
                  <path d="M12 27V17h8v10" fill={stop.color} />
                </svg>
              </div>
              <span className="min-w-0 flex-1 text-[15px] font-extrabold text-text">
                {stop.name} · {stop.date}
              </span>
              {isChestOpen && (
                <svg
                  aria-label="Carta in posizione corretta"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#258d58"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5 shrink-0"
                >
                  <path d="m5 12 4 4L19 6" />
                </svg>
              )}
              {!isChestOpen && (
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
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="h-5 w-5"
                  >
                    <circle cx="7" cy="6" r="1.7" />
                    <circle cx="17" cy="6" r="1.7" />
                    <circle cx="7" cy="12" r="1.7" />
                    <circle cx="17" cy="12" r="1.7" />
                    <circle cx="7" cy="18" r="1.7" />
                    <circle cx="17" cy="18" r="1.7" />
                  </svg>
                </button>
              )}
            </li>
          ))}
        </ol>

        <div className="mt-4 flex justify-center">
          <div
            role="status"
            className="inline-flex items-center gap-2 rounded-full border border-2 border-white/80 bg-white/20 px-3 py-1.5 text-[11px] font-bold text-white"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </svg>
            {attemptsUsed < MAX_ATTEMPTS
              ? `Trascina per riordinare · tentativo ${attemptsUsed + 1} di ${MAX_ATTEMPTS}`
              : "Soluzione sbloccata"}
          </div>
        </div>
      </main>

      <footer className="relative z-10 mx-auto w-full max-w-[430px] shrink-0 px-5 pt-1 pb-6">
        <MascotTip
          visible
          message={feedback}
          mascot={
            <img
              src={gabbianoFelice}
              alt="Mascotte gabbiano"
              className="h-14 w-14 object-contain"
            />
          }
        />
        <GameActionButton
          label={isChestOpen ? "Vai al riepilogo" : "Apri il forziere"}
          unlocked={true}
          onClick={() => {
            if (isChestOpen) {
              navigate("/riepilogo");
            } else {
              handleOpenChest();
            }
          }}
        />
      </footer>
    </div>
  );
}
