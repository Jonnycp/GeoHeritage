export interface LeaderboardPlayer {
  id: string | number;
  name: string;
  avatarColor: string;
  avatarUrl?: string;
  weeklyPoints: number;
  allTimePoints: number;
  isFriend?: boolean;
  isCurrentUser?: boolean;
}

export interface RankedPlayer extends LeaderboardPlayer {
  rank: number;
  points: number;
}

interface LeaderboardPodiumProps {
  topThree: RankedPlayer[];
  onSelectPlayer?: (player: RankedPlayer) => void;
}

function PodiumAvatar({
  player,
  isFirst,
}: {
  player: RankedPlayer;
  isFirst: boolean;
}) {
  const initial = player.name.trim().charAt(0).toUpperCase() || "?";
  const sizeClass = isFirst ? "h-20 w-20 text-3xl" : "h-15 w-15 text-2xl";

  return (
    <div className="relative flex flex-col items-center">
      {/* Corona dorata sopra il 1° classificato */}
      {isFirst && (
        <svg
          viewBox="0 0 28 22"
          aria-hidden="true"
          className="mb-1 h-5 w-7 drop-shadow-xs"
        >
          <path
            d="M3 18 1.5 5.5 9 11 14 2.5 19 11 26.5 5.5 25 18Z"
            fill="#f9c835"
            stroke="#d99316"
            strokeWidth={1.6}
            strokeLinejoin="round"
          />
        </svg>
      )}

      <div
        style={{
          backgroundColor: player.avatarUrl ? undefined : player.avatarColor,
        }}
        className={`flex items-center justify-center overflow-hidden rounded-full border-4 border-white font-extrabold text-white shadow-soft ${sizeClass}`}
      >
        {player.avatarUrl ? (
          <img
            src={player.avatarUrl}
            alt={player.name}
            className="h-full w-full object-cover"
          />
        ) : (
          initial
        )}
      </div>
    </div>
  );
}

export default function LeaderboardPodium({
  topThree,
  onSelectPlayer,
}: LeaderboardPodiumProps) {
  const first = topThree[0];
  const second = topThree[1];
  const third = topThree[2];

  // Ordine visivo del podio: 2° a sinistra, 1° al centro, 3° a destra
  const slots: {
    place: 1 | 2 | 3;
    player?: RankedPlayer;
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
                onClick={() => onSelectPlayer?.(player)}
                className="mb-2 flex w-full cursor-pointer flex-col items-center px-1 text-center transition-transform active:scale-95"
              >
                <PodiumAvatar player={player} isFirst={isFirst} />

                <p className="mt-1.5 w-full truncate text-sm font-extrabold leading-tight text-text">
                  {player.isCurrentUser ? `Tu · ${player.name}` : player.name}
                </p>
                <p className="mt-0.5 text-xs font-extrabold tabular-nums text-secondary-darker">
                  {player.points.toLocaleString("it-IT")} pt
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