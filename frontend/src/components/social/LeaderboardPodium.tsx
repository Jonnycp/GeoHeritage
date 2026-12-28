import { type LeaderboardEntry } from "@geoheritage/types"
import PodiumAvatar from "./PodiumAvatar";

interface LeaderboardPodiumProps {
  topThree: LeaderboardEntry[];
}

export default function LeaderboardPodium({
  topThree,
}: LeaderboardPodiumProps) {
  const first = topThree[0];
  const second = topThree[1];
  const third = topThree[2];

  // Ordine visivo del podio: 2° a sinistra, 1° al centro, 3° a destra
  const slots: {
    place: 1 | 2 | 3;
    player?: LeaderboardEntry;
    blockHeightClass: string;
    frontBg: string;
    topBg: string;
    numberColor: string;
    topClipPath: string;
  }[] = [
    {
      place: 2,
      player: second,
      blockHeightClass: "h-[78px]",
      frontBg: "#dce5e9",
      topBg: "#eef4f6",
      numberColor: "#7c8d96",
      topClipPath: "polygon(8% 0%, 100% 0%, 100% 100%, 0% 100%)",
    },
    {
      place: 1,
      player: first,
      blockHeightClass: "h-[112px]",
      frontBg: "#fbd862",
      topBg: "#fde99b",
      numberColor: "#a88324",
      topClipPath: "polygon(4% 0%, 96% 0%, 100% 100%, 0% 100%)",
    },
    {
      place: 3,
      player: third,
      blockHeightClass: "h-[60px]",
      frontBg: "#ebb78b",
      topBg: "#f6cda9",
      numberColor: "#926c4b",
      topClipPath: "polygon(0% 0%, 92% 0%, 100% 100%, 0% 100%)",
    },
  ];

  return (
    <div className="flex w-full items-end justify-center px-4 pt-2">
      {slots.map((slot) => {
        const isFirst = slot.place === 1;
        const player = slot.player;

        return (
          <div
            key={slot.place}
            className={`flex flex-col items-center ${
              isFirst ? "z-10 w-[38%]" : "w-[31%]"
            }`}
          >
            {/* Avatar + Nome + Punti */}
            {player ? (
              <button
                type="button"
                className="mb-2 flex w-full cursor-pointer flex-col items-center px-1 text-center transition-transform active:scale-95"
              >
                <PodiumAvatar player={player} isFirst={isFirst} />

                <p className="mt-1.5 w-full truncate text-sm font-extrabold leading-tight text-text">
                  {player.user.nickname}
                </p>
                <p className="mt-0.5 text-xs font-extrabold tabular-nums text-secondary-darker">
                  {player.allTimePoints.toLocaleString("it-IT")} pt
                </p>
              </button>
            ) : (
              <div className="mb-2 h-24" />
            )}

            {/* Gradino 3D del podio */}
            <div className="w-full">
              <div
                style={{
                  backgroundColor: slot.topBg,
                  clipPath: slot.topClipPath,
                }}
                className="h-3 w-full"
              />
              <div
                style={{ backgroundColor: slot.frontBg }}
                className={`flex w-full items-start justify-center pt-3 ${slot.blockHeightClass}`}
              >
                <span
                  style={{ color: slot.numberColor }}
                  className="text-2xl font-extrabold leading-none"
                >
                  {slot.place}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}