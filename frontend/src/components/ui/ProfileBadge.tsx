interface ProfileBadgeProps {
  imageUrl?: string;
  count?: number;
  onClick?: () => void;
}

export default function ProfileBadge({
  imageUrl,
  count = 3,
  onClick,
}: ProfileBadgeProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Profilo"
      className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border-[3px] border-white bg-alert text-xl font-bold text-text shadow-soft transition-transform active:scale-95"
    >
      {imageUrl ? (
        <img
          src={imageUrl}
          alt="Profilo"
          className="h-full w-full object-cover"
        />
      ) : (
        <span>{count}</span>
      )}
    </button>
  );
}