import api from "@/shared/lib/axios";
import type { InstructorProfile } from "../common/types/instructor";
import { 
    MOCK_REVENUE_OVERVIEW, 
    MOCK_REVENUE_ANALYTICS, 
    MOCK_PAYOUT_HISTORY, 
    MOCK_ELIGIBILITY, 
    MOCK_PAYMENT_METHODS 
} from "./mockData";

// Toggle this to switch between real API and Mock data
const USE_MOCK = true;

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export interface InstructorPaymentMethodDto {
    id: string;
    provider: string;
    providerValue: string;
    isDefault: boolean;
}

export const instructorService = {
	getInstructorProfile: async (id: string | number) => {
		const response = await api.get<InstructorProfile>(
			`/instructors/${id}/profile`,
		);
		return response.data;
	},

    getStatisticsOverview: async () => {
        if (USE_MOCK) {
            await delay(500);
            return MOCK_REVENUE_OVERVIEW;
        }
        const response = await api.get("/instructors/statistics/overview");
        return response.data;
    },

    getRevenueAnalytics: async (days: number = 30) => {
        if (USE_MOCK) {
            await delay(700);
            return MOCK_REVENUE_ANALYTICS(days);
        }
        const response = await api.get(`/instructors/statistics/revenue-analytics?days=${days}`);
        return response.data;
    },

    getPayoutHistory: async () => {
        if (USE_MOCK) {
            await delay(600);
            return MOCK_PAYOUT_HISTORY;
        }
        const response = await api.get("/instructors/payouts/history");
        return response.data;
    },

    getPayoutEligibility: async () => {
        if (USE_MOCK) {
            await delay(400);
            return MOCK_ELIGIBILITY;
        }
        const response = await api.get("/instructors/payouts/eligibility");
        return response.data;
    },

    requestPayout: async (amount: number, paymentMethodId: string) => {
        if (USE_MOCK) {
            await delay(1000);
            console.log("Mock payout requested:", { amount, paymentMethodId });
            return { success: true, message: "Payout request submitted (Mock)" };
        }
        const response = await api.post("/instructors/payouts", { amount, paymentMethodId });
        return response.data;
    },

    getPaymentMethods: async () => {
        if (USE_MOCK) {
            await delay(300);
            return MOCK_PAYMENT_METHODS;
        }
        const response = await api.get<InstructorPaymentMethodDto[]>("/instructors/payouts/payment-methods");
        return response.data;
    },

    addPaymentMethod: async (data: Omit<InstructorPaymentMethodDto, 'id' | 'isDefault'>) => {
        const response = await api.post("/instructors/payouts/payment-methods", data);
        return response.data;
    },
};
