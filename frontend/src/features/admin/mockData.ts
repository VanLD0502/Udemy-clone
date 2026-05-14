/**
 * Mock data for Admin Financial Dashboard
 */

export const MOCK_ADMIN_STATS = {
    totalPlatformRevenue: 154200.00,
    totalProfit: 30840.00, // 20% commission
    activeInstructors: 42,
    pendingPayoutsCount: 12,
    payoutVolume30Days: 12500.00,
    revenueTrends: [
        { date: "2024-05-07", totalRevenue: 1200, platformProfit: 240 },
        { date: "2024-05-08", totalRevenue: 1500, platformProfit: 300 },
        { date: "2024-05-09", totalRevenue: 900, platformProfit: 180 },
        { date: "2024-05-10", totalRevenue: 2200, platformProfit: 440 },
        { date: "2024-05-11", totalRevenue: 1800, platformProfit: 360 },
        { date: "2024-05-12", totalRevenue: 2500, platformProfit: 500 },
        { date: "2024-05-13", totalRevenue: 2100, platformProfit: 420 },
    ]
};

export const MOCK_PAYOUT_QUEUE = {
    items: [
        { 
            id: "req_1", 
            instructorName: "Sơn Tùng M-TP", 
            amount: 2500.00, 
            status: "Pending", 
            createdAt: "2024-05-12T10:00:00Z",
            paymentMethod: { provider: "Vietcombank", providerValue: "NGUYEN THANH TUNG - 123456789" }
        },
        { 
            id: "req_2", 
            instructorName: "Đen Vâu", 
            amount: 1200.50, 
            status: "Pending", 
            createdAt: "2024-05-13T08:30:00Z",
            paymentMethod: { provider: "PayPal", providerValue: "denvau.official@gmail.com" }
        },
        { 
            id: "req_3", 
            instructorName: "Hoàng Thùy Linh", 
            amount: 850.00, 
            status: "Pending", 
            createdAt: "2024-05-13T14:20:00Z",
            paymentMethod: { provider: "Momo", providerValue: "0987654321" }
        },
        { 
            id: "req_4", 
            instructorName: "Phan Mạnh Quỳnh", 
            amount: 3100.00, 
            status: "Pending", 
            createdAt: "2024-05-11T16:45:00Z",
            paymentMethod: { provider: "Vietcombank", providerValue: "PHAN MANH QUYNH - 987654321" }
        }
    ],
    totalCount: 4
};
