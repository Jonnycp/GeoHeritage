import type { ReactNode } from "react";

export interface TabItem<T extends string> {
  id: T;
  label: string;
  badge?: ReactNode;
}

type TabVariant = "secondary" | "primary" | "white-secondary" | "muted";

interface TabPillsProps<T extends string> {
  tabs: readonly TabItem<T>[];
  activeTab: T;
  setActiveTab: (tabId: T) => void;
  variant?: TabVariant;
  ariaLabel?: string;
  className?: string;
}

const VARIANT_CLASSES: Record<
  TabVariant,
  { container: string; active: string; inactive: string }
> = {
  primary: {
    container: "bg-white/85 p-1.5 shadow-soft backdrop-blur-xs",
    active: "bg-primary text-white shadow-sm",
    inactive: "text-text/60",
  },
  "white-secondary": {
    container: "bg-white p-1.5 shadow-soft",
    active: "bg-secondary text-white shadow-sm",
    inactive: "text-text/70",
  },
  secondary: {
    container: "shrink-0 bg-secondary/10 p-1",
    active: "bg-secondary text-white shadow-xs",
    inactive: "text-text/65",
  },
  muted: {
    container: "bg-[#f0f5f7] p-1",
    active: "bg-secondary text-white shadow-soft",
    inactive: "text-text hover:text-secondary-darker",
  },
};

export default function TabPills<T extends string>({
  tabs,
  activeTab,
  setActiveTab,
  variant = "secondary",
  ariaLabel,
  className = "",
}: TabPillsProps<T>) {
  const styles = VARIANT_CLASSES[variant];

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`flex items-center rounded-full ${styles.container} ${className}`}
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => setActiveTab(tab.id)}
            className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-extrabold transition-all ${
              isActive ? styles.active : styles.inactive
            }`}
          >
            <span>{tab.label}</span>
            {tab.badge}
          </button>
        );
      })}
    </div>
  );
}
