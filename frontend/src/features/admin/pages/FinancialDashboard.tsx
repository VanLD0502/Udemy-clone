import React, { useState } from "react";
import { 
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from "recharts";
import { 
    DollarSign, TrendingUp, Users, ArrowDownToLine, 
    CheckCircle2, XCircle, Search, Filter, MoreHorizontal
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminRevenueService } from "../revenueService";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { Input } from "@/shared/components/ui/input";
import { toast } from "sonner";

export default function FinancialDashboard() {
    const queryClient = useQueryClient();
    const [timeRange, setTimeRange] = useState(30);
    const [page, setPage] = useState(1);

    const { data: overview, isLoading: isOverviewLoading } = useQuery({
        queryKey: ["admin-revenue-overview", timeRange],
        queryFn: () => adminRevenueService.getPlatformOverview(timeRange)
    });

    const { data: payoutRequests, isLoading: isPayoutsLoading } = useQuery({
        queryKey: ["admin-payout-requests", page],
        queryFn: () => adminRevenueService.getPayoutRequests({ page, pageSize: 10 })
    });

    const approveMutation = useMutation({
        mutationFn: ({ id, notes }: { id: string, notes?: string }) => adminRevenueService.approvePayout(id, notes),
        onSuccess: () => {
            toast.success("Payout request approved successfully");
            queryClient.invalidateQueries({ queryKey: ["admin-payout-requests"] });
            queryClient.invalidateQueries({ queryKey: ["admin-revenue-overview"] });
        },
        onError: (error: any) => {
            toast.error(error.response?.data || "Failed to approve payout");
        }
    });

    const rejectMutation = useMutation({
        mutationFn: ({ id, notes }: { id: string, notes: string }) => adminRevenueService.rejectPayout(id, notes),
        onSuccess: () => {
            toast.success("Payout request rejected");
            queryClient.invalidateQueries({ queryKey: ["admin-payout-requests"] });
        },
        onError: (error: any) => {
            toast.error(error.response?.data || "Failed to reject payout");
        }
    });

    if (isOverviewLoading) {
        return (
            <div className="p-8 space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32 rounded-2xl" />)}
                </div>
                <Skeleton className="h-96 rounded-2xl" />
            </div>
        );
    }

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
    };

    return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-700">
            {/* Admin Header */}
            <div>
                <h1 className="text-3xl font-black tracking-tight font-lexend">Financial Management</h1>
                <p className="text-slate-500 mt-1">Platform-wide revenue tracking and instructor payouts.</p>
            </div>

            {/* KPI Overview */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <AdminStatsCard 
                    title="Gross Revenue" 
                    value={formatCurrency(overview?.totalGrossRevenue || 0)} 
                    icon={<DollarSign className="text-indigo-500" />}
                    description="Total sales on platform"
                />
                <AdminStatsCard 
                    title="Platform Net Profit" 
                    value={formatCurrency(overview?.totalPlatformNetProfit || 0)} 
                    icon={<TrendingUp className="text-emerald-500" />}
                    description="Platform share (Fees)"
                    highlight
                />
                <AdminStatsCard 
                    title="Instructor Earnings" 
                    value={formatCurrency(overview?.totalInstructorEarnings || 0)} 
                    icon={<Users className="text-blue-500" />}
                    description="Total owed/paid to instructors"
                />
                <AdminStatsCard 
                    title="Processed Payouts" 
                    value={formatCurrency(overview?.totalPayoutsProcessed || 0)} 
                    icon={<ArrowDownToLine className="text-purple-500" />}
                    description="Successfully paid out"
                />
            </div>

            {/* Platform Revenue Chart */}
            <Card className="rounded-3xl border-none bg-white dark:bg-slate-900 shadow-xl shadow-slate-200/50 dark:shadow-none">
                <CardHeader className="flex flex-row items-center justify-between p-8 border-b border-slate-50 dark:border-slate-800/50">
                    <div>
                        <CardTitle className="text-xl font-bold font-lexend">Platform Revenue Analysis</CardTitle>
                        <p className="text-sm text-slate-500 mt-1">Comparing Gross Revenue vs Net Profit</p>
                    </div>
                    <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                        {[7, 30, 90].map((range) => (
                            <button
                                key={range}
                                onClick={() => setTimeRange(range)}
                                className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${
                                    timeRange === range 
                                    ? "bg-white dark:bg-slate-700 shadow-sm text-indigo-600" 
                                    : "text-slate-500 hover:text-slate-900"
                                }`}
                            >
                                {range}D
                            </button>
                        ))}
                    </div>
                </CardHeader>
                <CardContent className="p-8">
                    <div className="h-[400px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={overview?.trends || []}>
                                <defs>
                                    <linearGradient id="grossGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2} />
                                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="netGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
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
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                                <Tooltip 
                                    contentStyle={{ borderRadius: '16px', border: 'none', backgroundColor: '#1e293b', color: '#fff' }}
                                    itemStyle={{ color: '#fff' }}
                                />
                                <Area 
                                    type="monotone" 
                                    dataKey="grossRevenue" 
                                    name="Gross Revenue"
                                    stroke="#6366f1" 
                                    strokeWidth={3}
                                    fill="url(#grossGradient)" 
                                />
                                <Area 
                                    type="monotone" 
                                    dataKey="netProfit" 
                                    name="Net Profit"
                                    stroke="#10b981" 
                                    strokeWidth={3}
                                    fill="url(#netGradient)" 
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </CardContent>
            </Card>

            {/* Payout Requests Management */}
            <Card className="rounded-3xl border-none bg-white dark:bg-slate-900 shadow-xl shadow-slate-200/50 dark:shadow-none">
                <CardHeader className="p-8 border-b border-slate-50 dark:border-slate-800/50">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <CardTitle className="text-xl font-bold font-lexend">Payout Requests Queue</CardTitle>
                        <div className="flex items-center gap-2">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
                                <Input placeholder="Search instructor..." className="pl-10 w-64 rounded-xl border-slate-100 dark:border-slate-800" />
                            </div>
                            <Button variant="outline" className="rounded-xl">
                                <Filter className="size-4 mr-2" />
                                Filter
                            </Button>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50 dark:bg-slate-800/50">
                                <tr>
                                    <th className="px-8 py-4 text-xs font-black text-slate-500 uppercase tracking-wider">Instructor</th>
                                    <th className="px-8 py-4 text-xs font-black text-slate-500 uppercase tracking-wider">Amount</th>
                                    <th className="px-8 py-4 text-xs font-black text-slate-500 uppercase tracking-wider">Bank Details</th>
                                    <th className="px-8 py-4 text-xs font-black text-slate-500 uppercase tracking-wider">Status</th>
                                    <th className="px-8 py-4 text-xs font-black text-slate-500 uppercase tracking-wider text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                                {payoutRequests?.items?.map((request: any) => (
                                    <tr key={request.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors group">
                                        <td className="px-8 py-5">
                                            <div className="font-bold text-slate-900 dark:text-white">{request.instructorName}</div>
                                            <div className="text-xs text-slate-400">{new Date(request.createdAt).toLocaleString()}</div>
                                        </td>
                                        <td className="px-8 py-5 font-black text-indigo-600 dark:text-indigo-400">
                                            {formatCurrency(request.amount)}
                                        </td>
                                        <td className="px-8 py-5">
                                            <div className="text-xs text-slate-600 dark:text-slate-300 max-w-xs truncate">
                                                {request.bankInfo}
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <StatusBadge status={request.status} />
                                        </td>
                                        <td className="px-8 py-5 text-right">
                                            {request.status === 'Pending' ? (
                                                <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <Button 
                                                        size="sm" 
                                                        className="h-8 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white"
                                                        onClick={() => approveMutation.mutate({ id: request.id })}
                                                        disabled={approveMutation.isPending}
                                                    >
                                                        <CheckCircle2 className="size-3 mr-1" />
                                                        Approve
                                                    </Button>
                                                    <Button 
                                                        size="sm" 
                                                        variant="destructive" 
                                                        className="h-8 rounded-lg"
                                                        onClick={() => {
                                                            const notes = prompt("Reason for rejection?");
                                                            if (notes) rejectMutation.mutate({ id: request.id, notes });
                                                        }}
                                                        disabled={rejectMutation.isPending}
                                                    >
                                                        <XCircle className="size-3 mr-1" />
                                                        Reject
                                                    </Button>
                                                </div>
                                            ) : (
                                                <Button variant="ghost" size="sm" className="h-8 w-8 p-0 rounded-lg">
                                                    <MoreHorizontal className="size-4" />
                                                </Button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                                {(!payoutRequests?.items || payoutRequests.items.length === 0) && !isPayoutsLoading && (
                                    <tr>
                                        <td colSpan={5} className="px-8 py-12 text-center text-slate-400 italic">
                                            The queue is empty. Good job!
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

function AdminStatsCard({ title, value, icon, description, highlight = false }: any) {
    return (
        <Card className={`rounded-3xl border-none shadow-xl shadow-slate-200/50 dark:shadow-none transition-all hover:translate-y-[-4px] duration-300 ${highlight ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-slate-900'}`}>
            <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                    <div className={`p-3 rounded-2xl ${highlight ? 'bg-white/20' : 'bg-slate-100 dark:bg-slate-800'}`}>
                        {icon}
                    </div>
                </div>
                <h3 className={`text-xs font-black uppercase tracking-wider ${highlight ? 'text-indigo-100' : 'text-slate-500 dark:text-slate-400'}`}>
                    {title}
                </h3>
                <p className={`text-2xl font-black mt-1 font-lexend ${highlight ? 'text-white' : 'text-slate-900 dark:text-white'}`}>
                    {value}
                </p>
                <p className={`text-[10px] font-medium mt-2 ${highlight ? 'text-indigo-200' : 'text-slate-400'}`}>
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
