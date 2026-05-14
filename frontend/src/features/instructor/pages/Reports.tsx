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
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/shared/components/ui/pagination";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { Input } from "@/shared/components/ui/input";
import { motion, AnimatePresence } from "framer-motion";
import { instructorService } from "../service";
import { useQuery } from "@tanstack/react-query";
import { Calendar as CalendarIcon, Filter, Check } from "lucide-react";

// Mock Data for Reports
const REVENUE_TRENDS = [
    { month: "Jan", revenue: 4500, students: 120 },
    { month: "Feb", revenue: 5200, students: 150 },
    { month: "Mar", revenue: 4800, students: 140 },
    { month: "Apr", revenue: 6100, students: 190 },
    { month: "May", revenue: 7500, students: 230 },
    { month: "Jun", revenue: 8900, students: 280 },
];

const COURSE_PERFORMANCE = [
    { id: 1, name: "Mastering React 19", students: 1240, revenue: 15400, rating: 4.9, color: "#0d7ff2", watchTime: "450h", refundRate: "1.2%" },
    { id: 2, name: "Node.js Backend Patterns", students: 856, revenue: 9800, rating: 4.7, color: "#10b981", watchTime: "320h", refundRate: "0.8%" },
    { id: 3, name: "UI/UX Design Masterclass", students: 612, revenue: 7200, rating: 4.8, color: "#8b5cf6", watchTime: "280h", refundRate: "2.1%" },
    { id: 4, name: "TypeScript Advanced", students: 430, revenue: 4100, rating: 4.6, color: "#f59e0b", watchTime: "150h", refundRate: "1.5%" },
    { id: 5, name: "Modern CSS Techniques", students: 380, revenue: 3200, rating: 4.5, color: "#ec4899", watchTime: "120h", refundRate: "0.5%" },
    { id: 6, name: "Fullstack Next.js", students: 310, revenue: 5400, rating: 4.9, color: "#06b6d4", watchTime: "200h", refundRate: "1.1%" },
];

