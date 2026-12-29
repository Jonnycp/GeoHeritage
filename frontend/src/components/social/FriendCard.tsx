import { type Friend } from "@geoheritage/types";

interface FriendCardProps {
  friend: Friend;
  onClick?: (friend: Friend) => void;
}

export default function FriendCard({ friend, onClick }: FriendCardProps) {
  const initial = friend.nickname.trim().charAt(0).toUpperCase() || "?";
  const statusText = friend.isPlaying
    ? `Sta giocando${friend.currentRouteName ? ` · ${friend.currentRouteName}` : ""}`
    : (friend.lastSeenLabel ?? "Offline");

  return (
    <button
      type="button"
      onClick={() => onClick?.(friend)}
      className="flex w-full cursor-pointer items-center gap-3.5 rounded-3xl bg-white px-4 py-3.5 text-left shadow-soft transition-transform active:scale-[0.98]"
    >
      {/* Avatar circolare con iniziale + pallino online se sta giocando */}
      <div className="relative shrink-0">
        <div
          className="flex h-12 w-12 items-center justify-center rounded-full text-lg font-extrabold text-white bg-primary"
        >
          {friend.userImageUrl ? <img src={friend.userImageUrl} alt={friend.nickname} className="h-full w-full rounded-full object-cover" /> : initial}
        </div>

        {friend.isPlaying && (
          <span
            aria-label="In partita"
            className="absolute right-0 bottom-0 h-3.5 w-3.5 rounded-full border-2 border-white bg-[#26b59f]"
          />
        )}
      </div>

      {/* Nome e stato */}
      <div className="min-w-0 flex-1">
        <p className="truncate text-base font-extrabold leading-tight text-text">
          {friend.nickname}
        </p>
        <p
          className={`mt-0.5 truncate text-xs font-semibold ${
            friend.isPlaying ? "text-[#26b59f]" : "text-text/50"
          }`}
        >
          {statusText}
        </p>
      </div>

      {/* Punteggio a destra */}
      <div className="shrink-0 text-right leading-tight">
        <p className="text-base font-extrabold tabular-nums text-text">
          {friend.points.toLocaleString("it-IT")}
        </p>
        <p className="text-[11px] font-semibold text-text/50">punti</p>
      </div>
    </button>
  );
}