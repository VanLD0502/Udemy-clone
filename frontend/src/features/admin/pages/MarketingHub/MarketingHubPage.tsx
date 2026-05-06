import { useState, useEffect } from "react";
import { Megaphone, Plus, Eye, Search, Filter } from "lucide-react";
import { useMarketingHubStore } from "../../store/useMarketingHubStore";
import MarketingTabs from "./components/MarketingTabs";
import MarketingBannerList from "./components/MarketingBannerList";
import MarketingCampaignList from "./components/MarketingCampaignList";
import MarketingForm from "./components/MarketingForm";
import MarketingPreview from "./components/MarketingPreview";

const MarketingHubPage = () => {
  const activeTab = useMarketingHubStore((state) => state.activeTab);
  const setSelectedItem = useMarketingHubStore((state) => state.setSelectedItem);
  const setCreateType = useMarketingHubStore((state) => state.setCreateType);
  const selectedItem = useMarketingHubStore((state) => state.selectedItem);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (!selectedItem) {
      setCreateType(activeTab === "campaign" ? "campaign" : "banner");
    }
  }, [activeTab, selectedItem, setCreateType]);

  return (
    <div className="flex flex-col h-full space-y-6">
      {/* LAYER 1: HEADER & TABS */}
      <div className="bg-white dark:bg-slate-900 rounded-xl p-4 shadow-sm border border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-sky-100 dark:bg-sky-900/30 text-sky-500 rounded-lg">
              <Megaphone size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-bold font-lexend text-slate-900 dark:text-white">Marketing Hub</h1>
              <p className="text-sm text-slate-500">Manage your banners and global campaigns</p>
            </div>
          </div>
        </div>
        
        <MarketingTabs />
      </div>

      {/* LAYER 4: FORM ON TOP */}
      <div className="space-y-6">
        <MarketingForm />
      </div>

      {/* LAYER 5: LIST IN MIDDLE */}
      <div className="bg-white dark:bg-slate-900 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-sky-500 rounded-full" />
            Existing {activeTab === "campaign" ? "Campaigns" : "Banners"}
          </h3>

          <div className="flex items-center gap-2 flex-1 md:max-w-md">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="Search..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-sky-500 outline-none transition-all text-sm shadow-sm"
              />
            </div>
            <button className="p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-600 hover:bg-slate-100 transition-all shadow-sm">
              <Filter size={18} />
            </button>
          </div>
        </div>

        <div className="min-h-[300px]">
          {activeTab === "campaign" ? (
            <MarketingCampaignList searchQuery={searchQuery} />
          ) : (
            <MarketingBannerList searchQuery={searchQuery} />
          )}
        </div>
      </div>

      {/* LAYER 6: LIVE PREVIEW AT BOTTOM (STATIC) */}
      <div className="pt-6">
        <MarketingPreview />
      </div>
    </div>
  );
};

export default MarketingHubPage;
