import { Icon } from "@iconify/react";
import gabbianoFelice from "../../../assets/mascot/gabbianoFelice.svg";
import type { RouteStop } from "../../data/routes";

interface ArrivalScreenProps {
  stop: RouteStop;
  totalStops: number;
  onDiscoverStory: () => void;
  onClose: () => void;
}

export default function ArrivalScreen({
  stop,
  totalStops,
  onDiscoverStory,
  onClose,
}: ArrivalScreenProps) {
  return (
    <section
      role="dialog"
      aria-modal="true"
      aria-labelledby="arrival-title"
      className="arrival-backdrop fixed inset-0 z-40 flex min-h-dvh flex-col items-center overflow-y-auto px-6 pb-5 pt-14 text-white"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Torna alla schermata di gioco"
        className="fixed left-4 top-[calc(env(safe-area-inset-top)+1rem)] z-50 flex h-11 w-11 items-center justify-center rounded-full border border-white/60 bg-white/20 text-white shadow-soft backdrop-blur-sm transition-transform active:scale-95"
      >
        <Icon icon="lucide:x" className="h-6 w-6" />
      </button>

      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <Icon icon="lucide:star" className="absolute left-[12%] top-[15%] h-6 w-6 fill-[#f9c835] text-white drop-shadow" />
        <Icon icon="lucide:star" className="absolute right-[16%] top-[11%] h-4 w-4 fill-[#ff6b6b] text-white drop-shadow" />
        <Icon icon="lucide:star" className="absolute right-[9%] top-[20%] h-5 w-5 fill-white text-white drop-shadow" />
        <Icon icon="lucide:star" className="absolute right-[13%] top-[48%] h-6 w-6 fill-[#f9c835] text-white drop-shadow" />
        <Icon icon="lucide:star" className="absolute left-[16%] top-[53%] h-5 w-5 fill-[#ff8a3d] text-white drop-shadow" />
      </div>

      <div className="relative flex w-full max-w-sm flex-1 flex-col items-center">
        <div
          className="arrival-rings relative mt-5 flex w-[min(72vw,18rem)] shrink-0 items-center justify-center"
          aria-hidden="true"
        >
          <span className="arrival-ring arrival-ring-one" />
          <span className="arrival-ring arrival-ring-two" />
          <span className="arrival-ring arrival-ring-three" />
          <div className="relative z-10 flex h-24 w-24 items-center justify-center rounded-full border-[5px] border-white bg-[#ff8a3d] shadow-[0_8px_0_rgb(22_56_74/0.14)]">
            <Icon icon="lucide:map-pin" className="h-12 w-12 stroke-[2.5]" />
            <span className="absolute -bottom-8 h-8 w-3 rounded-b-full bg-[#ff8a3d]" />
          </div>
        </div>

        <div className="relative z-10 mt-7 text-center">
          <h1
            id="arrival-title"
            className="font-title text-[34px] font-extrabold leading-tight drop-shadow-[0_3px_0_rgb(15_127_115/0.8)]"
          >
            Sei arrivato!
          </h1>
          <p className="mt-1 font-title text-lg font-bold">{stop.name}</p>
          <div className="mt-2 inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/20 px-3 py-1.5 text-xs font-extrabold shadow-sm backdrop-blur-sm">
            <Icon icon="lucide:smartphone" className="h-4 w-4" />
            <span>
              Tappa {stop.order} di {totalStops}
            </span>
          </div>
        </div>

        <div className="relative z-10 mt-auto flex w-full items-end gap-2 pt-5">
          <img
            src={gabbianoFelice}
            alt=""
            className="h-32 w-28 shrink-0 object-contain drop-shadow-sm"
          />
          <p className="mb-6 rounded-[20px] border-[3px] border-[#d9a85f] bg-[#fbf0d4] px-3 py-3 text-sm font-bold leading-snug text-[#6b4a2b] shadow-soft">
            Metti via il telefono e alza lo sguardo: questa facciata ha una
            storia da raccontarti!
          </p>
        </div>

        <div className="relative z-10 mt-2 w-full">
          <button
            type="button"
            onClick={onDiscoverStory}
            className="w-full rounded-full bg-primary py-3.5 font-title text-lg font-bold text-white shadow-[0_6px_0_var(--color-primary-darker)] transition active:translate-y-1 active:shadow-none"
          >
            Scopri la storia
          </button>
        </div>
      </div>
    </section>
  );
}
