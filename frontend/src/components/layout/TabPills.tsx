interface TabPillsProps {
  tabs: { id: string; label: string }[];
  activeTab: string;
  setActiveTab: (tabId: string) => void;
}

const TabPills = ({ tabs, activeTab, setActiveTab }: TabPillsProps) => {
    return <div className="flex shrink-0 items-center rounded-full bg-secondary/10 p-1">
              {tabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.id)
                    }}
                    className={`flex-1 cursor-pointer rounded-full py-2.5 text-sm font-extrabold transition-all ${
                      isActive
                        ? "bg-secondary text-white shadow-xs"
                        : "text-text/65"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
}

export default TabPills;