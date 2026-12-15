import { Icon } from "@iconify/react";

export type TabId = "esplora" | "carte" | "diario" | "classifica" | "profilo";

interface BottomTabBarProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
}

const TABS: { id: TabId; label: string; icon: string }[] = [
  { id: "esplora", label: "Esplora", icon: "andrsrxn:map-pin" },
  { id: "carte", label: "Carte", icon: "lucide:layers" },
  { id: "diario", label: "Diario", icon: "lucide:book-open" },
  { id: "classifica", label: "Classifica", icon: "lucide:bar-chart-2" },
  { id: "profilo", label: "Profilo", icon: "lucide:user" },
];

export default function Tabar({
  activeTab,
  onSelectTab,
}: BottomTabBarProps) {
  return (
    <nav className="fixed bottom-4 left-4 right-4 z-50 flex items-center justify-between rounded-full border-2 border-white bg-white/95 p-1.5 shadow-lg backdrop-blur-md">
      {TABS.map((tab) => {
        const isActive = activeTab === tab.id;

        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onSelectTab(tab.id)}
            className={`flex flex-1 flex-col items-center justify-center gap-0.5 rounded-full py-2 transition-all active:scale-95 ${
              isActive
                ? "bg-[#1ca898] text-white shadow-sm"
                : "text-[#2c3e45]"
            }`}
          >
            <Icon icon={tab.icon} className="h-5 w-5" />
            <span className="text-[11px] font-semibold leading-tight">
              {tab.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}