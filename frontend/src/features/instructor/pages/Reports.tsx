import React from "react";
import { Header } from "@/shared/components/layouts/eduflow/Header";
import {
	AreaChart,
	Area,
	XAxis,
	Tooltip,
	ResponsiveContainer,
	BarChart,
	Bar,
} from "recharts";

const revenueData = [
	{ name: "MAY", value: 2000 },
	{ name: "JUN", value: 3500 },
	{ name: "JUL", value: 6000 },
	{ name: "AUG", value: 6500 },
	{ name: "SEP", value: 5500 },
	{ name: "OCT", value: 8000 },
];

const engagementData = [
	{ name: "React", value: 40, color: "#137fec" },
	{ name: "UI/UX", value: 75, color: "#8b5cf6" },
	{ name: "Node", value: 60, color: "#10b981" },
	{ name: "Python", value: 90, color: "#f59e0b" },
	{ name: "SQL", value: 30, color: "#ec4899" },
];

export const Reports: React.FC = () => {
	return (
		<div className="flex-1 ml-64 bg-background-light dark:bg-background-dark min-h-screen">
			<Header
				title="Reports & Analytics"
				subtitle="Real-time performance insights and trends"
				action={
					<div className="flex items-center gap-4">
						<div className="flex bg-slate-100 dark:bg-slate-800 rounded-xl p-1">
							<button className="px-4 py-1.5 text-xs font-bold rounded-lg bg-white dark:bg-slate-700 shadow-sm text-primary transition-all">
								Monthly
							</button>
							<button className="px-4 py-1.5 text-xs font-bold rounded-lg text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-all">
								Yearly
							</button>
						</div>
						<button className="flex items-center gap-2 bg-primary text-white px-5 py-2 rounded-xl text-sm font-bold hover:bg-primary/90 transition-all shadow-md shadow-primary/20">
							<span className="material-icons-round text-sm">
								file_download
							</span>
							Export Report
						</button>
					</div>
				}
			/>

			<div className="p-8 max-w-7xl mx-auto space-y-8">
				{/* KPI Cards */}
				<div className="grid grid-cols-1 md:grid-cols-4 gap-6">
					{[
						{
							icon: "payments",
							color: "blue",
							label: "Total Revenue",
							val: "$12,840",
							trend: 14,
							trendDir: "up",
							sub: "",
						},
						{
							icon: "grade",
							color: "amber",
							label: "Avg. Rating",
							val: "4.9",
							trend: 0.2,
							trendDir: "up",
							sub: "/5",
						},
						{
							icon: "group_add",
							color: "emerald",
							label: "Retention Rate",
							val: "92.4%",
							trend: 2,
							trendDir: "down",
							sub: "",
						},
						{
							icon: "timer",
							color: "purple",
							label: "Avg. Watch Time",
							val: "45",
							trend: 8,
							trendDir: "up",
							sub: "m",
						},
					].map((item, i) => (
						<div
							key={i}
							className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm"
						>
							<div className="flex items-center justify-between mb-4">
								<div
									className={`p-3 bg-${item.color}-50 dark:bg-${item.color}-900/30 rounded-xl text-${item.color}-600 dark:text-${item.color}-400`}
								>
									<span className="material-icons-round">
										{item.icon}
									</span>
								</div>
								<span
									className={`text-${item.trendDir === "up" ? "emerald" : "red"}-500 text-sm font-bold flex items-center bg-${item.trendDir === "up" ? "emerald" : "red"}-50 dark:bg-${item.trendDir === "up" ? "emerald" : "red"}-900/20 px-2 py-1 rounded-lg`}
								>
									<span className="material-icons-round text-sm mr-1">
										{item.trendDir === "up"
											? "trending_up"
											: "trending_down"}
									</span>{" "}
									{item.trend}%
								</span>
							</div>
							<h3 className="text-slate-500 dark:text-slate-400 text-sm font-semibold uppercase tracking-wide">
								{item.label}
							</h3>
							<p className="text-3xl font-bold text-slate-900 dark:text-white mt-2">
								{item.val}
								<span className="text-base font-medium text-slate-400">
									{item.sub}
								</span>
							</p>
						</div>
					))}
				</div>

				{/* Charts Row */}
				<div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
					<div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
						<div className="flex items-center justify-between mb-8">
							<h2 className="text-lg font-bold text-slate-900 dark:text-white">
								Monthly Revenue
							</h2>
							<select className="bg-slate-50 dark:bg-slate-800 border-none rounded-lg text-xs font-semibold text-slate-500 focus:ring-0 cursor-pointer py-2 px-3">
								<option>Last 6 Months</option>
								<option>Last Year</option>
							</select>
						</div>
						<div className="h-64 w-full">
							<ResponsiveContainer width="100%" height="100%">
								<AreaChart data={revenueData}>
									<defs>
										<linearGradient
											id="colorRev"
											x1="0"
											y1="0"
											x2="0"
											y2="1"
										>
											<stop
												offset="5%"
												stopColor="#137fec"
												stopOpacity={0.2}
											/>
											<stop
												offset="95%"
												stopColor="#137fec"
												stopOpacity={0}
											/>
										</linearGradient>
									</defs>
									<XAxis
										dataKey="name"
										axisLine={false}
										tickLine={false}
										tick={{
											fill: "#94a3b8",
											fontSize: 10,
											fontWeight: "bold",
										}}
										dy={10}
									/>
									<Tooltip
										contentStyle={{
											backgroundColor: "#1e293b",
											border: "none",
											borderRadius: "8px",
											color: "#fff",
										}}
										itemStyle={{ color: "#fff" }}
										cursor={{
											stroke: "#cbd5e1",
											strokeDasharray: "4 4",
										}}
									/>
									<Area
										type="monotone"
										dataKey="value"
										stroke="#137fec"
										strokeWidth={3}
										fillOpacity={1}
										fill="url(#colorRev)"
									/>
								</AreaChart>
							</ResponsiveContainer>
						</div>
					</div>

					<div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
						<div className="flex items-center justify-between mb-8">
							<h2 className="text-lg font-bold text-slate-900 dark:text-white">
								Engagement Score
							</h2>
							<span className="text-xs font-semibold text-slate-400 bg-slate-50 dark:bg-slate-800 px-2 py-1 rounded-lg">
								Hours per student
							</span>
						</div>
						<div className="h-64 w-full flex items-end justify-around gap-2">
							{engagementData.map((d, i) => (
								<div
									key={i}
									className="flex flex-col items-center gap-3 w-full group cursor-pointer"
								>
									<div className="w-12 bg-slate-100 dark:bg-slate-800 rounded-t-xl relative h-48 overflow-hidden">
										<div
											className="absolute bottom-0 w-full rounded-t-xl transition-all duration-500 ease-out group-hover:brightness-110"
											style={{
												height: `${d.value}%`,
												backgroundColor: d.color,
											}}
										></div>
									</div>
									<span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
										{d.name}
									</span>
								</div>
							))}
						</div>
					</div>
				</div>

				{/* Top Performing Courses */}
				<div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
					<div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
						<h2 className="text-lg font-bold text-slate-900 dark:text-white">
							Top Performing Courses
						</h2>
						<button className="text-primary hover:text-primary/80 font-bold text-xs uppercase tracking-wide">
							Full Breakdown
						</button>
					</div>
					<div className="overflow-x-auto">
						<table className="w-full text-left">
							<thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">
								<tr>
									<th className="px-6 py-4 font-bold">
										Course Details
									</th>
									<th className="px-6 py-4 font-bold text-center">
										Sales
									</th>
									<th className="px-6 py-4 font-bold text-center">
										Conversion
									</th>
									<th className="px-6 py-4 font-bold">
										Revenue Share
									</th>
									<th className="px-6 py-4 font-bold text-right">
										Status
									</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-slate-100 dark:divide-slate-800">
								{[
									{
										name: "Advanced React Patterns",
										sub: "Mastering hooks & performance",
										sales: "1,240",
										conv: "12.5%",
										share: 65,
										status: "Rising",
										color: "blue",
										icon: "code",
									},
									{
										name: "UI/UX Design Masterclass",
										sub: "From basics to prototyping",
										sales: "856",
										conv: "8.2%",
										share: 28,
										status: "Stable",
										color: "purple",
										icon: "palette",
									},
									{
										name: "Fullstack Node.js",
										sub: "Backend intensive course",
										sales: "612",
										conv: "6.4%",
										share: 20,
										status: "Top Rated",
										color: "emerald",
										icon: "data_object",
									},
								].map((item, i) => (
									<tr
										key={i}
										className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors"
									>
										<td className="px-6 py-4">
											<div className="flex items-center gap-4">
												<div
													className={`w-10 h-10 rounded-xl bg-${item.color}-100 dark:bg-${item.color}-900/20 flex items-center justify-center text-${item.color}-600`}
												>
													<span className="material-icons-round text-lg">
														{item.icon}
													</span>
												</div>
												<div>
													<p className="font-bold text-slate-900 dark:text-white text-sm">
														{item.name}
													</p>
													<p className="text-xs text-slate-500 font-medium">
														{item.sub}
													</p>
												</div>
											</div>
										</td>
										<td className="px-6 py-4 text-center">
											<span className="text-sm font-bold text-slate-700 dark:text-slate-300">
												{item.sales}
											</span>
										</td>
										<td className="px-6 py-4 text-center">
											<span className="text-sm font-bold text-emerald-600">
												{item.conv}
											</span>
										</td>
										<td className="px-6 py-4">
											<div className="flex items-center gap-3">
												<div className="flex-1 bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
													<div
														className={`h-full rounded-full w-[${item.share}%] bg-${item.color === "blue" ? "primary" : item.color === "purple" ? "secondary" : "emerald-500"}`}
														style={{
															width: `${item.share}%`,
														}}
													></div>
												</div>
												<span className="text-xs font-bold text-slate-600 dark:text-slate-400">
													{item.share}%
												</span>
											</div>
										</td>
										<td className="px-6 py-4 text-right">
											<span
												className={`px-2 py-1 text-[10px] font-bold uppercase rounded-md tracking-wider ${
													item.status === "Rising"
														? "bg-emerald-50 text-emerald-600"
														: item.status ===
															  "Stable"
															? "bg-blue-50 text-blue-600"
															: "bg-amber-50 text-amber-600"
												}`}
											>
												{item.status}
											</span>
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				</div>
			</div>
		</div>
	);
};
