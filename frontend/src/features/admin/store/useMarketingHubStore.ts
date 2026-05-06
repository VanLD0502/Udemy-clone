import { create } from "zustand";
import type { BannerAdminDto } from "../types/marketing.types";

interface MarketingHubState {
  activeTab: "campaign" | "banner";
  createType: "campaign" | "banner";
  selectedItem: BannerAdminDto | null;
  previewData: Partial<BannerAdminDto> | null;
  
  // Actions
  setActiveTab: (tab: "campaign" | "banner") => void;
  setCreateType: (type: "campaign" | "banner") => void;
  setSelectedItem: (item: BannerAdminDto | null) => void;
  updatePreviewData: (data: Partial<BannerAdminDto>) => void;
  resetHub: () => void;
}

export const useMarketingHubStore = create<MarketingHubState>((set) => ({
  activeTab: "campaign",
  createType: "campaign",
  selectedItem: null,
  previewData: null,

  setActiveTab: (tab) => set({ activeTab: tab }),
  setCreateType: (type) => set({ createType: type }),
  setSelectedItem: (item) => set({ 
    selectedItem: item, 
    previewData: item ? { ...item } : null
  }),
  updatePreviewData: (data) => set((state) => ({ 
    previewData: { ...state.previewData, ...data } 
  })),
  resetHub: () => set({ activeTab: "campaign", selectedItem: null, previewData: null }),
}));
