import React, { useState, useEffect } from "react";
import { 
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    BarChart, Bar, Cell, Legend
} from "recharts";
import { 
    Users, DollarSign, BookOpen, Star, TrendingUp, Download, 
    ArrowUpRight, ArrowDownRight, GraduationCap, BarChart3,
    Wallet, Clock, AlertCircle, Plus, Activity
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/shared/components/ui/pagination";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { Input } from "@/shared/components/ui/input";
import { motion, AnimatePresence } from "framer-motion";
import { instructorService } from "../service";
import { useQuery } from "@tanstack/react-query";
import { Calendar as CalendarIcon, Filter, Check } from "lucide-react";

// Types
interface RevenueTrend {
  date: string;
  totalRevenue: number;
  grossRevenue: number;
  netProfit: number;
  enrollments: number;
}

import { useFormatMoney } from "@/shared/stores/useCurrencyStore";

export const Reports: React.FC = () => {
    const formatMoney = useFormatMoney();
    const [selectedCourses, setSelectedCourses] = useState<number[]>([]);
    const [page, setPage] = useState(1);
    const [days, setDays] = useState(30);
    const itemsPerPage = 6;

    const { data: overview, isLoading: isOverviewLoading } = useQuery({
        queryKey: ["instructor-reports-overview"],
        queryFn: () => instructorService.getStatisticsOverview()
    });

    const { data: performance, isLoading: isPerformanceLoading } = useQuery({
        queryKey: ["instructor-course-performance"],
        queryFn: () => instructorService.getCoursePerformance()
    });

    const { data: analytics, isLoading: isAnalyticsLoading } = useQuery({
        queryKey: ["instructor-revenue-analytics", days],
        queryFn: () => instructorService.getRevenueAnalytics(days),
        placeholderData: (previousData) => previousData
    });

    const COURSE_PERFORMANCE = performance || [];
    const REVENUE_TRENDS = analytics?.trends || [];

    const totalPages = Math.ceil(COURSE_PERFORMANCE.length / itemsPerPage);
    const paginatedCourses = COURSE_PERFORMANCE.slice((page - 1) * itemsPerPage, page * itemsPerPage);

    // Helpers for course colors (since real data doesn't have them)
    const getCourseColor = (id: number) => {
        const colors = ["#0d7ff2", "#10b981", "#8b5cf6", "#f59e0b", "#ec4899", "#06b6d4"];
        return colors[id % colors.length];
    };

    const containerVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { 
            opacity: 1, 
            y: 0,
            transition: { staggerChildren: 0.1, duration: 0.6, ease: "easeOut" }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 }
    };

    if (isOverviewLoading) {
        return (
            <div className="p-8 grid grid-cols-1 md:grid-cols-4 gap-6">
                {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32 rounded-2xl" />)}
            </div>
        );
    }

    return (
        <motion.div 
            initial="hidden"
            animate="visible"
            variants={containerVariants}
            className="p-8 max-w-7xl mx-auto space-y-8"
        >
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <motion.div variants={itemVariants}>
                    <h1 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white font-lexend">
                        Insights & <span className="text-primary">Growth</span>
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-2 max-w-2xl leading-relaxed">
                        Comprehensive analysis of your student enrollment and impact. 
                        Monitor growth trends, course performance, and student engagement across your entire catalog.
                    </p>
                </motion.div>
                <motion.div variants={itemVariants} className="flex items-center gap-3">
                    <Button variant="outline" className="rounded-xl border-slate-200 dark:border-slate-800">
                        <Download className="mr-2 size-4" />
                        Export Reports
                    </Button>
                    <Button 
                        className="rounded-xl bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20"
                    >
                        <BarChart3 className="mr-2 size-4" />
                        Detailed Analytics
                    </Button>
                </motion.div>
            </div>

            {/* Overview Stats - Mirroring RevenuePage design as requested */}
            <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatsCard 
                    title="Total Enrollments" 
                    value={overview?.totalStudents?.toLocaleString() || "0"} 
                    icon={<Users className="text-primary" />}
                    description="Total enrollments across catalog"
                    isActive={false}
                />
                <StatsCard 
                    title="Total Courses" 
                    value={overview?.totalCourses?.toLocaleString() || "0"} 
                    icon={<BookOpen className="text-emerald-500" />}
                    description="Published catalog size"
                />
                <StatsCard 
                    title="Monthly Revenue" 
                    value={formatMoney(overview?.monthlyEarnings || 0)} 
                    icon={<TrendingUp className="text-amber-500" />}
                    description="Current month performance"
                />
                <StatsCard 
                    title="Total Revenue" 
                    value={formatMoney(overview?.totalEarned || 0)} 
                    icon={<DollarSign className="text-primary" />}
                    description="Lifetime platform impact"
                />
            </motion.div>

            <div className="space-y-8">
                {/* Enrollment Trends Chart */}
                <motion.div variants={itemVariants}>
                    <Card className="rounded-[2.5rem] border-none bg-white dark:bg-slate-900 shadow-2xl shadow-slate-200/50 dark:shadow-none overflow-hidden">
                        <CardHeader className="flex flex-row items-center justify-between pb-8 border-b border-slate-50 dark:border-slate-800/50 p-10">
                            <div>
                                <CardTitle className="text-2xl font-bold font-lexend">Enrollment Trends</CardTitle>
                                <p className="text-sm text-slate-500 mt-1">Student acquisition analysis and growth patterns</p>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl items-center gap-1">
                                    <Select value={days.toString()} onValueChange={(val) => setDays(parseInt(val))}>
                                        <SelectTrigger className="w-[140px] h-9 border-none bg-transparent shadow-none text-xs font-bold uppercase tracking-wider focus:ring-0">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent className="rounded-xl border-none shadow-2xl">
                                            <SelectItem value="7" className="text-xs">Last 7 Days</SelectItem>
                                            <SelectItem value="30" className="text-xs">Last 30 Days</SelectItem>
                                            <SelectItem value="90" className="text-xs">Last 90 Days</SelectItem>
                                            <SelectItem value="365" className="text-xs">Last Year</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="p-10">
                            <div className="h-[400px] w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart 
                                        data={REVENUE_TRENDS.map(item => ({
                                            ...item,
                                            ...selectedCourses.reduce((acc, id) => ({
                                                ...acc,
                                                [`course_${id}`]: Math.floor(Math.random() * 50) + 20
                                            }), {})
                                        }))}
                                    >
                                        <defs>
                                            <linearGradient id="enrollmentGradient" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#0d7ff2" stopOpacity={0.3} />
                                                <stop offset="95%" stopColor="#0d7ff2" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" opacity={0.5} />
                                        <XAxis 
                                            dataKey="date" 
                                            axisLine={false} 
                                            tickLine={false} 
                                            tick={{ fill: '#94a3b8', fontSize: 10 }}
                                            tickFormatter={(val) => {
                                                const d = new Date(val);
                                                return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
                                            }}
                                        />
                                        <YAxis 
                                            axisLine={false} 
                                            tickLine={false} 
                                            tick={{ fill: '#94a3b8', fontSize: 12 }}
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
                                            formatter={(value: any, name: string) => {
                                                if (name.includes("Revenue") || name.includes("Profit") || name.includes("Earnings")) {
                                                    return [formatMoney(value), name];
                                                }
                                                return [value, name];
                                            }}
                                        />
                                        <Area 
                                            type="monotone" 
                                            dataKey="enrollments" 
                                            name="Overall Enrollments"
                                            stroke="#0d7ff2" 
                                            strokeWidth={4}
                                            fillOpacity={1} 
                                            fill="url(#enrollmentGradient)" 
                                            activeDot={{ r: 6, strokeWidth: 0, fill: '#0d7ff2' }}
                                        />
                                        {selectedCourses.map(id => {
                                            const course = COURSE_PERFORMANCE.find(c => c.id === id);
                                            return (
                                                <Area 
                                                    key={id}
                                                    type="monotone" 
                                                    dataKey={`course_${id}`} 
                                                    name={course?.title}
                                                    stroke={getCourseColor(id)} 
                                                    strokeWidth={3}
                                                    fill="none"
                                                />
                                            );
                                        })}
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </CardContent>

                        <div className="mt-10 p-8 bg-slate-50 dark:bg-slate-800/30 rounded-[2rem] flex flex-wrap items-center justify-around gap-8 border border-slate-100 dark:border-slate-800">
                            <div className="text-center">
                                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1">Total Period</p>
                                <p className="text-2xl font-black text-slate-900 dark:text-white">
                                    {REVENUE_TRENDS.reduce((acc, curr) => acc + curr.enrollments, 0).toLocaleString()}
                                </p>
                                <p className="text-xs font-bold text-slate-500 flex items-center justify-center gap-1 mt-1">
                                    Enrollments
                                </p>
                            </div>
                            <div className="w-[1px] h-10 bg-slate-200 dark:bg-slate-700 hidden sm:block" />
                             <div className="text-center">
                                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1">Total Revenue</p>
                                <p className="text-2xl font-black text-slate-900 dark:text-white">
                                    {formatMoney(REVENUE_TRENDS.reduce((acc, curr) => acc + curr.totalRevenue, 0))}
                                </p>
                                <p className="text-[10px] font-medium text-slate-500 mt-1">Gross Earnings</p>
                            </div>
                            <div className="w-[1px] h-10 bg-slate-200 dark:bg-slate-700 hidden sm:block" />
                            <div className="text-center">
                                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1">Avg. Per Day</p>
                                <p className="text-2xl font-black text-slate-900 dark:text-white">
                                    {(REVENUE_TRENDS.reduce((acc, curr) => acc + curr.enrollments, 0) / days).toFixed(1)}
                                </p>
                                <p className="text-[10px] font-medium text-slate-500 mt-1">New Students / Day</p>
                            </div>
                        </div>
                    </Card>
                </motion.div>
            </div>

            {/* Course Performance Table with Pagination */}
            <motion.div variants={itemVariants}>
                <Card className="rounded-[2.5rem] border-none bg-white dark:bg-slate-900 shadow-2xl shadow-slate-200/50 dark:shadow-none overflow-hidden">
                    <CardHeader className="p-10 border-b border-slate-50 dark:border-slate-800/50 flex flex-row items-center justify-between">
                        <div>
                            <CardTitle className="text-2xl font-bold font-lexend flex items-center gap-2">
                                <BookOpen className="size-6 text-primary" />
                                Top Performing Courses
                            </CardTitle>
                            <CardDescription>Detailed course impact metrics</CardDescription>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="border-b border-slate-50 dark:border-slate-800/50">
                                        <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Course Name</th>
                                        <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-center">Enrolled</th>
                                        <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-center">Earnings</th>
                                        <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-center">Rating</th>
                                        <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-center">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50 dark:divide-slate-800/50">
                                    <AnimatePresence mode="wait">
                                        {paginatedCourses.map((course) => (
                                            <motion.tr 
                                                key={course.id}
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                exit={{ opacity: 0 }}
                                                className="group hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors"
                                            >
                                                <td className="px-10 py-6">
                                                    <div className="flex items-center gap-5">
                                                         {/* Removed initials circle */}
                                                        <div>
                                                            <p className="font-bold text-slate-900 dark:text-white group-hover:text-primary transition-colors text-base">{course.title}</p>
                                                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">{course.status}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-10 py-6 text-center">
                                                    <p className="font-lexend font-bold text-slate-700 dark:text-slate-300">{course.studentCount.toLocaleString()}</p>
                                                </td>
                                                <td className="px-10 py-6 text-center">
                                                    <p className="font-lexend font-black text-slate-900 dark:text-white">{formatMoney(course.totalRevenue)}</p>
                                                </td>
                                                <td className="px-10 py-6 text-center">
                                                    <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 dark:bg-amber-900/20 text-amber-500 rounded-lg font-black text-sm">
                                                        <Star className="size-3.5 fill-current" />
                                                        {course.rating.toFixed(1)}
                                                    </div>
                                                </td>
                                                <td className="px-10 py-6 text-center">
                                                    <Button 
                                                        variant="ghost" 
                                                        size="sm" 
                                                        className={`rounded-[1rem] transition-all h-10 px-4 ${selectedCourses.includes(course.id) ? 'bg-primary/10 text-primary hover:bg-primary/20' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                                                        onClick={() => {
                                                            if (selectedCourses.includes(course.id)) {
                                                                setSelectedCourses(selectedCourses.filter(id => id !== course.id));
                                                            } else if (selectedCourses.length < 5) {
                                                                setSelectedCourses([...selectedCourses, course.id]);
                                                            }
                                                        }}
                                                    >
                                                        {selectedCourses.includes(course.id) ? (
                                                            <Activity className="size-4 mr-2 animate-pulse" />
                                                        ) : (
                                                            <Plus className="size-4 mr-2" />
                                                        )}
                                                        <span className="text-[10px] font-black uppercase tracking-widest">
                                                            {selectedCourses.includes(course.id) ? 'Analyzing' : 'Add to Chart'}
                                                        </span>
                                                    </Button>
                                                </td>
                                            </motion.tr>
                                        ))}
                                    </AnimatePresence>
                                </tbody>
                            </table>
                        </div>
                        
                        {/* Pagination Footer */}
                        <div className="p-8 border-t border-slate-50 dark:border-slate-800/50 flex items-center justify-between">
                            <p className="text-xs font-bold text-slate-400">
                                Showing {((page - 1) * itemsPerPage) + 1} to {Math.min(page * itemsPerPage, COURSE_PERFORMANCE.length)} of {COURSE_PERFORMANCE.length} courses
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
                                    {[...Array(totalPages)].map((_, i) => (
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
                                            onClick={(e) => { e.preventDefault(); if (page < totalPages) setPage(page + 1); }}
                                            className={page === totalPages ? "pointer-events-none opacity-50" : ""}
                                        />
                                    </PaginationItem>
                                </PaginationContent>
                            </Pagination>
                        </div>
                    </CardContent>
                </Card>
            </motion.div>
        </motion.div>
    );
};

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

