/**
 * Admin Revenue & Financial API service.
 */
import api from "@/shared/lib/axios";
import type { AdminPlatformRevenueDto } from "@/features/common/types/revenue";
import { MOCK_ADMIN_STATS, MOCK_PAYOUT_QUEUE } from "./mockData";

// Toggle this to switch between real API and Mock data
const USE_MOCK = true;

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const adminRevenueService = {
    getPlatformOverview: async (days: number = 30) => {
        if (USE_MOCK) {
            await delay(800);
            return MOCK_ADMIN_STATS;
        }
        const response = await api.get<AdminPlatformRevenueDto>(`/admin/revenue/overview?days=${days}`);
        return response.data;
    },

    getPayoutRequests: async (params: { page: number; pageSize: number; status?: string }) => {
        if (USE_MOCK) {
            await delay(600);
            return MOCK_PAYOUT_QUEUE;
        }
        const response = await api.get("/admin/revenue/payout-requests", { params });
        return response.data;
    },

    approvePayout: async (requestId: string, notes?: string) => {
        if (USE_MOCK) {
            await delay(1000);
            return { success: true, message: "Payout approved (Mock)" };
        }
        const response = await api.patch(`/admin/revenue/payout-requests/${requestId}/approve`, { adminNotes: notes });
        return response.data;
    },

    rejectPayout: async (requestId: string, notes: string) => {
        if (USE_MOCK) {
            await delay(1000);
            return { success: true, message: "Payout rejected (Mock)" };
        }
        const response = await api.patch(`/admin/revenue/payout-requests/${requestId}/reject`, { adminNotes: notes });
        return response.data;
    },
};