export const Reports: React.FC = () => {
    const [filterMode, setFilterMode] = useState<"default" | "range">("default");
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());
    const [selectedMonth, setSelectedMonth] = useState((new Date().getMonth() + 1).toString());
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [selectedCourses, setSelectedCourses] = useState<number[]>([]);
    const [page, setPage] = useState(1);
    const itemsPerPage = 4;

    const totalPages = Math.ceil(COURSE_PERFORMANCE.length / itemsPerPage);
    const paginatedCourses = COURSE_PERFORMANCE.slice((page - 1) * itemsPerPage, page * itemsPerPage);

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

            {/* Overview Stats */}
            <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatsCard 
                    title="Total Enrollments" 
                    value="2,840" 
                    icon={<GraduationCap className="text-primary" />}
                    description="Across all published courses"
                    isActive={false}
                />
                <StatsCard 
                    title="Active Students" 
                    value="1,420" 
                    icon={<Users className="text-emerald-500" />}
                    description="Learners in last 30 days"
                />
                <StatsCard 
                    title="Watch Time" 
                    value="1,240h" 
                    icon={<Clock className="text-amber-500" />}
                    description="Total content consumption"
                />
                <StatsCard 
                    title="Avg. Rating" 
                    value="4.8" 
                    icon={<Star className="text-primary" />}
                    description="Student satisfaction score"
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
                                    <Select value={filterMode} onValueChange={(val: any) => setFilterMode(val)}>
                                        <SelectTrigger className="w-[140px] h-9 border-none bg-transparent shadow-none text-xs font-bold uppercase tracking-wider focus:ring-0">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent className="rounded-xl border-none shadow-2xl">
                                            <SelectItem value="default" className="text-xs">Standard</SelectItem>
                                            <SelectItem value="range" className="text-xs">Custom</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    
                                    <div className="w-[1px] h-4 bg-slate-200 dark:bg-slate-700 mx-1" />
                                    
                                    {filterMode === "default" ? (
                                        <div className="flex items-center gap-1">
                                            <Select value={selectedYear} onValueChange={setSelectedYear}>
                                                <SelectTrigger className="w-[85px] h-9 border-none bg-transparent text-xs font-bold focus:ring-0">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent className="rounded-xl">
                                                    {["2024", "2025", "2026"].map(y => <SelectItem key={y} value={y}>{y}</SelectItem>)}
                                                </SelectContent>
                                            </Select>
                                            <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                                                <SelectTrigger className="w-[120px] h-9 border-none bg-transparent text-xs font-bold focus:ring-0">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent className="rounded-xl">
                                                    {Array.from({length: 12}).map((_, i) => (
                                                        <SelectItem key={i+1} value={(i+1).toString()}>
                                                            {new Date(0, i).toLocaleString('default', { month: 'long' })}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-2 px-3 h-9">
                                            <input 
                                                type="date" 
                                                className="bg-transparent border-none text-xs font-bold text-slate-700 dark:text-slate-200 focus:ring-0 w-32 p-0 cursor-pointer"
                                                value={startDate}
                                                onChange={(e) => setStartDate(e.target.value)}
                                            />
                                            <span className="text-slate-400 text-[10px] font-black tracking-widest px-1">TO</span>
                                            <input 
                                                type="date" 
                                                className="bg-transparent border-none text-xs font-bold text-slate-700 dark:text-slate-200 focus:ring-0 w-32 p-0 cursor-pointer"
                                                value={endDate}
                                                onChange={(e) => setEndDate(e.target.value)}
                                            />
                                        </div>
                                    )}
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
                                            dataKey="month" 
                                            axisLine={false} 
                                            tickLine={false} 
                                            tick={{ fill: '#94a3b8', fontSize: 12 }}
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
                                        />
                                        <Area 
                                            type="monotone" 
                                            dataKey="students" 
                                            name="Overall Students"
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
                                                    name={course?.name}
                                                    stroke={course?.color} 
                                                    strokeWidth={3}
                                                    fill="none"
                                                />
                                            );
                                        })}
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </CardContent>

                        {/* Detailed Statistics Summary Footer */}
                        <div className="mt-10 p-8 bg-slate-50 dark:bg-slate-800/30 rounded-[2rem] flex flex-wrap items-center justify-around gap-8 border border-slate-100 dark:border-slate-800">
                            <div className="text-center">
                                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1">Total Period</p>
                                <p className="text-2xl font-black text-slate-900 dark:text-white">1,240</p>
                                <p className="text-xs font-bold text-emerald-500 flex items-center justify-center gap-1 mt-1">
                                    <ArrowUpRight className="size-3" /> +15.4%
                                </p>
                            </div>
                            <div className="w-[1px] h-10 bg-slate-200 dark:bg-slate-700 hidden sm:block" />
                            <div className="text-center">
                                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1">Avg. Monthly</p>
                                <p className="text-2xl font-black text-slate-900 dark:text-white">207</p>
                                <p className="text-[10px] font-medium text-slate-500 mt-1">Consistent Growth</p>
                            </div>
                            <div className="w-[1px] h-10 bg-slate-200 dark:bg-slate-700 hidden sm:block" />
                            <div className="text-center">
                                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1">Peak Performance</p>
                                <p className="text-2xl font-black text-slate-900 dark:text-white">45</p>
                                <p className="text-[10px] font-medium text-slate-500 mt-1">Students / Day</p>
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
                                                        <div className="size-14 rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-xl shadow-slate-200/50 dark:shadow-none transition-transform group-hover:scale-110" style={{ backgroundColor: course.color }}>
                                                            {course.name.charAt(0)}
                                                        </div>
                                                        <div>
                                                            <p className="font-bold text-slate-900 dark:text-white group-hover:text-primary transition-colors text-base">{course.name}</p>
                                                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">ID: #LS-{course.id} <span className="mx-1 text-slate-300">|</span> {course.watchTime}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-10 py-6 text-center">
                                                    <p className="font-lexend font-bold text-slate-700 dark:text-slate-300">{course.students.toLocaleString()}</p>
                                                </td>
                                                <td className="px-10 py-6 text-center">
                                                    <p className="font-lexend font-black text-slate-900 dark:text-white">${course.revenue.toLocaleString()}</p>
                                                </td>
                                                <td className="px-10 py-6 text-center">
                                                    <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 dark:bg-amber-900/20 text-amber-500 rounded-lg font-black text-sm">
                                                        <Star className="size-3.5 fill-current" />
                                                        {course.rating}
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

