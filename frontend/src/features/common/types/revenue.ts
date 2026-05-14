/**
 * Revenue and Financial related types for LearnSphere.
 */

export interface RevenueAnalyticsDto {
    totalRevenue: number;
    instructorEarnings: number;
    platformFees: number;
    totalOrders: number;
    trends: DailyRevenueDto[];
}

export interface DailyRevenueDto {
    date: string;
    grossRevenue: number;
    netProfit: number; // For Admin this is PlatformFee, for Instructor this is Earning
}

export interface InstructorStatisticsOverviewDto {
    totalEarned: number;
    withdrawnAmount: number;
    availableBalance: number;
    pendingBalance: number;
}

export interface PayoutRequestDto {
    id: string;
    instructorId: string;
    instructorName?: string;
    amount: number;
    status: PayoutStatus;
    bankInfo: string;
    adminNotes?: string;
    createdAt: string;
}

export enum PayoutStatus {
    Pending = 'Pending',
    Approved = 'Approved',
    Rejected = 'Rejected',
    Completed = 'Completed'
}

export interface AdminPlatformRevenueDto {
    totalGrossRevenue: number;
    totalInstructorEarnings: number;
    totalPlatformNetProfit: number;
    totalPayoutsProcessed: number;
    pendingPayoutCount: number;
    trends: DailyRevenueDto[];
}

export interface PayoutEligibilityDto {
    isEligible: boolean;
    availableBalance: number;
    minPayoutAmount: number;
    nextEligibleDate?: string;
    reason?: string;
}

export interface InstructorPaymentMethodDto {
    id: string;
    provider: string;
    providerValue: string;
    accountHolderName: string;
    isDefault: boolean;
}
