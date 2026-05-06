import React from "react";
import { Header } from "@/shared/components/layouts/eduflow/Header";
import { Course } from "../types";

const myCourses = [
	{
		id: 1,
		title: "Advanced React Patterns",
		students: 1240,
		revenue: 14820,
		status: "Published",
		image: "https://img.freepik.com/free-vector/programmer-working-web-development-code-engineer-programming-python-php-java-script-computer_90220-249.jpg?w=1380",
		category: "Development",
		color: "blue",
	},
	{
		id: 2,
		title: "UI/UX Masterclass: From Zero to Hero",
		students: 856,
		revenue: 9240,
		status: "Published",
		image: "https://img.freepik.com/free-vector/gradient-ui-ux-background_23-2149052117.jpg?w=1380",
		category: "Design",
		color: "purple",
	},
	{
		id: 3,
		title: "SaaS Product Management",
		students: 0,
		revenue: 0,
		status: "Draft",
		image: "https://img.freepik.com/free-vector/business-team-brainstorming-discussing-startup-project_74855-6909.jpg?w=1380",
		category: "Business",
		color: "emerald",
	},
	{
		id: 4,
		title: "Fullstack Node.js & Express",
		students: 512,
		revenue: 6140,
		status: "Published",
		image: "https://img.freepik.com/free-vector/laptop-with-program-code-isometric-icon-software-development-programming-applications-dark-neon_39422-971.jpg?w=1380",
		category: "Development",
		color: "orange",
	},
];

interface MyCoursesProps {
	onCreateClick: () => void;
}

export const MyCourses: React.FC<MyCoursesProps> = ({ onCreateClick }) => {
	return (
		<div className="flex-1 ml-64 bg-background-light dark:bg-background-dark min-h-screen">
			<Header
				title="My Courses"
				subtitle="Manage and monitor your course portfolio"
				action={
					<button
						onClick={onCreateClick}
						className="bg-primary text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 flex items-center gap-2"
					>
						<span className="material-icons-round">add</span>
						Create New Course
					</button>
				}
			/>

			<div className="p-8 max-w-7xl mx-auto space-y-8">
				{/* Filters */}
				<div className="flex gap-4">
					<div className="relative group">
						<select className="appearance-none pl-4 pr-10 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-300 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none cursor-pointer">
							<option>All Categories</option>
							<option>Development</option>
							<option>Design</option>
							<option>Business</option>
						</select>
						<span className="material-icons-round absolute right-3 top-2.5 text-slate-400 pointer-events-none text-lg">
							expand_more
						</span>
					</div>
					<div className="relative group">
						<select className="appearance-none pl-4 pr-10 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-300 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none cursor-pointer">
							<option>All Status</option>
							<option>Published</option>
							<option>Draft</option>
							<option>Archived</option>
						</select>
						<span className="material-icons-round absolute right-3 top-2.5 text-slate-400 pointer-events-none text-lg">
							expand_more
						</span>
					</div>
					<div className="relative flex-1">
						<input
							type="text"
							placeholder="Search your courses..."
							className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
						/>
						<span className="material-icons-round absolute left-3 top-2.5 text-slate-400 text-lg">
							search
						</span>
					</div>
				</div>

				{/* Grid */}
				<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
					{myCourses.map((course) => (
						<div
							key={course.id}
							className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group cursor-pointer"
						>
							<div className="h-48 bg-slate-100 relative overflow-hidden">
								<img
									src={course.image}
									alt={course.title}
									className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
								/>
								<span
									className={`absolute top-4 right-4 px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider shadow-sm ${
										course.status === "Published"
											? "bg-emerald-100 text-emerald-700"
											: "bg-slate-200 text-slate-700"
									}`}
								>
									{course.status}
								</span>
								<div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-4">
									<button className="text-white hover:text-primary transition-colors">
										<span className="material-icons-round">
											edit
										</span>
									</button>
									<button className="text-white hover:text-primary transition-colors">
										<span className="material-icons-round">
											analytics
										</span>
									</button>
								</div>
							</div>
							<div className="p-6">
								<span
									className={`text-[10px] font-bold uppercase tracking-wider text-${course.color === "blue" ? "primary" : course.color === "purple" ? "secondary" : "emerald-600"} bg-${course.color === "blue" ? "primary" : course.color === "purple" ? "secondary" : "emerald-600"}/10 px-2 py-1 rounded-md mb-3 inline-block`}
								>
									{course.category}
								</span>
								<h3 className="font-bold text-slate-900 dark:text-white text-lg mb-6 line-clamp-2 leading-tight">
									{course.title}
								</h3>

								<div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
									<div>
										<p className="text-xs text-slate-500 font-medium mb-1">
											Students
										</p>
										<div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-bold text-sm">
											<span className="material-icons-round text-sm text-slate-400">
												groups
											</span>
											{course.students.toLocaleString()}
										</div>
									</div>
									<div className="text-right">
										<p className="text-xs text-slate-500 font-medium mb-1">
											Revenue
										</p>
										<div className="flex items-center justify-end gap-1.5 text-slate-700 dark:text-slate-300 font-bold text-sm">
											<span className="material-icons-round text-sm text-slate-400">
												payments
											</span>
											${course.revenue.toLocaleString()}
										</div>
									</div>
								</div>
							</div>
						</div>
					))}

					{/* Add New Card */}
					<div
						onClick={onCreateClick}
						className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 flex flex-col items-center justify-center p-6 text-center hover:border-primary hover:bg-primary/5 transition-all cursor-pointer group min-h-[400px]"
					>
						<div className="w-16 h-16 bg-white dark:bg-slate-800 rounded-full flex items-center justify-center mb-4 shadow-sm group-hover:scale-110 transition-transform">
							<span className="material-icons-round text-3xl text-slate-400 group-hover:text-primary transition-colors">
								add
							</span>
						</div>
						<h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
							Add New Course
						</h3>
						<p className="text-sm text-slate-500 dark:text-slate-400">
							Start drafting your next project
						</p>
					</div>
				</div>

				{/* Pagination Mockup */}
				<div className="flex items-center justify-between pt-4">
					<p className="text-sm text-slate-500 font-medium">
						Showing{" "}
						<span className="text-slate-900 dark:text-white font-bold">
							4
						</span>{" "}
						of{" "}
						<span className="text-slate-900 dark:text-white font-bold">
							12
						</span>{" "}
						courses
					</p>
					<div className="flex gap-2">
						<button className="w-10 h-10 flex items-center justify-center rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
							<span className="material-icons-round text-sm">
								chevron_left
							</span>
						</button>
						<button className="w-10 h-10 flex items-center justify-center rounded-lg bg-primary text-white font-bold shadow-lg shadow-primary/20">
							1
						</button>
						<button className="w-10 h-10 flex items-center justify-center rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 font-bold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
							2
						</button>
						<button className="w-10 h-10 flex items-center justify-center rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 font-bold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
							3
						</button>
						<button className="w-10 h-10 flex items-center justify-center rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
							<span className="material-icons-round text-sm">
								chevron_right
							</span>
						</button>
					</div>
				</div>
			</div>
		</div>
	);
};
