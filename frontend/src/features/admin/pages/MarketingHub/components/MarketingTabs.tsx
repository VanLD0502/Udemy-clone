import { useMarketingHubStore } from "../../../store/useMarketingHubStore";

const MarketingTabs = () => {
  const { activeTab, setActiveTab, selectedItem } = useMarketingHubStore();

  const tabs = [
    { id: "campaign", label: "Global Campaigns" },
    { id: "banner", label: "Banners" },
  ];

  return (
    <div className="flex items-center border-b border-slate-100 dark:border-slate-800">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => setActiveTab(tab.id as any)}
          className={`px-6 py-3 text-sm font-medium transition-all relative ${
            activeTab === tab.id
              ? "text-sky-500"
              : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
          }`}
        >
          {tab.label}
          {activeTab === tab.id && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-sky-500 rounded-full" />
          )}
        </button>
      ))}
      
    </div>
  );
};

export default MarketingTabs;
