import { Icon } from "@iconify/react";
import type { LeaderboardEntry } from "@geoheritage/types";

function PodiumAvatar({
  player,
  isFirst,
}: {
  player: LeaderboardEntry;
  isFirst: boolean;
}) {
  const initial = player.user.nickname.trim().charAt(0).toUpperCase() || "?";
  const sizeClass = isFirst ? "h-20 w-20 text-3xl" : "h-15 w-15 text-2xl";

  return (
    <div className="relative flex flex-col items-center">
      {/* Corona dorata sopra il 1° classificato */}
      {isFirst && (
        <Icon
          icon="lucide:crown"
          aria-hidden="true"
          className="mb-1 h-6 w-6 fill-[#f9c835] text-[#d99316] drop-shadow-xs"
        />
      )}

      <div
        className={`flex items-center justify-center overflow-hidden rounded-full border-4 border-white bg-primary font-extrabold text-white shadow-soft ${sizeClass}`}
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
    </div>
  );
}

export default PodiumAvatar;
