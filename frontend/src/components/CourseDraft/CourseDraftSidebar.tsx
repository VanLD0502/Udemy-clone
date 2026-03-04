import React from "react";
import { NavLink, useNavigate } from "react-router-dom";

const CourseDraftSidebar = () => {
	const navigate = useNavigate();

	const navItems = [
		{ path: "basic-info", label: "Basic Info", icon: "info" },
		{
			path: "curriculum",
			label: "Curriculum",
			icon: "format_list_bulleted",
		},
		{ path: "pricing", label: "Pricing", icon: "attach_money" },
		{ path: "publish", label: "Publish", icon: "publish" },
	];

	return (
		<aside className="hidden lg:flex flex-col w-72 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 h-screen sticky top-0 shrink-0 shadow-sm z-10">
			{/* Header Logo */}
			<div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
				<div className="size-8 rounded bg-primary flex items-center justify-center text-white font-bold text-xl shadow-md shadow-primary/30">
					<span className="material-symbols-outlined text-[20px]">
						school
					</span>
				</div>
				<h1 className="font-bold text-lg tracking-tight text-slate-800 dark:text-white">
					EduMaster
				</h1>
			</div>

			<div className="flex-1 overflow-y-auto p-4 flex flex-col gap-6">
				{/* Course Status Card */}
				<div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700/50">
					<div
						className="size-12 rounded-lg bg-cover bg-center shrink-0 border border-slate-200 dark:border-slate-700 shadow-sm"
						style={{
							backgroundImage:
								"url('https://lh3.googleusercontent.com/aida-public/AB6AXuBffF6kUEO6jea9kj29UaXPmiLdj_BCB6X4JuzWmgNCA83NxUEnNLA4xtpwPdpiqPAUid_mR4y2RXz-2L067yw3sGWdF_80zQ_Vi76AI70Zoi5FaCYHNP7pJHLwDR0nZiQXuWvOhkS1tDK6phulHZQjU075qi_tEWGB3PBhvLk2hEeLh-kVc_mksfPDC2Aw48rt062ZNeAeSK4jvAv1rMeQPQbNCAEjf05DjfEEBd2xkNfw8vMk-SiyxgdTx3BvEW2dio-FZgYyprsk')",
						}}
					></div>
					<div className="flex flex-col overflow-hidden">
						<span className="text-xs text-primary font-bold uppercase tracking-wider mb-0.5">
							Draft Course
						</span>
						<h2 className="text-sm font-semibold truncate text-slate-800 dark:text-slate-200">
							Advanced React Pat...
						</h2>
					</div>
				</div>

				{/* Navigation Links */}
				<nav className="flex flex-col gap-1.5">
					<div className="text-xs font-bold text-slate-400 uppercase tracking-wider px-3 mb-2 mt-2">
						Course Setup
					</div>

					{navItems.map((item) => (
						<NavLink
							key={item.path}
							to={item.path}
							// isActive giúp React Router tự động kiểm tra xem path có đang khớp với URL không
							className={({ isActive }) => `
                                group flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-all relative overflow-hidden
                                ${
									isActive
										? "bg-primary/10 text-primary shadow-sm"
										: "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200"
								}
                            `}
						>
							{({ isActive }) => (
								<>
									{/* Vạch xanh bên trái khi active */}
									{isActive && (
										<div className="absolute left-0 top-0 bottom-0 w-1 bg-primary rounded-l-lg"></div>
									)}
									<span
										className={`material-symbols-outlined ${isActive ? "fill-1" : ""}`}
									>
										{item.icon}
									</span>
									<span>{item.label}</span>
								</>
							)}
						</NavLink>
					))}
				</nav>
			</div>

			{/* Bottom Back Button */}
			<div className="p-4 border-t border-slate-200 dark:border-slate-800">
				<button
					onClick={() => navigate("/workspace/courses")}
					className="w-full flex items-center justify-center gap-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition-colors text-sm font-medium py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800"
				>
					<span className="material-symbols-outlined text-[18px]">
						arrow_back
					</span>
					Back to Dashboard
				</button>
			</div>
		</aside>
	);
};

export default CourseDraftSidebar;
