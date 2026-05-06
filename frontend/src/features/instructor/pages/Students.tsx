import React from "react";
import { Header } from "@/shared/components/layouts/eduflow/Header";
import { Student } from "../types";

const students: Student[] = [
	{
		id: 1,
		name: "Alex Rivera",
		email: "alex.rivera@example.com",
		avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuAE-btQl2wdsQXbvofQ6yJdxK6eS-pNl2ZLAaQJPQQn5je9-zshVxcd2Vq6Wl83b5pe0nmhuiIj3tFaggHhs5G-EQ1MmkC5dNM6sM8qgt79V2niwxStAQ9lFfOzn9WP6U1SRrBf-1yFTrPkc6T-qPCcjBCUKwWJwz2m3i2-IGSnCoOdu8bA_K8MCOcQhL2uHC95DhrXjLF90VJfk0DyU_VqW1I88dWTuEwUwn-3O6OIClyFUSMr2uyXHIxYmIflS8jEOqzNsUim6Yhl",
		course: "React Patterns",
		progress: 85,
		status: "Online",
		lastActive: "2 hours ago",
	},
	{
		id: 2,
		name: "Sophia Chen",
		email: "sophia.c@example.com",
		avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuAxeclldPFz5i22IVwDVBO2AUVDXyKdstrQQtmFmm9ej1BP1c2rTGX60NNFoCRtCra-hO7hY6BlWdVsJu16EqxSMdVpkem4EuJBpP9xL-ASgQJWAierwO9bpC4rNNqHDM52fqkEQ5OqP3W6v8buDYeGaienXnO8-oNdZUqGP0AoQhNCTqOGahf8dkktcH6e4_y9XawTjeGWyE1uUCoZY5Nz3LuD9_YDp_3FtnAUhfPKrxmw74f22vhZJSTStl0Q-2PkD9BLM59UVNtx",
		course: "UX Masterclass",
		progress: 42,
		status: "Offline",
		lastActive: "Oct 10, 2023",
	},
	{
		id: 3,
		name: "Marcus Thorne",
		email: "m.thorne@example.com",
		avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuByhXusv6ozuiUndWMVuK5ATKiomeRUrPNJefDdr4OLtCVw6ixwsA7XUOfqikr4sibhs_-4dLs_9F2aTjO9lJjkOCKUcsxx7sgZKlUvMLXMnAt7O_2YbVE3xdcp7PLYQioTvpfXR9hUGCeDFF0GIIo9pwStJIqavzCoHgLeFDWHMJZpFsEbLJGTkn7LFLd68ceKX3FsHiFv32invkBjH2Yx_VT2ebhEwYdsMbIXKSMxPljVDH1MLlOgtjaCstS5sI0ddARyJg0GdRFK",
		course: "Fullstack Node.js",
		progress: 95,
		status: "Online",
		lastActive: "5 mins ago",
	},
	{
		id: 4,
		name: "Elena Petrova",
		email: "elena.p@example.com",
		avatar: "https://img.freepik.com/free-photo/portrait-white-man-isolated_53876-40306.jpg?w=1380",
		course: "Fullstack Node.js",
		progress: 12,
		status: "Offline",
		lastActive: "Yesterday",
	},
];

