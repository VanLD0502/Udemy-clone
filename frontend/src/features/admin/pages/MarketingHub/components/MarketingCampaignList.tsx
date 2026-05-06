import { useGlobalCampaigns } from "../../../hooks/useMarketing";
import { useMarketingHubStore } from "../../../store/useMarketingHubStore";
import { Edit2, Trash2, CheckCircle, XCircle, Ticket } from "lucide-react";

interface Props {
  searchQuery: string;
}

const MarketingCampaignList = ({ searchQuery }: Props) => {
  const { data: campaigns, isLoading } = useGlobalCampaigns();
  const setSelectedItem = useMarketingHubStore((state) => state.setSelectedItem);
  const selectedItem = useMarketingHubStore((state) => state.selectedItem);

  const filteredCampaigns = campaigns?.filter(c => 
    c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.couponCode?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (isLoading) return <div className="flex justify-center p-10 text-slate-500 font-medium">Loading campaigns...</div>;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-slate-500 text-xs font-bold uppercase tracking-wider">
            <th className="px-6 py-4">Campaign & Coupon</th>
            <th className="px-6 py-4">Period</th>
            <th className="px-6 py-4">Status</th>
            <th className="px-6 py-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {filteredCampaigns?.map((item) => (
            <tr 
              key={item.id}
              className={`group transition-all duration-300 cursor-pointer border-l-4 ${
                selectedItem?.id === item.id 
                  ? "bg-sky-50/80 dark:bg-sky-900/20 border-sky-500" 
                  : "hover:bg-slate-50 dark:hover:bg-slate-800/30 border-transparent"
              }`}
              onClick={() => setSelectedItem(item)}
            >
              <td className="px-6 py-4">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center shrink-0 border shadow-inner transition-colors ${
                    selectedItem?.id === item.id
                      ? "bg-sky-100 dark:bg-sky-900/40 text-sky-600 border-sky-200"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-200"
                  }`}>
                    <Ticket size={24} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white line-clamp-1">{item.title}</h3>
                      {selectedItem?.id === item.id && (
                        <span className="px-1.5 py-0.5 bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400 text-[9px] font-black uppercase rounded-md animate-pulse">
                          Đang sửa
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[11px] font-mono font-bold bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                        {item.couponCode || "NO-CODE"}
                      </span>
                    </div>
                  </div>
                </div>
              </td>
              <td className="px-6 py-4">
                <div className="text-[11px] text-slate-500 font-medium">
                  <div>S: {item.startDate ? new Date(item.startDate).toLocaleDateString() : "N/A"}</div>
                  <div>E: {item.endDate ? new Date(item.endDate).toLocaleDateString() : "N/A"}</div>
                </div>
              </td>
              <td className="px-6 py-4">
                {item.isActive ? (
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
                    onClick={(e) => { e.stopPropagation(); setSelectedItem(item); }}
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
          {(!filteredCampaigns || filteredCampaigns.length === 0) && (
            <tr>
              <td colSpan={4} className="px-6 py-10 text-center text-slate-400 text-sm italic">
                No campaigns found matching your search.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default MarketingCampaignList;
