import { type LeaderboardEntry } from "@geoheritage/types"

interface LeaderboardRowProps {
  player: LeaderboardEntry;
  onClick?: (player: LeaderboardEntry) => void;
}

export default function LeaderboardRow({
  player,
  onClick,
}: LeaderboardRowProps) {
  const initial = player.user.nickname.trim().charAt(0).toUpperCase() || "?";
  const isMe = player.isMe;

  return (
    <button
      type="button"
      onClick={() => onClick?.(player)}
      className={`flex w-full cursor-pointer items-center gap-3.5 rounded-2xl px-4 py-3 text-left transition-transform active:scale-[0.98] ${
        isMe
          ? "border-2 border-secondary bg-secondary/12 shadow-xs"
          : "border-2 border-transparent bg-[#f4f8f7]"
      }`}
    >
      {/* Posizione numerica */}
      <span
        className={`w-6 shrink-0 text-center text-sm font-extrabold tabular-nums ${
          isMe ? "text-secondary-darker" : "text-text/55"
        }`}
      >
        {player.rank}
      </span>

      {/* Avatar */}
      <div
        className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary text-sm font-extrabold text-white"
      >
        {player.user.userImageUrl ? (
          <img
            src={player.user.userImageUrl}
            alt={player.user.nickname}
            className="h-full w-full object-cover"
          />
        ) : (
          initial
        )}
      </div>

      {/* Nome */}
      <span className="min-w-0 flex-1 truncate text-[15px] font-extrabold text-text">
        {isMe ? `Tu - ${player.user.nickname}` : player.user.nickname}
      </span>

      {/* Punteggio */}
      <span
        className={`shrink-0 text-[15px] font-extrabold tabular-nums ${
          isMe ? "text-secondary-darker" : "text-text"
        }`}
      >
        {player.points.toLocaleString("it-IT")} pt
      </span>
    </button>
  );
}