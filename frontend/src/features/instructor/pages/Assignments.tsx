import React from "react";
import { Header } from "@/shared/components/layouts/eduflow/Header";
import { Assignment } from "../types";

const assignments: Assignment[] = [
	{
		id: 1,
		title: "React State Hooks Lab",
		course: "Advanced React Patterns",
		module: "Module 3: Advanced Hooks",
		dueDate: "Oct 24, 2023",
		dueTime: "11:59 PM",
		submittedCount: 28,
		totalCount: 30,
		status: "Active",
		percentage: 93,
	},
	{
		id: 2,
		title: "User Persona Research",
		course: "UI/UX Design Masterclass",
		module: "Unit 2: Discovery Phase",
		dueDate: "Oct 26, 2023",
		dueTime: "11:59 PM",
		submittedCount: 15,
		totalCount: 45,
		status: "Active",
		percentage: 33,
	},
	{
		id: 3,
		title: "Express API Authentication",
		course: "Fullstack Node.js",
		module: "Module 5: Security",
		dueDate: "Yesterday",
		dueTime: "Closed",
		submittedCount: 52,
		totalCount: 52,
		status: "Closed",
		percentage: 100,
	},
	{
		id: 4,
		title: "Context API Optimization",
		course: "Advanced React Patterns",
		module: "Module 4: Performance",
		dueDate: "Nov 02, 2023",
		dueTime: "11:59 PM",
		submittedCount: 2,
		totalCount: 30,
		status: "Active",
		percentage: 7,
	},
];

