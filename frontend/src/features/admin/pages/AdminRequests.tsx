import React from "react";
import { Header } from "@/shared/components/layouts/eduflow/Header";

export const AdminRequests: React.FC = () => {
	return (
		<div className="flex-1 ml-64 bg-background-light dark:bg-background-dark min-h-screen">
			<header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-8 sticky top-0 z-40">
				<div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
					<span>Admin</span>
					<span className="material-icons text-xs leading-none">
						chevron_right
					</span>
					<span className="text-slate-900 dark:text-slate-100 font-medium">
						Course Requests
					</span>
				</div>
				<div className="flex items-center gap-4">
					<button className="p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors relative">
						<span className="material-icons">notifications</span>
						<span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-slate-900"></span>
					</button>
					<button className="p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
						<span className="material-icons">settings</span>
					</button>
				</div>
			</header>

			<div className="p-8 max-w-7xl mx-auto space-y-6">
				{/* Title & Filters */}
				<div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
					<div>
						<h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
							Course Creation Requests
						</h1>
						<p className="text-slate-500 dark:text-slate-400 text-sm">
							Review and manage pending course submissions from
							instructors.
						</p>
					</div>
					<div className="flex items-center gap-3">
						<div className="relative">
							<span className="material-icons absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-lg">
								search
							</span>
							<input
								className="pl-10 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none w-64 transition-all"
								placeholder="Search title or instructor..."
								type="text"
							/>
						</div>
						<div className="relative">
							<select className="appearance-none pl-4 pr-10 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all cursor-pointer">
								<option>All Status</option>
								<option>Pending</option>
								<option>Approved</option>
								<option>Rejected</option>
							</select>
							<span className="material-icons absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
								expand_more
							</span>
						</div>
					</div>
				</div>

				{/* Table Card */}
				<div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
					<div className="overflow-x-auto">
						<table className="w-full text-left border-collapse">
							<thead>
								<tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
									<th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
										ID
									</th>
									<th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
										Instructor
									</th>
									<th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
										Course Title
									</th>
									<th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
										Submission Date
									</th>
									<th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
										Status
									</th>
									<th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 text-right">
										Actions
									</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-slate-200 dark:divide-slate-800">
								{/* Row 1 */}
								<tr className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
									<td className="px-6 py-4 text-sm font-medium text-slate-600 dark:text-slate-400">
										#CR-8821
									</td>
									<td className="px-6 py-4">
										<div className="flex flex-col">
											<span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
												Sarah Jenkins
											</span>
											<span className="text-xs text-slate-500 italic">
												sarah.j@edu.com
											</span>
										</div>
									</td>
									<td className="px-6 py-4 text-sm text-slate-800 dark:text-slate-200 font-medium">
										Advanced UI Design with Figma 2024
									</td>
									<td className="px-6 py-4 text-sm text-slate-500 dark:text-slate-400">
										Oct 24, 2023
									</td>
									<td className="px-6 py-4">
										<span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">
											Pending
										</span>
									</td>
									<td className="px-6 py-4">
										<div className="flex items-center justify-end gap-2">
											<button
												className="p-2 text-primary hover:bg-primary/10 rounded-lg transition-colors"
												title="Preview Course"
											>
												<span className="material-icons text-xl leading-none">
													visibility
												</span>
											</button>
											<button className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1">
												<span className="material-icons text-sm">
													check
												</span>{" "}
												Approve
											</button>
											<button className="bg-red-50 dark:bg-red-900/10 hover:bg-red-100 dark:hover:bg-red-900/20 text-red-600 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1 border border-red-200 dark:border-red-900/30">
												<span className="material-icons text-sm">
													close
												</span>{" "}
												Reject
											</button>
										</div>
									</td>
								</tr>
								{/* Row 2 */}
								<tr className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
									<td className="px-6 py-4 text-sm font-medium text-slate-600 dark:text-slate-400">
										#CR-8819
									</td>
									<td className="px-6 py-4">
										<div className="flex flex-col">
											<span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
												Michael Ross
											</span>
											<span className="text-xs text-slate-500 italic">
												m.ross@corporate.com
											</span>
										</div>
									</td>
									<td className="px-6 py-4 text-sm text-slate-800 dark:text-slate-200 font-medium">
										Business Ethics & Compliance
									</td>
									<td className="px-6 py-4 text-sm text-slate-500 dark:text-slate-400">
										Oct 22, 2023
									</td>
									<td className="px-6 py-4">
										<span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400">
											Approved
										</span>
									</td>
									<td className="px-6 py-4">
										<div className="flex items-center justify-end gap-2">
											<button
												className="p-2 text-primary hover:bg-primary/10 rounded-lg transition-colors"
												title="Preview Course"
											>
												<span className="material-icons text-xl leading-none">
													visibility
												</span>
											</button>
											<span className="text-xs text-slate-400 px-3 py-1.5">
												Action Complete
											</span>
										</div>
									</td>
								</tr>
								{/* Row 4 */}
								<tr className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
									<td className="px-6 py-4 text-sm font-medium text-slate-600 dark:text-slate-400">
										#CR-8812
									</td>
									<td className="px-6 py-4">
										<div className="flex flex-col">
											<span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
												David Miller
											</span>
											<span className="text-xs text-slate-500 italic">
												david.m@freelance.com
											</span>
										</div>
									</td>
									<td className="px-6 py-4 text-sm text-slate-800 dark:text-slate-200 font-medium">
										Cryptocurrency Basics for Beginners
									</td>
									<td className="px-6 py-4 text-sm text-slate-500 dark:text-slate-400">
										Oct 19, 2023
									</td>
									<td className="px-6 py-4">
										<span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400">
											Rejected
										</span>
									</td>
									<td className="px-6 py-4">
										<div className="flex items-center justify-end gap-2">
											<button
												className="p-2 text-primary hover:bg-primary/10 rounded-lg transition-colors"
												title="Preview Course"
											>
												<span className="material-icons text-xl leading-none">
													visibility
												</span>
											</button>
											<span className="text-xs text-slate-400 px-3 py-1.5">
												Action Complete
											</span>
										</div>
									</td>
								</tr>
							</tbody>
						</table>
					</div>
					{/* Pagination Footer */}
					<div className="bg-white dark:bg-slate-900 px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
						<div className="text-sm text-slate-500 dark:text-slate-400">
							Showing{" "}
							<span className="font-semibold text-slate-900 dark:text-slate-100">
								1
							</span>{" "}
							to{" "}
							<span className="font-semibold text-slate-900 dark:text-slate-100">
								5
							</span>{" "}
							of{" "}
							<span className="font-semibold text-slate-900 dark:text-slate-100">
								42
							</span>{" "}
							requests
						</div>
						<div className="flex items-center gap-2">
							<button
								className="p-2 border border-slate-200 dark:border-slate-800 rounded hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 disabled:opacity-50 transition-colors"
								disabled
							>
								<span className="material-icons text-sm leading-none">
									chevron_left
								</span>
							</button>
							<button className="w-8 h-8 rounded bg-primary text-white text-sm font-semibold transition-colors">
								1
							</button>
							<button className="w-8 h-8 rounded hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 text-sm font-medium transition-colors border border-transparent hover:border-slate-200 dark:hover:border-slate-700">
								2
							</button>
							<button className="w-8 h-8 rounded hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 text-sm font-medium transition-colors border border-transparent hover:border-slate-200 dark:hover:border-slate-700">
								3
							</button>
							<span className="text-slate-400 px-1">...</span>
							<button className="p-2 border border-slate-200 dark:border-slate-800 rounded hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 transition-colors">
								<span className="material-icons text-sm leading-none">
									chevron_right
								</span>
							</button>
						</div>
					</div>
				</div>

				{/* Statistics Summary */}
				<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
					{[
						{
							label: "Pending Tasks",
							value: 12,
							icon: "hourglass_empty",
							color: "primary",
						},
						{
							label: "Approved This Week",
							value: 28,
							icon: "task_alt",
							color: "emerald",
						},
						{
							label: "Rejected Requests",
							value: 4,
							icon: "cancel_presentation",
							color: "red",
						},
					].map((stat, i) => (
						<div
							key={i}
							className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4"
						>
							<div
								className={`w-12 h-12 bg-${stat.color === "primary" ? "primary" : `${stat.color}-100`} dark:bg-${stat.color === "primary" ? "primary" : `${stat.color}-900`}/30 rounded-lg flex items-center justify-center text-${stat.color === "primary" ? "primary" : `${stat.color}-600`} dark:text-${stat.color === "primary" ? "primary" : `${stat.color}-400`}`}
							>
								<span className="material-icons">
									{stat.icon}
								</span>
							</div>
							<div>
								<p className="text-xs text-slate-500 font-medium uppercase tracking-wider">
									{stat.label}
								</p>
								<p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
									{stat.value}
								</p>
							</div>
						</div>
					))}
				</div>
			</div>
		</div>
	);
};
