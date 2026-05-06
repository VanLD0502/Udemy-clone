import React from "react";
import { Header } from "@/shared/components/layouts/eduflow/Header";
import type { Course } from "../types";

const courses: Course[] = [
	{
		id: 1,
		title: "Advanced React Patterns",
		students: 452,
		progress: 65,
		status: "Published",
		updatedAt: "2 days ago",
		image: "",
		category: "Development",
		color: "blue",
		icon: "code",
	},
	{
		id: 2,
		title: "UI/UX Design Masterclass",
		students: 328,
		progress: 42,
		status: "Published",
		updatedAt: "5 days ago",
		image: "",
		category: "Design",
		color: "purple",
		icon: "palette",
	},
	{
		id: 3,
		title: "Fullstack Node.js",
		students: 504,
		progress: 88,
		status: "Published",
		updatedAt: "1 week ago",
		image: "",
		category: "Backend",
		color: "emerald",
		icon: "data_object",
	},
];

export const Dashboard: React.FC = () => {
	return (
		<div className="flex-1 ml-64 bg-background-light dark:bg-background-dark min-h-screen">
			<Header
				title="Instructor Dashboard"
				subtitle="Welcome back, Dr. Sarah Mitchell"
			/>

			<div className="p-8 max-w-7xl mx-auto space-y-8">
				{/* Stats Row */}
				<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
					<div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow">
						<div className="flex items-center justify-between mb-4">
							<div className="p-3 bg-blue-50 dark:bg-blue-900/30 rounded-xl text-blue-600 dark:text-blue-400">
								<span className="material-icons-round">
									groups
								</span>
							</div>
							<span className="text-emerald-500 text-sm font-bold flex items-center bg-emerald-50 dark:bg-emerald-900/20 px-2 py-1 rounded-lg">
								<span className="material-icons-round text-sm mr-1">
									trending_up
								</span>{" "}
								12%
							</span>
						</div>
						<h3 className="text-slate-500 dark:text-slate-400 text-sm font-semibold uppercase tracking-wide">
							Total Students
						</h3>
						<p className="text-3xl font-bold text-slate-900 dark:text-white mt-2">
							1,284
						</p>
					</div>

					<div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow">
						<div className="flex items-center justify-between mb-4">
							<div className="p-3 bg-emerald-50 dark:bg-emerald-900/30 rounded-xl text-emerald-600 dark:text-emerald-400">
								<span className="material-icons-round">
									task_alt
								</span>
							</div>
							<span className="text-emerald-500 text-sm font-bold flex items-center bg-emerald-50 dark:bg-emerald-900/20 px-2 py-1 rounded-lg">
								<span className="material-icons-round text-sm mr-1">
									trending_up
								</span>{" "}
								5%
							</span>
						</div>
						<h3 className="text-slate-500 dark:text-slate-400 text-sm font-semibold uppercase tracking-wide">
							Completion Rate
						</h3>
						<p className="text-3xl font-bold text-slate-900 dark:text-white mt-2">
							84.2%
						</p>
					</div>

					<div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow">
						<div className="flex items-center justify-between mb-4">
							<div className="p-3 bg-purple-50 dark:bg-purple-900/30 rounded-xl text-purple-600 dark:text-purple-400">
								<span className="material-icons-round">
									sensors
								</span>
							</div>
							<div className="flex items-center gap-1.5 px-2 py-1 bg-red-50 dark:bg-red-900/20 rounded-lg">
								<span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
								<span className="text-red-500 text-xs font-bold uppercase tracking-wider">
									Live
								</span>
							</div>
						</div>
						<h3 className="text-slate-500 dark:text-slate-400 text-sm font-semibold uppercase tracking-wide">
							Active Sessions
						</h3>
						<p className="text-3xl font-bold text-slate-900 dark:text-white mt-2">
							24
						</p>
					</div>
				</div>

				<div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
					{/* Main Column */}
					<div className="lg:col-span-2 space-y-8">
						{/* Active Courses Table */}
						<div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
							<div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
								<h2 className="text-lg font-bold text-slate-900 dark:text-white">
									Active Courses
								</h2>
								<button className="text-primary hover:text-primary/80 font-semibold text-sm transition-colors">
									View All
								</button>
							</div>
							<div className="overflow-x-auto">
								<table className="w-full text-left">
									<thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">
										<tr>
											<th className="px-6 py-4 font-bold">
												Course Name
											</th>
											<th className="px-6 py-4 font-bold text-center">
												Students
											</th>
											<th className="px-6 py-4 font-bold">
												Progress
											</th>
											<th className="px-6 py-4 font-bold text-right">
												Actions
											</th>
										</tr>
									</thead>
									<tbody className="divide-y divide-slate-100 dark:divide-slate-800">
										{courses.map((course) => (
											<tr
												key={course.id}
												className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors group"
											>
												<td className="px-6 py-4">
													<div className="flex items-center gap-4">
														<div
															className={`w-10 h-10 rounded-xl bg-${course.color}-100 dark:bg-${course.color}-900/20 flex items-center justify-center text-${course.color}-600`}
														>
															<span className="material-icons-round text-xl">
																{course.icon}
															</span>
														</div>
														<div>
															<p className="font-bold text-slate-900 dark:text-white text-sm">
																{course.title}
															</p>
															<p className="text-xs text-slate-500 font-medium">
																Updated{" "}
																{
																	course.updatedAt
																}
															</p>
														</div>
													</div>
												</td>
												<td className="px-6 py-4 text-center">
													<span className="text-sm font-bold text-slate-700 dark:text-slate-300">
														{course.students}
													</span>
												</td>
												<td className="px-6 py-4">
													<div className="flex items-center gap-3">
														<div className="flex-1 bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
															<div
																className={`h-full rounded-full w-[${course.progress}%] ${
																	course.color ===
																	"blue"
																		? "bg-primary"
																		: course.color ===
																			  "purple"
																			? "bg-purple-500"
																			: "bg-emerald-500"
																}`}
																style={{
																	width: `${course.progress}%`,
																}}
															></div>
														</div>
														<span className="text-xs font-bold text-slate-600 dark:text-slate-400">
															{course.progress}%
														</span>
													</div>
												</td>
												<td className="px-6 py-4 text-right">
													<button className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-600 transition-all opacity-0 group-hover:opacity-100">
														<span className="material-icons-round text-lg">
															more_vert
														</span>
													</button>
												</td>
											</tr>
										))}
									</tbody>
								</table>
							</div>
						</div>

						{/* Quick Action Banner */}
						<div className="bg-gradient-to-r from-primary to-blue-600 rounded-2xl p-8 text-white relative overflow-hidden group shadow-lg shadow-primary/20">
							<div className="relative z-10 max-w-lg">
								<h3 className="text-2xl font-bold mb-3">
									Ready to expand your reach?
								</h3>
								<p className="text-white/90 mb-8 font-medium leading-relaxed">
									Design and launch your next lesson with our
									interactive builder. Engage your students
									with quiz-based learning.
								</p>
								<button className="bg-white text-primary px-6 py-3 rounded-xl font-bold hover:bg-blue-50 transition-all flex items-center gap-2 shadow-sm hover:shadow-md transform active:scale-95">
									<span className="material-icons-round">
										add_circle
									</span>
									Create New Lesson
								</button>
							</div>
							<span className="material-icons-round absolute -right-12 -bottom-16 text-[240px] text-white/10 group-hover:scale-105 group-hover:rotate-6 transition-all duration-700 ease-out">
								auto_stories
							</span>
						</div>
					</div>

					{/* Right Column: Schedule & Activity */}
					<div className="space-y-8">
						<div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6">
							<h2 className="text-lg font-bold text-slate-900 dark:text-white mb-6">
								Upcoming Lessons
							</h2>
							<div className="space-y-6">
								{[
									{
										d: "12",
										m: "OCT",
										t: "React State Management",
										time: "10:00 AM - 11:30 AM",
										color: "primary",
									},
									{
										d: "14",
										m: "OCT",
										t: "Figma Advanced Prototyping",
										time: "02:00 PM - 03:30 PM",
										color: "slate-400",
									},
									{
										d: "15",
										m: "OCT",
										t: "Intro to NoSQL Databases",
										time: "09:00 AM - 10:30 AM",
										color: "slate-400",
									},
								].map((item, i) => (
									<div
										key={i}
										className="flex gap-4 group cursor-pointer"
									>
										<div className="flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-800 rounded-xl p-2 min-w-[60px] h-[64px] border border-slate-100 dark:border-slate-700 group-hover:border-primary/30 transition-colors">
											<span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
												{item.m}
											</span>
											<span
												className={`text-xl font-bold ${item.color === "primary" ? "text-primary" : "text-slate-700 dark:text-slate-300"}`}
											>
												{item.d}
											</span>
										</div>
										<div>
											<p className="font-bold text-slate-900 dark:text-white text-sm group-hover:text-primary transition-colors">
												{item.t}
											</p>
											<p className="text-xs text-slate-500 flex items-center gap-1 mt-1.5 font-medium">
												<span className="material-icons-round text-sm">
													schedule
												</span>{" "}
												{item.time}
											</p>
										</div>
									</div>
								))}
							</div>
							<button className="w-full mt-8 py-3.5 border-2 border-slate-100 dark:border-slate-800 rounded-xl text-sm font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-all">
								View Calendar
							</button>
						</div>

						<div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6">
							<h2 className="text-lg font-bold text-slate-900 dark:text-white mb-6">
								Recent Enrollees
							</h2>
							<div className="space-y-5">
								{[
									{
										n: "Alex Rivera",
										c: "React Patterns",
										t: "2m ago",
										i: "https://lh3.googleusercontent.com/aida-public/AB6AXuAE-btQl2wdsQXbvofQ6yJdxK6eS-pNl2ZLAaQJPQQn5je9-zshVxcd2Vq6Wl83b5pe0nmhuiIj3tFaggHhs5G-EQ1MmkC5dNM6sM8qgt79V2niwxStAQ9lFfOzn9WP6U1SRrBf-1yFTrPkc6T-qPCcjBCUKwWJwz2m3i2-IGSnCoOdu8bA_K8MCOcQhL2uHC95DhrXjLF90VJfk0DyU_VqW1I88dWTuEwUwn-3O6OIClyFUSMr2uyXHIxYmIflS8jEOqzNsUim6Yhl",
									},
									{
										n: "Sophia Chen",
										c: "UX Design",
										t: "15m ago",
										i: "https://lh3.googleusercontent.com/aida-public/AB6AXuAxeclldPFz5i22IVwDVBO2AUVDXyKdstrQQtmFmm9ej1BP1c2rTGX60NNFoCRtCra-hO7hY6BlWdVsJu16EqxSMdVpkem4EuJBpP9xL-ASgQJWAierwO9bpC4rNNqHDM52fqkEQ5OqP3W6v8buDYeGaienXnO8-oNdZUqGP0AoQhNCTqOGahf8dkktcH6e4_y9XawTjeGWyE1uUCoZY5Nz3LuD9_YDp_3FtnAUhfPKrxmw74f22vhZJSTStl0Q-2PkD9BLM59UVNtx",
									},
									{
										n: "Marcus Thorne",
										c: "Node.js",
										t: "1h ago",
										i: "https://lh3.googleusercontent.com/aida-public/AB6AXuByhXusv6ozuiUndWMVuK5ATKiomeRUrPNJefDdr4OLtCVw6ixwsA7XUOfqikr4sibhs_-4dLs_9F2aTjO9lJjkOCKUcsxx7sgZKlUvMLXMnAt7O_2YbVE3xdcp7PLYQioTvpfXR9hUGCeDFF0GIIo9pwStJIqavzCoHgLeFDWHMJZpFsEbLJGTkn7LFLd68ceKX3FsHiFv32invkBjH2Yx_VT2ebhEwYdsMbIXKSMxPljVDH1MLlOgtjaCstS5sI0ddARyJg0GdRFK",
									},
								].map((item, i) => (
									<div
										key={i}
										className="flex items-center justify-between group cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 p-2 -mx-2 rounded-xl transition-colors"
									>
										<div className="flex items-center gap-3">
											<img
												src={item.i}
												alt={item.n}
												className="w-10 h-10 rounded-full object-cover ring-2 ring-white dark:ring-slate-800"
											/>
											<div>
												<p className="text-sm font-bold text-slate-900 dark:text-white">
													{item.n}
												</p>
												<p className="text-[10px] text-slate-500 uppercase font-bold tracking-wide">
													{item.c}
												</p>
											</div>
										</div>
										<span className="text-[10px] text-slate-400 font-medium bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-full">
											{item.t}
										</span>
									</div>
								))}
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};
