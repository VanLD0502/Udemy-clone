export interface BannerAdminDto {
  id: number;
  title: string;
  subtitle: string;
  imageKey: string;
  linkUrl?: string;
  couponCode?: string;
  couponId?: number;
  isActive: boolean;
  displayOrder: number;
  startDate?: string;
  endDate?: string;
  createdAt?: string;
}

export interface CreateBannerRequest {
  title: string;
  subtitle: string;
  imageKey: string;
  linkUrl?: string;
}

export interface CreateGlobalCampaignRequest {
  title: string;
  subtitle: string;
  imageKey: string;
  linkUrl?: string;
  couponCode: string;
  discountValue: number;
  couponType: number; // 0: Fixed, 1: Percentage
  startDate: string;
  expiryDate: string;
}

export interface UpdateGlobalCampaignRequest extends CreateGlobalCampaignRequest {
  bannerId: number;
  isActive: boolean;
}