export const Students: React.FC = () => {
	return (
		<div className="flex-1 ml-64 bg-background-light dark:bg-background-dark min-h-screen">
			<Header
				title="Student Management"
				subtitle="Directory of all active and past students"
				action={
					<button className="bg-primary text-white px-5 py-2 rounded-xl font-bold text-sm hover:bg-primary/90 transition-all flex items-center gap-2 shadow-lg shadow-primary/20">
						<span className="material-icons-round text-lg">
							person_add
						</span>
						Add Student
					</button>
				}
			/>

			<div className="p-8 max-w-7xl mx-auto space-y-8">
				{/* Stats */}
				<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
					<div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden group">
						<div className="relative z-10">
							<div className="flex justify-between items-start mb-2">
								<p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
									Total Active Students
								</p>
								<span className="p-2 bg-blue-50 dark:bg-blue-900/30 text-primary rounded-lg">
									<span className="material-icons-round text-lg">
										groups
									</span>
								</span>
							</div>
							<p className="text-3xl font-bold text-slate-900 dark:text-white">
								1,284
							</p>
							<p className="text-xs font-bold text-emerald-500 mt-2 flex items-center gap-1">
								<span className="material-icons-round text-sm">
									trending_up
								</span>{" "}
								+4.5%{" "}
								<span className="text-slate-400 font-medium">
									from last month
								</span>
							</p>
						</div>
					</div>
					<div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden group">
						<div className="relative z-10">
							<div className="flex justify-between items-start mb-2">
								<p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
									New Enrollments
								</p>
								<span className="p-2 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 rounded-lg">
									<span className="material-icons-round text-lg">
										person_add_alt
									</span>
								</span>
							</div>
							<p className="text-3xl font-bold text-slate-900 dark:text-white">
								156
							</p>
							<p className="text-xs font-bold text-emerald-500 mt-2 flex items-center gap-1">
								<span className="material-icons-round text-sm">
									trending_up
								</span>{" "}
								+12%{" "}
								<span className="text-slate-400 font-medium">
									vs. last month
								</span>
							</p>
						</div>
					</div>
					<div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden group">
						<div className="relative z-10">
							<div className="flex justify-between items-start mb-2">
								<p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
									Avg. Student Progress
								</p>
								<span className="p-2 bg-purple-50 dark:bg-purple-900/30 text-purple-600 rounded-lg">
									<span className="material-icons-round text-lg">
										analytics
									</span>
								</span>
							</div>
							<p className="text-3xl font-bold text-slate-900 dark:text-white">
								72.4%
							</p>
							<div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full mt-3 overflow-hidden">
								<div className="bg-purple-500 h-full w-[72.4%] rounded-full"></div>
							</div>
						</div>
					</div>
				</div>

				{/* Filters Box */}
				<div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row items-center gap-4">
					<div className="relative flex-1 w-full">
						<input
							type="text"
							placeholder="Search by name, email or course..."
							className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-sm font-medium focus:ring-2 focus:ring-primary focus:bg-white dark:focus:bg-slate-900 transition-all"
						/>
						<span className="material-icons-round absolute left-3 top-2.5 text-slate-400 text-lg">
							search
						</span>
					</div>
					<div className="flex gap-3 w-full md:w-auto">
						<button className="flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all">
							<span className="material-icons-round text-lg">
								filter_list
							</span>{" "}
							Filters
						</button>
						<button className="flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all">
							<span className="material-icons-round text-lg">
								sort
							</span>{" "}
							Sort
						</button>
						<button className="flex items-center gap-2 px-4 py-2.5 text-slate-400 hover:text-primary transition-colors">
							<span className="material-icons-round text-xl">
								file_download
							</span>
						</button>
					</div>
					<div className="h-8 w-px bg-slate-200 dark:bg-slate-700 hidden md:block"></div>
					<p className="text-xs text-slate-500 font-medium whitespace-nowrap">
						Showing 1-10 of 1,284 students
					</p>
					<div className="flex gap-1">
						<button className="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500">
							<span className="material-icons-round text-sm">
								chevron_left
							</span>
						</button>
						<button className="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500">
							<span className="material-icons-round text-sm">
								chevron_right
							</span>
						</button>
					</div>
				</div>

				{/* List */}
				<div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
					<div className="overflow-x-auto">
						<table className="w-full text-left">
							<thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">
								<tr>
									<th className="px-6 py-4 font-bold">
										Student Name
									</th>
									<th className="px-6 py-4 font-bold">
										Enrolled Courses
									</th>
									<th className="px-6 py-4 font-bold w-1/4">
										Progress
									</th>
									<th className="px-6 py-4 font-bold">
										Last Active
									</th>
									<th className="px-6 py-4 font-bold text-right">
										Actions
									</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-slate-100 dark:divide-slate-800">
								{students.map((student) => (
									<tr
										key={student.id}
										className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors"
									>
										<td className="px-6 py-5">
											<div className="flex items-center gap-4">
												<div className="relative">
													<img
														src={student.avatar}
														alt={student.name}
														className="w-10 h-10 rounded-full object-cover"
													/>
													<span
														className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white dark:border-slate-900 ${student.status === "Online" ? "bg-emerald-500" : "bg-slate-400"}`}
													></span>
												</div>
												<div>
													<p className="font-bold text-slate-900 dark:text-white text-sm">
														{student.name}
													</p>
													<p className="text-xs text-slate-500">
														{student.email}
													</p>
												</div>
											</div>
										</td>
										<td className="px-6 py-5">
											<div className="flex flex-col gap-1">
												<span
													className={`text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded w-fit ${
														student.course.includes(
															"React",
														)
															? "bg-blue-50 text-blue-600"
															: student.course.includes(
																		"UX",
																  )
																? "bg-purple-50 text-purple-600"
																: "bg-emerald-50 text-emerald-600"
													}`}
												>
													{student.course}
												</span>
												{student.id === 1 && (
													<span className="text-[10px] font-bold text-slate-400 px-2">
														+2 more
													</span>
												)}
											</div>
										</td>
										<td className="px-6 py-5">
											<div className="flex items-center gap-3">
												<div className="flex-1 bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
													<div
														className={`h-full rounded-full ${
															student.progress >
															80
																? "bg-emerald-500"
																: student.progress >
																	  50
																	? "bg-primary"
																	: "bg-purple-500"
														}`}
														style={{
															width: `${student.progress}%`,
														}}
													></div>
												</div>
												<span className="text-xs font-bold text-slate-700 dark:text-slate-300">
													{student.progress}%
												</span>
											</div>
										</td>
										<td className="px-6 py-5">
											<div className="flex flex-col">
												<span className="text-sm font-medium text-slate-700 dark:text-slate-300">
													{student.lastActive}
												</span>
												<span
													className={`text-[10px] font-bold ${student.status === "Online" ? "text-emerald-500" : "text-slate-400"}`}
												>
													{student.status}
												</span>
											</div>
										</td>
										<td className="px-6 py-5 text-right">
											<div className="flex items-center justify-end gap-3">
												<button className="text-slate-400 hover:text-primary transition-colors">
													<span className="material-icons-round text-lg">
														chat_bubble_outline
													</span>
												</button>
												<button className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-300 px-3 py-1.5 rounded-lg text-xs font-bold transition-all">
													View Profile
												</button>
											</div>
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
					{/* Pagination Footer */}
					<div className="p-6 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
						<span className="text-sm text-slate-500 font-medium">
							Page 1 of 129
						</span>
						<div className="flex items-center gap-6">
							<button className="text-sm font-bold text-slate-500 hover:text-slate-700 dark:hover:text-slate-300">
								Previous
							</button>
							<div className="flex gap-2">
								<button className="w-8 h-8 flex items-center justify-center rounded-lg bg-primary text-white font-bold text-sm shadow-md">
									1
								</button>
								<button className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-50 font-bold text-sm">
									2
								</button>
								<button className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-50 font-bold text-sm">
									3
								</button>
								<span className="w-8 h-8 flex items-center justify-center text-slate-400">
									...
								</span>
							</div>
							<button className="text-sm font-bold text-slate-900 dark:text-white hover:text-primary">
								Next
							</button>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};
