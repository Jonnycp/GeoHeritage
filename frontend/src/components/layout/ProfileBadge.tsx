interface ProfileBadgeProps {
  imageUrl: string;
  lvl?: number;
  onClick?: () => void;
}

export default function ProfileBadge({
  imageUrl,
  lvl = 1,
  onClick,
}: ProfileBadgeProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Profilo"
      className="select-none relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-[3px] border-white bg-alert text-xl font-bold text-text shadow-soft transition-transform active:scale-95"
    >
      <img
        src={imageUrl}
        alt="Profilo"
        className="h-full w-full object-cover rounded-full"
      />
      <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs font-bold text-text border-2 border-text">
        {lvl}
      </span>
    </button>
  );
}
