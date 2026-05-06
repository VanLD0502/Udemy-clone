import api from "@/shared/lib/axios";
import type { 
  BannerAdminDto, 
  CreateBannerRequest, 
  CreateGlobalCampaignRequest, 
  UpdateGlobalCampaignRequest 
} from "./types/marketing.types";

export const marketingService = {
  getBanners: async (): Promise<BannerAdminDto[]> => {
    const response = await api.get("/banners", { withCredentials: true });
    return response.data;
  },

  getGlobalCampaigns: async (): Promise<BannerAdminDto[]> => {
    const response = await api.get("/admin/campaigns/global", { withCredentials: true });
    return response.data;
  },

  createBanner: async (data: CreateBannerRequest) => {
    const response = await api.post("/admin/campaigns/banner", data, { withCredentials: true });
    return response.data;
  },

  updateBanner: async (id: number, data: Partial<BannerAdminDto>) => {
    const response = await api.put(`/admin/campaigns/banner/${id}`, data, { withCredentials: true });
    return response.data;
  },

  deleteBanner: async (id: number) => {
    const response = await api.delete(`/admin/campaigns/banner/${id}`, { withCredentials: true });
    return response.data;
  },

  createGlobalCampaign: async (data: CreateGlobalCampaignRequest) => {
    const response = await api.post("/admin/campaigns/global-campaign", data, { withCredentials: true });
    return response.data;
  },

  updateGlobalCampaign: async (id: number, data: UpdateGlobalCampaignRequest) => {
    const response = await api.put(`/admin/campaigns/global/${id}`, data, { withCredentials: true });
    return response.data;
  },
};
