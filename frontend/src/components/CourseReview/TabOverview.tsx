import React from "react";

const TabOverview = () => {
	return (
		<div className="space-y-8 animate-in fade-in duration-500">
			<section>
				<h3 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
					About this lesson
				</h3>
				<p className="text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
					In this lesson, we dive deep into the fundamental
					architectural patterns...
				</p>
			</section>

			{/* Skills & Resources Grid */}
			<section className="grid grid-cols-1 md:grid-cols-2 gap-6">
				<div className="p-5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
					<h4 className="text-sm font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
						<span className="material-symbols-outlined text-primary">
							school
						</span>
						Skills you'll learn
					</h4>
					<div className="flex flex-wrap gap-2 mt-3">
						{["React Hooks", "State Management"].map((s) => (
							<span
								key={s}
								className="px-3 py-1 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 text-xs font-semibold"
							>
								{s}
							</span>
						))}
					</div>
				</div>
			</section>

			{/* Instructor Info */}
			<section className="flex items-start gap-4 pt-6 border-t border-slate-100 dark:border-slate-800">
				<div
					className="bg-center bg-no-repeat bg-cover rounded-full size-12 shrink-0"
					style={{
						backgroundImage:
							'url("https://api.dicebear.com/7.x/avataaars/svg?seed=Marcus")',
					}}
				/>
				<div>
					<h4 className="text-sm font-bold text-slate-900 dark:text-white">
						Marcus Chen
					</h4>
					<p className="text-sm text-slate-600 dark:text-slate-300">
						Senior Frontend Engineer @ TechFlow
					</p>
				</div>
			</section>
		</div>
	);
};

export default TabOverview;