export const Assignments: React.FC = () => {
	return (
		<div className="flex-1 ml-64 bg-background-light dark:bg-background-dark min-h-screen">
			<Header
				title="Assignments"
				subtitle="Manage, track, and review student work"
				action={
					<button className="bg-primary text-white px-5 py-2 rounded-xl font-bold text-sm hover:bg-primary/90 transition-all flex items-center gap-2 shadow-lg shadow-primary/20">
						<span className="material-icons-round text-lg">
							add_task
						</span>
						Create Assignment
					</button>
				}
			/>

			<div className="p-8 max-w-7xl mx-auto space-y-8">
				{/* KPI Row */}
				<div className="grid grid-cols-1 md:grid-cols-4 gap-6">
					{[
						{
							l: "Total Active",
							v: 24,
							i: "assignment",
							c: "blue",
						},
						{
							l: "Pending Review",
							v: 12,
							i: "rate_review",
							c: "amber",
						},
						{
							l: "Submission Rate",
							v: "92%",
							i: "analytics",
							c: "emerald",
						},
						{
							l: "Due This Week",
							v: 4,
							i: "event_available",
							c: "purple",
						},
					].map((item, i) => (
						<div
							key={i}
							className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden"
						>
							<p className="text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">
								{item.l}
							</p>
							<div className="flex items-end justify-between mt-2">
								<p className="text-2xl font-bold text-slate-900 dark:text-white">
									{item.v}
								</p>
								<span
									className={`p-2 bg-${item.c}-50 dark:bg-${item.c}-900/30 text-${item.c}-600 dark:text-${item.c}-400 rounded-lg`}
								>
									<span className="material-icons-round text-xl">
										{item.i}
									</span>
								</span>
							</div>
						</div>
					))}
				</div>

				{/* Main List */}
				<div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
					<div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
						<div className="flex items-center gap-6">
							<h2 className="text-lg font-bold text-slate-900 dark:text-white">
								Recent Assignments
							</h2>
							<div className="flex gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
								<button className="px-3 py-1 bg-white dark:bg-slate-700 rounded-md text-xs font-bold text-slate-700 dark:text-slate-200 shadow-sm transition-all">
									All
								</button>
								<button className="px-3 py-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md text-xs font-bold text-slate-500 transition-all">
									Active
								</button>
								<button className="px-3 py-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md text-xs font-bold text-slate-500 transition-all">
									Drafts
								</button>
							</div>
						</div>
						<button className="text-slate-400 hover:text-primary transition-colors">
							<span className="material-icons-round">
								filter_list
							</span>
						</button>
					</div>

					<div className="overflow-x-auto">
						<table className="w-full text-left">
							<thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">
								<tr>
									<th className="px-6 py-4 font-bold">
										Assignment Title
									</th>
									<th className="px-6 py-4 font-bold">
										Course
									</th>
									<th className="px-6 py-4 font-bold">
										Due Date
									</th>
									<th className="px-6 py-4 font-bold w-1/5">
										Status
									</th>
									<th className="px-6 py-4 font-bold text-right">
										Actions
									</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-slate-100 dark:divide-slate-800">
								{assignments.map((assignment) => (
									<tr
										key={assignment.id}
										className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors"
									>
										<td className="px-6 py-5">
											<div className="flex items-center gap-4">
												<div
													className={`w-10 h-10 rounded-xl flex items-center justify-center text-white ${
														assignment.id === 1
															? "bg-blue-500"
															: assignment.id ===
																  2
																? "bg-purple-500"
																: assignment.id ===
																	  3
																	? "bg-emerald-500"
																	: "bg-blue-400"
													} shadow-md opacity-90`}
												>
													<span className="material-icons-round text-lg">
														{assignment.id === 1
															? "javascript"
															: assignment.id ===
																  2
																? "brush"
																: assignment.id ===
																	  3
																	? "database"
																	: "settings_ethernet"}
													</span>
												</div>
												<div>
													<p className="font-bold text-slate-900 dark:text-white text-sm">
														{assignment.title}
													</p>
													<p className="text-xs text-slate-500">
														{assignment.module}
													</p>
												</div>
											</div>
										</td>
										<td className="px-6 py-5">
											<span className="text-sm text-slate-600 dark:text-slate-400 font-medium">
												{assignment.course}
											</span>
										</td>
										<td className="px-6 py-5">
											<div className="flex flex-col">
												<span
													className={`text-sm font-bold ${assignment.dueDate === "Yesterday" ? "text-red-500" : "text-slate-900 dark:text-white"}`}
												>
													{assignment.dueDate}
												</span>
												<span className="text-[10px] text-slate-500 font-medium uppercase tracking-wide">
													{assignment.dueTime}
												</span>
											</div>
										</td>
										<td className="px-6 py-5">
											<div className="flex flex-col gap-1.5">
												<div className="flex justify-between text-xs font-bold">
													<span className="text-slate-600 dark:text-slate-300">
														{
															assignment.submittedCount
														}
														/{assignment.totalCount}{" "}
														submitted
													</span>
													{assignment.status ===
													"Closed" ? (
														<span className="text-emerald-500 uppercase text-[10px]">
															Completed
														</span>
													) : (
														<span className="text-slate-400">
															{
																assignment.percentage
															}
															%
														</span>
													)}
												</div>
												<div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
													<div
														className={`h-full rounded-full ${assignment.status === "Closed" ? "bg-emerald-500" : assignment.id === 2 ? "bg-purple-500" : "bg-primary"}`}
														style={{
															width: `${assignment.percentage}%`,
														}}
													></div>
												</div>
											</div>
										</td>
										<td className="px-6 py-5 text-right">
											<div className="flex items-center justify-end gap-2">
												{assignment.status !==
												"Closed" ? (
													<button className="bg-primary/10 text-primary hover:bg-primary/20 px-4 py-1.5 rounded-lg text-xs font-bold transition-all">
														Review
													</button>
												) : (
													<button className="bg-slate-100 text-slate-600 hover:bg-slate-200 px-4 py-1.5 rounded-lg text-xs font-bold transition-all">
														Report
													</button>
												)}
												<button className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-600">
													<span className="material-icons-round text-lg">
														more_vert
													</span>
												</button>
											</div>
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>

					<div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
						<p className="text-xs text-slate-500 font-medium">
							Showing 1 to 4 of 24 assignments
						</p>
						<div className="flex items-center gap-2">
							<button
								className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-50 text-slate-500"
								disabled
							>
								<span className="material-icons-round text-sm">
									chevron_left
								</span>
							</button>
							<span className="text-xs font-bold text-primary px-2">
								1
							</span>
							<span className="text-xs text-slate-400 px-2 cursor-pointer hover:text-slate-600 font-medium">
								2
							</span>
							<span className="text-xs text-slate-400 px-2 cursor-pointer hover:text-slate-600 font-medium">
								3
							</span>
							<button className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500">
								<span className="material-icons-round text-sm">
									chevron_right
								</span>
							</button>
						</div>
					</div>
				</div>

				{/* Promos */}
				<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
					<div className="bg-slate-900 rounded-2xl p-8 text-white flex items-center gap-6 shadow-xl relative overflow-hidden">
						<div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
						<div className="bg-white/10 p-4 rounded-xl backdrop-blur-md relative z-10">
							<span className="material-icons-round text-4xl text-primary">
								auto_awesome
							</span>
						</div>
						<div className="relative z-10">
							<h4 className="font-bold text-lg mb-2">
								AI-Assisted Grading
							</h4>
							<p className="text-slate-300 text-sm leading-relaxed mb-4">
								Turn on automated feedback suggestions for
								common coding errors in the Next JS course to
								save up to 40% review time.
							</p>
							<button className="text-primary font-bold text-sm flex items-center gap-1 hover:gap-2 transition-all">
								Enable Feature{" "}
								<span className="material-icons-round text-sm">
									arrow_forward
								</span>
							</button>
						</div>
					</div>

					<div className="bg-blue-50 dark:bg-blue-900/20 rounded-2xl p-8 border border-blue-100 dark:border-blue-800 flex items-center gap-6">
						<div className="bg-blue-500 text-white p-4 rounded-xl shadow-lg shadow-blue-500/20">
							<span className="material-icons-round text-4xl">
								notifications_active
							</span>
						</div>
						<div>
							<h4 className="font-bold text-lg text-slate-900 dark:text-white mb-2">
								Batch Notifications
							</h4>
							<p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed mb-4">
								Send a gentle reminder to the 32 students with
								pending submissions across all your active
								courses.
							</p>
							<button className="bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 px-5 py-2 rounded-xl font-bold text-xs shadow-sm hover:shadow transition-all">
								Notify All
							</button>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};
