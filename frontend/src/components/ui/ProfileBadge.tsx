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
      className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border-[3px] border-white bg-[#f9c835] text-xl font-bold text-[#1a252c] shadow-sm active:scale-95 transition-transform"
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