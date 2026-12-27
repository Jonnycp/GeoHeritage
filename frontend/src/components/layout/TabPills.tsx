interface TabItem<T extends string> {
  id: T;
  label: string;
}

interface TabPillsProps<T extends string> {
  tabs: readonly TabItem<T>[];
  activeTab: T;
  setActiveTab: (tabId: T) => void;
  variant?: "secondary" | "primary";
  className?: string;
}

const TabPills = <T extends string>({
  tabs,
  activeTab,
  setActiveTab,
  variant = "secondary",
  className = "",
}: TabPillsProps<T>) => {
  const containerStyles =
    variant === "primary"
      ? "bg-white/85 p-1.5 shadow-soft backdrop-blur-xs"
      : "shrink-0 bg-secondary/10 p-1";

  const activeStyles =
    variant === "primary"
      ? "bg-primary text-white shadow-sm"
      : "bg-secondary text-white shadow-xs";

  const inactiveStyles =
    variant === "primary" ? "text-text/60" : "text-text/65";

  return (
    <div
      className={`flex items-center rounded-full ${containerStyles} ${className}`}
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 cursor-pointer rounded-full py-2.5 text-sm font-extrabold transition-all ${
              isActive ? activeStyles : inactiveStyles
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
};

export default TabPills;
