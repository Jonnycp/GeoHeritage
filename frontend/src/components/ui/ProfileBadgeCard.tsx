export type BadgeIconType = "camera" | "pin" | "star" | "trophy";
export type BadgeColorTheme = "orange" | "teal" | "yellow";

export interface UserBadgeItem {
  id: string | number;
  title: string;
  icon: BadgeIconType;
  theme: BadgeColorTheme;
  isNew?: boolean;
  locked?: boolean;
}

interface ProfileBadgeCardProps {
  badge: UserBadgeItem;
  onClick?: (badge: UserBadgeItem) => void;
}

const THEME_FACES: Record<
  BadgeColorTheme | "locked",
  { top: string; left: string; right: string }
> = {
  orange: { top: "#ffab5c", left: "#ff8c38", right: "#f06d1f" },
  teal: { top: "#42cfb9", left: "#22b8a0", right: "#149984" },
  yellow: { top: "#fde068", left: "#f9c835", right: "#dfa619" },
  locked: { top: "#cfd8dc", left: "#b8c4ca", right: "#9eadb4" },
};

function renderBadgeGlyph(icon: BadgeIconType, locked: boolean) {
  if (locked) {
    return (
      <g
        fill="none"
        stroke="#ffffff"
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="26" y="34" width="16" height="12" rx="2.5" />
        <path d="M29.5 34v-4a4.5 4.5 0 0 1 9 0v4" />
      </g>
    );
  }

  switch (icon) {
    case "camera":
      return (
        <g
          fill="none"
          stroke="#ffffff"
          strokeWidth={2.3}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M24 31h4l2-3h8l2 3h4a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H24a2 2 0 0 1-2-2V33a2 2 0 0 1 2-2Z" />
          <circle cx="34" cy="38" r="3.5" />
        </g>
      );
    case "pin":
      return (
        <g
          fill="none"
          stroke="#ffffff"
          strokeWidth={2.4}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M41 35c0 5.5-7 11.5-7 11.5S27 40.5 27 35a7 7 0 1 1 14 0Z" />
          <circle cx="34" cy="35" r="2.5" />
        </g>
      );
    case "trophy":
      return (
        <g
          fill="none"
          stroke="#ffffff"
          strokeWidth={2.3}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M28 28h12v6a6 6 0 0 1-12 0v-6Z" />
          <path d="M34 40v5" />
          <path d="M29 45h10" />
        </g>
      );
    case "star":
    default:
      return (
        <polygon
          points="34,27 36.6,32.3 42.5,33.1 38.2,37.3 39.2,43.1 34,40.3 28.8,43.1 29.8,37.3 25.5,33.1 31.4,32.3"
          fill="none"
          stroke="#ffffff"
          strokeWidth={2.3}
          strokeLinejoin="round"
        />
      );
  }
}

export default function ProfileBadgeCard({
  badge,
  onClick,
}: ProfileBadgeCardProps) {
  const isLocked = Boolean(badge.locked);
  const faces = THEME_FACES[isLocked ? "locked" : badge.theme];

  return (
    <button
      type="button"
      onClick={() => onClick?.(badge)}
      className="relative flex cursor-pointer flex-col items-center justify-between rounded-[22px] bg-white px-2 pt-3 pb-3.5 text-center shadow-soft transition-transform active:scale-95"
    >
      {/* Pillola rossa NUOVO */}
      {badge.isNew && !isLocked && (
        <span className="absolute -top-2.5 right-0 z-10 rounded-full bg-[#f05d67] px-2.5 py-0.5 text-[9px] font-extrabold tracking-wide text-white uppercase shadow-sm">
          NUOVO
        </span>
      )}

      {/* Esagono / Cubo isometrico SVG */}
      <svg viewBox="0 0 68 72" className="h-16 w-16 shrink-0">
        {/* Faccia superiore */}
        <polygon points="34,6 60,21 34,36 8,21" fill={faces.top} />
        {/* Faccia sinistra */}
        <polygon points="8,21 34,36 34,66 8,51" fill={faces.left} />
        {/* Faccia destra */}
        <polygon points="60,21 34,36 34,66 60,51" fill={faces.right} />
        {/* Icona centrata */}
        {renderBadgeGlyph(badge.icon, isLocked)}
      </svg>

      <p
        className={`mt-1.5 line-clamp-2 text-xs font-extrabold leading-tight ${
          isLocked ? "text-text/45" : "text-text"
        }`}
      >
        {badge.title}
      </p>
    </button>
  );
}