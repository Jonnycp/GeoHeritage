import { Icon } from "@iconify/react";
import { NavLink } from "react-router";

const TABS: { path: string; label: string; icon: string }[] = [
  { path: "home", label: "Esplora", icon: "andrsrxn:map-pin" },
  { path: "carte", label: "Carte", icon: "lucide:layers" },
  { path: "diario", label: "Diario", icon: "lucide:book-open" },
  { path: "classifica", label: "Classifica", icon: "lucide:bar-chart-2" },
  { path: "profilo", label: "Profilo", icon: "lucide:user" },
];

export default function TabBar() {
  return (
    <nav className="fixed bottom-4 left-4 right-4 z-50 flex items-center justify-between rounded-full bg-white/62 p-1.5 shadow-glass backdrop-blur-md">
      {TABS.map((tab) => {
        return (
          <NavLink
            key={tab.path}
            type="button"
            to={`/${tab.path}`}
            className={({ isActive }) =>
              `select-none flex flex-1 flex-col items-center justify-center gap-0.5 rounded-full py-2 transition-all active:scale-95 text-[11px] font-semibold leading-tight ${
                isActive ? "bg-secondary text-white shadow-soft" : "text-text"
              }`
            }
          >
            <Icon icon={tab.icon} className="h-5 w-5" />
            {tab.label}
          </NavLink>
        );
      })}
    </nav>
  );
}
