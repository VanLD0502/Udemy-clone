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
const USE_MOCK = false;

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
			`/user/${id}/public-profile`,
		);
		return response.data;
	},

    getStatisticsOverview: async () => {
        if (USE_MOCK) {
            await delay(500);
            return MOCK_REVENUE_OVERVIEW;
        }
        const response = await api.get("/user/statistics/overview");
        const data = response.data;
        
        // Map Backend DTO to Frontend State
        return {
            availableBalance: data.availableBalance,
            totalEarned: data.totalEarnings,
            pendingBalance: data.pendingBalance,
            withdrawnAmount: data.totalEarnings - data.availableBalance - data.pendingBalance, // Approximate
            totalRefunded: data.totalRefunded || 0,
            monthlyEarnings: data.monthlyEarnings
        };
    },

    getRevenueAnalytics: async (days: number = 30) => {
        if (USE_MOCK) {
            await delay(700);
            return MOCK_REVENUE_ANALYTICS(days);
        }
        const response = await api.get(`/user/statistics/revenue-analytics?days=${days}`);
        const data = response.data;

        // Map Backend DTO to Frontend State
        const trends = data.revenuePoints.map((point: any) => ({
            date: point.date,
            totalRevenue: point.amount,
            grossRevenue: point.amount / 0.8, // Assuming 20% commission
            netProfit: point.amount,
            refundAmount: point.refundAmount || 0,
            enrollments: point.salesCount
        }));

        return { trends };
    },

    getPayoutHistory: async () => {
        if (USE_MOCK) {
            await delay(600);
            return MOCK_PAYOUT_HISTORY;
        }
        const response = await api.get("/user/payouts/history");
        const data = response.data;

        // Map Backend DTO to Frontend State
        return {
            items: data.map((item: any) => ({
                id: item.id,
                amount: item.amount,
                status: item.status,
                createdAt: item.createdAt,
                provider: item.paymentProvider,
                providerValue: item.providerValue,
                adminNotes: item.adminNote
            })),
            totalCount: data.length
        };
    },

    getPayoutEligibility: async () => {
        if (USE_MOCK) {
            await delay(400);
            return MOCK_ELIGIBILITY;
        }
        const response = await api.get("/user/payouts/eligibility");
        return response.data;
    },

    requestPayout: async (amount: number, paymentMethodId: string) => {
        if (USE_MOCK) {
            await delay(1000);
            console.log("Mock payout requested:", { amount, paymentMethodId });
            return { success: true, message: "Payout request submitted (Mock)" };
        }
        // Ensure paymentMethodId is sent as number if backend expects long
        const response = await api.post("/user/payouts", { 
            amount, 
            paymentMethodId: parseInt(paymentMethodId) 
        });
        return response.data;
    },

    getPaymentMethods: async () => {
        if (USE_MOCK) {
            await delay(300);
            return MOCK_PAYMENT_METHODS;
        }
        const response = await api.get<InstructorPaymentMethodDto[]>("/user/payouts/payment-methods");
        return response.data;
    },

    addPaymentMethod: async (data: Omit<InstructorPaymentMethodDto, 'id' | 'isDefault'>) => {
        const response = await api.post("/user/payouts/payment-methods", data);
        return response.data;
    },

    getCoursePerformance: async () => {
        if (USE_MOCK) {
            await delay(500);
            return [
                { id: 1, title: "Mock Course", studentCount: 100, totalRevenue: 5000, rating: 4.5, status: "Published", thumbnailKey: "", slug: "mock-course" }
            ];
        }
        const response = await api.get("/user/statistics/course-performance");
        return response.data;
    }
};

export interface CoursePerformance {
    id: number;
    title: string;
    studentCount: number;
    totalRevenue: number;
    rating: number;
    status: string;
    thumbnailKey: string;
    slug: string;
}
