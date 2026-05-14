import { useBanners } from "../../../hooks/useMarketing";
import { useMarketingHubStore } from "../../../store/useMarketingHubStore";
import { Edit2, Trash2, CheckCircle, XCircle } from "lucide-react";
import { getMediaUrl } from "@/shared/lib/mediaUtils";

interface Props {
  searchQuery: string;
}

const MarketingBannerList = ({ searchQuery }: Props) => {
  const { data: banners, isLoading } = useBanners();
  const setSelectedItem = useMarketingHubStore((state) => state.setSelectedItem);
  const selectedItem = useMarketingHubStore((state) => state.selectedItem);

  const filteredBanners = banners?.filter(b => 
    b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.subtitle.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (isLoading) return <div className="flex justify-center p-10 text-slate-500 font-medium">Loading banners...</div>;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-slate-500 text-xs font-bold uppercase tracking-wider">
            <th className="px-6 py-4">Banner</th>
            <th className="px-6 py-4">Status</th>
            <th className="px-6 py-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {filteredBanners?.map((banner) => (
            <tr 
              key={banner.id}
              className={`group transition-all duration-300 cursor-pointer border-l-4 ${
                selectedItem?.id === banner.id 
                  ? "bg-sky-50/80 dark:bg-sky-900/20 border-sky-500" 
                  : "hover:bg-slate-50 dark:hover:bg-slate-800/30 border-transparent"
              }`}
              onClick={() => setSelectedItem(banner)}
            >
              <td className="px-6 py-4">
                <div className="flex items-center gap-4">
                  <div className={`w-20 h-12 rounded-lg overflow-hidden shrink-0 border transition-all ${
                    selectedItem?.id === banner.id
                      ? "border-sky-400 ring-2 ring-sky-100 dark:ring-sky-900/20"
                      : "border-slate-200 dark:border-slate-700"
                  }`}>
                    {banner.imageKey ? (
                      <img 
                        src={getMediaUrl("images", banner.imageKey)} 
                        alt={banner.title} 
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-slate-100 flex items-center justify-center text-slate-400 text-[10px]">No Image</div>
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white line-clamp-1">{banner.title}</h3>
                      {selectedItem?.id === banner.id && (
                        <span className="px-1.5 py-0.5 bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400 text-[9px] font-black uppercase rounded-md animate-pulse">
                          Đang sửa
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 line-clamp-1">{banner.subtitle}</p>
                  </div>
                </div>
              </td>
              <td className="px-6 py-4">
                {banner.isActive ? (
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-full text-[10px] font-bold uppercase">
                    <CheckCircle size={12} />
                    Active
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-500 rounded-full text-[10px] font-bold uppercase">
                    <XCircle size={12} />
                    Inactive
                  </div>
                )}
              </td>
              <td className="px-6 py-4 text-right">
                <div className="flex items-center justify-end gap-2">
                  <button 
                    onClick={(e) => { e.stopPropagation(); setSelectedItem(banner); }}
                    className="p-2 text-slate-400 hover:text-sky-500 hover:bg-sky-50 dark:hover:bg-sky-900/20 rounded-lg transition-all"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button 
                    onClick={(e) => e.stopPropagation()}
                    className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg transition-all"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
          {(!filteredBanners || filteredBanners.length === 0) && (
            <tr>
              <td colSpan={3} className="px-6 py-10 text-center text-slate-400 text-sm italic">
                No banners found matching your search.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default MarketingBannerList;
