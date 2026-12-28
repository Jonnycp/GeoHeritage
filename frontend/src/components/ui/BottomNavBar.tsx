import { useNavigate } from "react-router";

export type BottomNavTab =
  | "explore"
  | "cards"
  | "diary"
  | "leaderboard"
  | "profile";

interface BottomNavBarProps {
  activeTab: BottomNavTab;
  onSelectTab?: (tab: BottomNavTab) => void;
  className?: string;
}

const NAV_ITEMS: { id: BottomNavTab; label: string; path: string }[] = [
  { id: "explore", label: "Esplora", path: "/" },
  { id: "cards", label: "Carte", path: "/cards" },
  { id: "diary", label: "Diario", path: "/diary" },
  { id: "leaderboard", label: "Classifica", path: "/leaderboard" },
  { id: "profile", label: "Profilo", path: "/profile" },
];

function renderNavIcon(id: BottomNavTab) {
  switch (id) {
    case "explore":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-5 w-5"
        >
          <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
          <circle cx="12" cy="10" r="2.5" />
        </svg>
      );
    case "cards":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-5 w-5"
        >
          <rect x="4" y="5" width="11" height="15" rx="2" />
          <path d="M9 3h9a2 2 0 0 1 2 2v12" />
        </svg>
      );
    case "diary":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-5 w-5"
        >
          <rect x="5" y="3" width="14" height="18" rx="2" />
          <line x1="9" y1="8" x2="15" y2="8" />
          <line x1="9" y1="12" x2="15" y2="12" />
          <line x1="9" y1="16" x2="12" y2="16" />
        </svg>
      );
    case "leaderboard":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-5 w-5"
        >
          <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
          <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
          <path d="M4 22h16" />
          <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
          <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
          <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
        </svg>
      );
    case "profile":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-5 w-5"
        >
          <circle cx="12" cy="8" r="4" />
          <path d="M5 20a7 7 0 0 1 14 0" />
        </svg>
      );
  }
}

export default function BottomNavBar({
  activeTab,
  onSelectTab,
  className = "",
}: BottomNavBarProps) {
  const navigate = useNavigate();

  function handleClick(item: (typeof NAV_ITEMS)[number]) {
    if (onSelectTab) {
      onSelectTab(item.id);
    } else if (item.id !== activeTab) {
      navigate(item.path);
    }
  }

  return (
    <nav
      aria-label="Navigazione principale"
      className={`flex w-full items-center justify-between rounded-full bg-white p-1.5 shadow-[0_8px_24px_rgba(15,23,42,0.1)] ${className}`}
    >
      {NAV_ITEMS.map((item) => {
        const isActive = item.id === activeTab;

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => handleClick(item)}
            aria-current={isActive ? "page" : undefined}
            className={`flex h-14 flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-full transition-all duration-200 active:scale-95 ${
              isActive
                ? "bg-primary text-white shadow-[0_4px_14px_rgba(255,122,41,0.4)]"
                : "text-text/65"
            }`}
          >
            {renderNavIcon(item.id)}
            <span className="text-[10px] font-extrabold leading-none">
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}