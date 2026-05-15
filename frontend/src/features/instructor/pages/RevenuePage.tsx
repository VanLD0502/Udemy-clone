import React, { useState } from "react";
import { 
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from "recharts";
import { 
    Wallet, TrendingUp, Clock, CheckCircle2, AlertCircle, 
    ArrowUpRight, Landmark, History, Plus
} from "lucide-react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { instructorService } from "../service";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { toast } from "sonner";
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/shared/components/ui/pagination";
import { motion } from "framer-motion";

import { useFormatMoney } from "@/shared/stores/useCurrencyStore";

export default function RevenuePage() {
    const formatMoney = useFormatMoney();
    const [timeRange, setTimeRange] = useState(30);
    const [isPayoutModalOpen, setIsPayoutModalOpen] = useState(false);
    const [page, setPage] = useState(1);
    const itemsPerPage = 5;

    const { data: overview, isLoading: isOverviewLoading } = useQuery({
        queryKey: ["instructor-revenue-overview"],
        queryFn: () => instructorService.getStatisticsOverview()
    });

    const { data: analytics, isFetching: isAnalyticsFetching } = useQuery({
        queryKey: ["instructor-revenue-analytics", timeRange],
        queryFn: () => instructorService.getRevenueAnalytics(timeRange),
        placeholderData: keepPreviousData
    });

    const { data: payoutHistory } = useQuery({
        queryKey: ["instructor-payout-history"],
        queryFn: () => instructorService.getPayoutHistory()
    });

    const isInitialLoading = (isOverviewLoading && !overview) || (!analytics && isAnalyticsFetching);

    if (isInitialLoading) {
        return (
            <div className="p-8 space-y-8 animate-in fade-in duration-500">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32 rounded-2xl" />)}
                </div>
                <Skeleton className="h-96 rounded-2xl" />
            </div>
        );
    }


    return (
        <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white font-lexend">
                        Revenue & <span className="text-primary">Finances</span>
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-2 max-w-2xl leading-relaxed">
                        Track your earnings, manage payouts, and analyze growth. 
                        All funds are held for a <span className="text-amber-600 dark:text-amber-500 font-bold">7-day safety period</span> to ensure financial security and protect against refund requests.
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <Button variant="outline" className="rounded-xl border-slate-200 dark:border-slate-800">
                        <History className="mr-2 size-4" />
                        Statements
                    </Button>
                    <Button 
                        className="rounded-xl bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20"
                        onClick={() => setIsPayoutModalOpen(true)}
                    >
                        <Plus className="mr-2 size-4" />
                        Request Payout
                    </Button>
                </div>
            </div>

            <PayoutRequestModal 
                open={isPayoutModalOpen} 
                onOpenChange={setIsPayoutModalOpen} 
            />

            {/* Overview Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatsCard 
                    title="Available Balance" 
                    value={formatMoney(overview?.availableBalance || 0)} 
                    icon={<Wallet className="text-primary" />}
                    description="Ready to be withdrawn"
                    highlight
                />
                <StatsCard 
                    title="Total Earned" 
                    value={formatMoney(overview?.totalEarned || 0)} 
                    icon={<TrendingUp className="text-emerald-500" />}
                    description="Lifetime platform earnings"
                />
                <StatsCard 
                    title="Pending Balance" 
                    value={formatMoney(overview?.pendingBalance || 0)} 
                    icon={<Clock className="text-amber-500" />}
                    description="Held for safety period"
                />
                <StatsCard 
                    title="Refunded Total" 
                    value={formatMoney(overview?.totalRefunded || 0)} 
                    icon={<AlertCircle className="text-red-500" />}
                    description="Total refunds processed"
                />
            </div>

            {/* Charts Section */}
            <div className="space-y-8">
                {/* Revenue Trends Chart */}
                <Card className={`rounded-[2.5rem] border-none bg-white dark:bg-slate-900 shadow-2xl shadow-slate-200/50 dark:shadow-none overflow-hidden transition-opacity duration-300 ${isAnalyticsFetching ? "opacity-60" : "opacity-100"}`}>
                    <CardHeader className="flex flex-row items-center justify-between pb-8 border-b border-slate-50 dark:border-slate-800/50 p-10">
                        <div>
                            <CardTitle className="text-2xl font-bold font-lexend">Revenue Trends</CardTitle>
                            <p className="text-sm text-slate-500 mt-1">Daily earnings over the last {timeRange} days</p>
                        </div>
                        <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                            {[7, 30, 90].map((range) => (
                                <button
                                    key={range}
                                    onClick={() => setTimeRange(range)}
                                    className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${
                                        timeRange === range 
                                        ? "bg-white dark:bg-slate-700 shadow-sm text-primary" 
                                        : "text-slate-500 hover:text-slate-900 dark:hover:text-slate-200"
                                    }`}
                                >
                                    {range}D
                                </button>
                            ))}
                        </div>
                    </CardHeader>
                    <CardContent className="p-10">
                        <div className="h-[400px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={analytics?.trends || []}>
                                    <defs>
                                        <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" opacity={0.5} />
                                    <XAxis 
                                        dataKey="date" 
                                        axisLine={false} 
                                        tickLine={false} 
                                        tick={{ fill: '#94a3b8', fontSize: 12 }}
                                        formatter={(val: string) => new Date(val).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                    />
                                    <YAxis 
                                        axisLine={false} 
                                        tickLine={false} 
                                        tick={{ fill: '#94a3b8', fontSize: 12 }}
                                        tickFormatter={(val) => formatMoney(val)}
                                    />
                                    <Tooltip 
                                        contentStyle={{ 
                                            borderRadius: '24px', 
                                            border: 'none', 
                                            boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)',
                                            backgroundColor: '#1e293b',
                                            color: '#fff',
                                            padding: '16px'
                                        }}
                                        itemStyle={{ color: '#fff' }}
                                        formatter={(value: any) => [formatMoney(value), "Earnings"]}
                                    />
                                    <Area 
                                        type="monotone" 
                                        dataKey="netProfit" 
                                        name="Earnings"
                                        stroke="var(--color-primary)" 
                                        strokeWidth={5}
                                        fillOpacity={1} 
                                        fill="url(#revenueGradient)" 
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>

                {/* Refund Analytics Chart */}
                <Card className={`rounded-[2.5rem] border-none bg-white dark:bg-slate-900 shadow-2xl shadow-slate-200/50 dark:shadow-none overflow-hidden transition-opacity duration-300 ${isAnalyticsFetching ? "opacity-60" : "opacity-100"}`}>
                    <CardHeader className="p-10 pb-0">
                        <CardTitle className="text-2xl font-bold font-lexend flex items-center gap-2 text-red-500">
                            <AlertCircle className="size-6" />
                            Refund Analytics
                        </CardTitle>
                        <p className="text-sm text-slate-500 mt-1">Monitoring return requests and financial impact</p>
                    </CardHeader>
                    <CardContent className="p-10">
                        <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={analytics?.trends || []}>
                                    <defs>
                                        <linearGradient id="refundGradient" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2} />
                                            <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" opacity={0.5} />
                                    <XAxis 
                                        dataKey="date" 
                                        axisLine={false} 
                                        tickLine={false} 
                                        tick={{ fill: '#94a3b8', fontSize: 12 }}
                                        formatter={(val: string) => new Date(val).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                    />
                                    <YAxis 
                                        axisLine={false} 
                                        tickLine={false} 
                                        tick={{ fill: '#94a3b8', fontSize: 12 }}
                                        tickFormatter={(val) => formatMoney(val)}
                                    />
                                    <Tooltip 
                                        contentStyle={{ borderRadius: '24px', border: 'none', backgroundColor: '#1e293b', color: '#fff' }}
                                        formatter={(value: any) => [formatMoney(value), "Refunded"]}
                                    />
                                    <Area 
                                        type="monotone" 
                                        dataKey="refundAmount" 
                                        name="Refunded"
                                        stroke="#ef4444" 
                                        strokeWidth={3}
                                        fillOpacity={1} 
                                        fill="url(#refundGradient)" 
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Bottom Section: Payout History & Top Courses */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Recent Payouts - Full Width */}
                <Card className="lg:col-span-12 rounded-[2.5rem] border-none bg-white dark:bg-slate-900 shadow-2xl shadow-slate-200/50 dark:shadow-none overflow-hidden">
                    <CardHeader className="p-10 border-b border-slate-50 dark:border-slate-800/50">
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle className="text-2xl font-bold font-lexend flex items-center gap-2">
                                    <Landmark className="size-6 text-primary" />
                                    Payout History
                                </CardTitle>
                                <p className="text-sm text-slate-500 mt-1">Manage and track your withdrawal requests</p>
                            </div>
                            <div className="hidden sm:flex items-center gap-2 px-4 py-2 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl border border-emerald-100 dark:border-emerald-800">
                                <CheckCircle2 className="size-4 text-emerald-600" />
                                <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">Identity Verified</span>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-slate-50/50 dark:bg-slate-800/30">
                                    <tr>
                                        <th className="px-10 py-5 text-xs font-black text-slate-500 uppercase tracking-widest">Date</th>
                                        <th className="px-10 py-5 text-xs font-black text-slate-500 uppercase tracking-widest">Amount</th>
                                        <th className="px-10 py-5 text-xs font-black text-slate-500 uppercase tracking-widest">Status</th>
                                        <th className="px-10 py-5 text-xs font-black text-slate-500 uppercase tracking-widest hidden md:table-cell">Method</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                                    {payoutHistory?.items?.slice((page - 1) * itemsPerPage, page * itemsPerPage).map((payout: any) => (
                                        <tr key={payout.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                                            <td className="px-10 py-6 text-sm font-bold text-slate-600 dark:text-slate-300">
                                                {new Date(payout.createdAt).toLocaleDateString()}
                                            </td>
                                            <td className="px-10 py-6 text-lg font-black text-slate-900 dark:text-white">
                                                {formatMoney(payout.amount)}
                                            </td>
                                            <td className="px-10 py-6">
                                                <StatusBadge status={payout.status} />
                                            </td>
                                            <td className="px-10 py-6 text-sm text-slate-500 hidden md:table-cell font-medium">
                                                {payout.provider} <span className="text-xs opacity-60 ml-1">{payout.providerValue}</span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination Footer */}
                        <div className="p-8 border-t border-slate-50 dark:border-slate-800/50 flex items-center justify-between">
                            <p className="text-xs font-bold text-slate-400">
                                Page {page} of {Math.ceil((payoutHistory?.items?.length || 0) / itemsPerPage)}
                            </p>
                            <Pagination className="justify-end w-auto">
                                <PaginationContent>
                                    <PaginationItem>
                                        <PaginationPrevious 
                                            href="#" 
                                            onClick={(e) => { e.preventDefault(); if (page > 1) setPage(page - 1); }}
                                            className={page === 1 ? "pointer-events-none opacity-50" : ""}
                                        />
                                    </PaginationItem>
                                    {[...Array(Math.ceil((payoutHistory?.items?.length || 0) / itemsPerPage))].map((_, i) => (
                                        <PaginationItem key={i}>
                                            <PaginationLink 
                                                href="#" 
                                                onClick={(e) => { e.preventDefault(); setPage(i + 1); }}
                                                isActive={page === i + 1}
                                            >
                                                {i + 1}
                                            </PaginationLink>
                                        </PaginationItem>
                                    ))}
                                    <PaginationItem>
                                        <PaginationNext 
                                            href="#" 
                                            onClick={(e) => { e.preventDefault(); if (page < Math.ceil((payoutHistory?.items?.length || 0) / itemsPerPage)) setPage(page + 1); }}
                                            className={page === Math.ceil((payoutHistory?.items?.length || 0) / itemsPerPage) ? "pointer-events-none opacity-50" : ""}
                                        />
                                    </PaginationItem>
                                </PaginationContent>
                            </Pagination>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

function StatsCard({ title, value, icon, description, isActive = false }: any) {
    return (
        <Card className={`rounded-[2.5rem] border-none shadow-2xl shadow-slate-200/40 dark:shadow-none transition-all duration-500 overflow-hidden group hover:bg-blue-50/60 dark:hover:bg-blue-900/10 cursor-pointer ${isActive ? 'bg-blue-50/60 dark:bg-blue-900/10' : 'bg-white dark:bg-slate-900'}`}>
            <CardContent className="p-8">
                <div className="flex items-center justify-between mb-8">
                    <div className="size-14 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center transition-all duration-500 group-hover:bg-white dark:group-hover:bg-slate-700 shadow-sm">
                        {React.cloneElement(icon as React.ReactElement, { className: "size-6" })}
                    </div>
                </div>
                <h3 className="text-slate-400 dark:text-slate-500 text-[10px] font-black uppercase tracking-[0.25em]">
                    {title}
                </h3>
                <p className="text-3xl font-black text-slate-900 dark:text-white mt-2 font-lexend">
                    {value}
                </p>
                <p className="text-[10px] font-medium text-slate-400 mt-2">
                    {description}
                </p>
            </CardContent>
        </Card>
    );
}

function StatusBadge({ status }: { status: string }) {
    const variants: Record<string, string> = {
        Pending: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
        Approved: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
        Completed: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
        Rejected: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    };

    return (
        <Badge variant="secondary" className={`rounded-lg px-3 py-1 font-bold text-[10px] uppercase tracking-wide border-none ${variants[status] || ""}`}>
            {status}
        </Badge>
    );
}
