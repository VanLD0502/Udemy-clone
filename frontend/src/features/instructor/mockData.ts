/**
 * Mock data for Instructor Financial Dashboard
 */

export const MOCK_REVENUE_OVERVIEW = {
    availableBalance: 1250.50,
    totalEarned: 45800.00,
    pendingBalance: 450.25,
    withdrawnAmount: 44099.25
};

export const MOCK_REVENUE_ANALYTICS = (days: number) => {
    const trends = [];
    const now = new Date();
    for (let i = days; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(date.getDate() - i);
        
        // Generate some realistic looking fluctuation
        const base = 50 + Math.sin(i / 2) * 30;
        const random = Math.random() * 40;
        
        trends.push({
            date: date.toISOString().split('T')[0],
            totalRevenue: parseFloat((base + random).toFixed(2)),
            grossRevenue: parseFloat(((base + random) * 1.2).toFixed(2)),
            netProfit: parseFloat(((base + random) * 0.8).toFixed(2)), // 80% for instructor
            refundAmount: parseFloat((Math.random() * 20).toFixed(2)),
            enrollments: Math.floor(Math.random() * 5)
        });
    }
    return { trends };
};

export const MOCK_PAYOUT_HISTORY = {
    items: [
        { id: "p1", amount: 500, status: "Completed", createdAt: "2024-05-10T10:00:00Z", provider: "Vietcombank", providerValue: "**** 1234" },
        { id: "p2", amount: 1200, status: "Completed", createdAt: "2024-04-15T08:30:00Z", provider: "PayPal", providerValue: "instructor@example.com" },
        { id: "p3", amount: 300, status: "Rejected", createdAt: "2024-03-20T14:20:00Z", provider: "Vietcombank", providerValue: "**** 1234", adminNotes: "Invalid account details" },
        { id: "p4", amount: 450, status: "Pending", createdAt: "2024-05-12T09:15:00Z", provider: "Vietcombank", providerValue: "**** 1234" },
        { id: "p5", amount: 800, status: "Completed", createdAt: "2024-02-10T10:00:00Z", provider: "Vietcombank", providerValue: "**** 1234" },
        { id: "p6", amount: 200, status: "Completed", createdAt: "2024-01-05T08:30:00Z", provider: "PayPal", providerValue: "instructor@example.com" },
        { id: "p7", amount: 1500, status: "Completed", createdAt: "2023-12-20T14:20:00Z", provider: "Vietcombank", providerValue: "**** 1234" },
        { id: "p8", amount: 600, status: "Rejected", createdAt: "2023-11-15T09:15:00Z", provider: "Vietcombank", providerValue: "**** 1234", adminNotes: "Incorrect bank branch" },
        { id: "p9", amount: 100, status: "Completed", createdAt: "2023-10-10T10:00:00Z", provider: "PayPal", providerValue: "instructor@example.com" },
        { id: "p10", amount: 250, status: "Completed", createdAt: "2023-09-05T08:30:00Z", provider: "Vietcombank", providerValue: "**** 1234" },
        { id: "p11", amount: 700, status: "Completed", createdAt: "2023-08-20T14:20:00Z", provider: "Vietcombank", providerValue: "**** 1234" },
        { id: "p12", amount: 950, status: "Completed", createdAt: "2023-07-15T09:15:00Z", provider: "PayPal", providerValue: "instructor@example.com" },
    ],
    totalCount: 12
};

export const MOCK_PAYMENT_METHODS = [
    { id: "m1", provider: "Vietcombank", providerValue: "Nguyen Van A - 1023456789", isDefault: true },
    { id: "m2", provider: "PayPal", providerValue: "van.instructor@gmail.com", isDefault: false }
];

export const MOCK_ELIGIBILITY = {
    isEligible: true,
    availableBalance: 1250.50,
    minPayoutAmount: 50,
    reason: null
};
