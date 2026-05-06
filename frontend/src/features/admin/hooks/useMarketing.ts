import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { marketingService } from "../marketingService";
import type { 
  CreateBannerRequest, 
  CreateGlobalCampaignRequest, 
  UpdateGlobalCampaignRequest,
  BannerAdminDto
} from "../types/marketing.types";

export const useBanners = () => {
  return useQuery({
    queryKey: ["admin", "banners"],
    queryFn: marketingService.getBanners,
  });
};

export const useGlobalCampaigns = () => {
  return useQuery({
    queryKey: ["admin", "campaigns", "global"],
    queryFn: marketingService.getGlobalCampaigns,
  });
};

export const useCreateBanner = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: marketingService.createBanner,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "banners"] });
    },
  });
};

export const useUpdateBanner = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<BannerAdminDto> }) => 
      marketingService.updateBanner(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "banners"] });
    },
  });
};

export const useDeleteBanner = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: marketingService.deleteBanner,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "banners"] });
    },
  });
};

export const useCreateGlobalCampaign = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: marketingService.createGlobalCampaign,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "campaigns", "global"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "banners"] });
    },
  });
};

export const useUpdateGlobalCampaign = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateGlobalCampaignRequest }) => 
      marketingService.updateGlobalCampaign(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "campaigns", "global"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "banners"] });
    },
  });
};
