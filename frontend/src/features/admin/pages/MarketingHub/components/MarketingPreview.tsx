import { useMarketingHubStore } from "../../../store/useMarketingHubStore";
import BannerCarousel from "@/features/landing/components/Banner.tsx";
import { Eye, Monitor } from "lucide-react";

const MarketingPreview = () => {
  const previewData = useMarketingHubStore((state) => state.previewData);

  if (!previewData) return null;

  return (
    <div className="bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl border border-slate-200 dark:border-slate-800 rounded-2xl p-8 shadow-xl animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-sky-500 text-white rounded-lg shadow-sm">
              <Eye size={16} />
            </div>
            <span className="text-sm font-bold font-lexend text-slate-900 dark:text-white uppercase tracking-wider">Live Preview</span>
            <div className="ml-4 flex items-center gap-1.5 px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded-md text-[10px] text-slate-500 font-medium border border-slate-200 dark:border-slate-700">
              <Monitor size={12} />
              Desktop View
            </div>
          </div>
          <div className="text-[11px] text-slate-400 italic">
            This reflects how your banner will appear in the main landing page carousel.
          </div>
        </div>
        
        <div className="bg-slate-50 dark:bg-slate-900/50 rounded-2xl p-4 border border-slate-200/50 dark:border-slate-800/50 shadow-inner">
          <BannerCarousel 
            activeBanner={{
              title: previewData.title || "Your Campaign Title",
              subtitle: previewData.subtitle || "Catchy description goes here...",
              imageKey: previewData.imageKey || "",
              linkUrl: previewData.linkUrl,
              couponCode: previewData.couponCode
            }} 
          />
        </div>
      </div>
    </div>
  );
};

export default MarketingPreview;
