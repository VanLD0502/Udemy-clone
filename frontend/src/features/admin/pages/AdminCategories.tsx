import React from "react";
import { Header } from "@/shared/components/layouts/eduflow/Header";

export const AdminCategories: React.FC = () => {
	return (
		<div className="flex-1 ml-64 bg-background-light dark:bg-background-dark min-h-screen">
			<Header
				title="Manage Categories"
				subtitle="Organize and maintain course categories"
			/>

			<div className="p-8 max-w-5xl mx-auto space-y-8">
				{/* Add New Category Section */}
				<section className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
					<div className="p-6">
						<div className="mb-4">
							<h2 className="text-lg font-semibold text-slate-900 dark:text-white">
								Create New Category
							</h2>
							<p className="text-sm text-slate-500">
								Organize your courses by adding descriptive
								categories.
							</p>
						</div>
						<div className="flex flex-col sm:flex-row gap-3">
							<div className="relative flex-1">
								<span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 material-icons text-[18px]">
									add_circle_outline
								</span>
								<input
									className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm outline-none"
									placeholder="Enter category name (e.g., Web Development)"
									type="text"
								/>
							</div>
							<button className="bg-primary hover:bg-primary/90 text-white font-medium px-6 py-2.5 rounded-lg transition-all flex items-center justify-center gap-2 shadow-md shadow-primary/10">
								<span className="material-icons text-[18px]">
									add
								</span>
								<span>Add Category</span>
							</button>
						</div>
					</div>
				</section>

				{/* Categories Table Section */}
				<section className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
					<div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
						<h2 className="text-lg font-semibold text-slate-900 dark:text-white">
							Existing Categories
						</h2>
						<span className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-xs font-medium rounded-full">
							8 Categories Total
						</span>
					</div>
					<div className="overflow-x-auto">
						<table className="w-full text-left border-collapse">
							<thead>
								<tr className="bg-slate-50 dark:bg-slate-800/50">
									<th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider w-3/4">
										Category Name
									</th>
									<th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">
										Actions
									</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-slate-100 dark:divide-slate-800">
								{[
									{
										name: "Web Development",
										icon: "code",
										color: "blue",
									},
									{
										name: "Graphic Design",
										icon: "brush",
										color: "emerald",
									},
									{
										name: "Digital Marketing",
										icon: "trending_up",
										color: "amber",
									},
									{
										name: "Data Science",
										icon: "database",
										color: "purple",
									},
									{
										name: "Personal Development",
										icon: "psychology",
										color: "orange",
									},
									{
										name: "Photography",
										icon: "camera_alt",
										color: "pink",
									},
								].map((cat, i) => (
									<tr
										key={i}
										className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors group"
									>
										<td className="px-6 py-4">
											<div className="flex items-center gap-3">
												<div
													className={`w-8 h-8 rounded-lg bg-${cat.color}-50 dark:bg-${cat.color}-900/30 flex items-center justify-center text-${cat.color === "blue" ? "primary" : `${cat.color}-600`}`}
												>
													<span className="material-icons text-[18px]">
														{cat.icon}
													</span>
												</div>
												<span className="font-medium text-slate-700 dark:text-slate-300">
													{cat.name}
												</span>
											</div>
										</td>
										<td className="px-6 py-4 text-right">
											<button
												className="text-slate-400 hover:text-red-500 p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
												title="Delete Category"
											>
												<span className="material-icons text-[20px]">
													delete_outline
												</span>
											</button>
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
					{/* Pagination */}
					<div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/50 flex items-center justify-between">
						<p className="text-xs text-slate-500">
							Showing 1 to 6 of 8 entries
						</p>
						<div className="flex items-center gap-1">
							<button className="p-1 px-2 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-400 cursor-not-allowed">
								<span className="material-icons text-[16px]">
									chevron_left
								</span>
							</button>
							<button className="p-1 px-3 rounded border border-primary bg-primary text-white text-xs font-medium">
								1
							</button>
							<button className="p-1 px-3 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:border-primary hover:text-primary transition-all text-xs font-medium">
								2
							</button>
							<button className="p-1 px-2 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:border-primary hover:text-primary transition-all">
								<span className="material-icons text-[16px]">
									chevron_right
								</span>
							</button>
						</div>
					</div>
				</section>
			</div>
		</div>
	);
};
