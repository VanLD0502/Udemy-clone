import { useEffect, useState } from "react";
import { NavLink, useNavigate, useParams } from "react-router-dom";
import {
	Info,
	ListOrdered,
	CircleDollarSign,
	Send,
	ArrowLeft,
	Ticket,
	CheckCircle2, // Import thêm icon dấu tích
} from "lucide-react";
import { toast } from "sonner";
import api from "@/lib/axios";

const CourseEditSidebar = ({
	completionStatus,
	fetchStatus,
}: {
	completionStatus: Record<string, boolean>;
	fetchStatus: () => Promise<void>;
}) => {
	const navigate = useNavigate();
	const navItems = [
		{
			path: "basic-info",
			label: "Basic Info",
			icon: Info,
			menuItem: "basicInfo",
		},
		{
			path: "curriculum",
			label: "Curriculum",
			icon: ListOrdered,
			menuItem: "curriculum",
		},
		{
			path: "pricing",
			label: "Pricing",
			icon: CircleDollarSign,
			menuItem: "pricing",
		},
		{
			path: "promotions",
			label: "Promotions",
			icon: Ticket,
			menuItem: "promotions",
		}, // API là promotion (số ít)
	];

	return (
		<aside className="hidden lg:flex flex-col w-72 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 h-screen sticky top-0 shrink-0 shadow-sm z-10">
			<div className="flex-1 overflow-y-auto p-4 flex flex-col gap-6">
				<nav className="flex flex-col gap-1.5">
					<div className="text-xs font-bold text-slate-400 uppercase tracking-wider px-3 mb-2 mt-2">
						Course Setup
					</div>

					{navItems.map((item) => {
						const IconComponent = item.icon;
						const isCompleted =
							completionStatus[item.menuItem] ?? false;

						return (
							<NavLink
								key={item.path}
								to={item.path}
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
										{isActive && (
											<div className="absolute left-0 top-0 bottom-0 w-1 bg-primary rounded-l-lg"></div>
										)}

										<IconComponent
											size={20}
											strokeWidth={isActive ? 2.5 : 2}
											className={
												isActive
													? "text-primary"
													: "text-slate-400 group-hover:text-slate-600"
											}
										/>

										<span className="flex-1">
											{item.label}
										</span>

										{/* Dấu tích hoàn thành màu xanh biển */}
										{isCompleted && (
											<CheckCircle2
												size={18}
												className="text-blue-500 fill-blue-50 dark:fill-blue-900/20 transition-all animate-in zoom-in duration-300"
											/>
										)}
									</>
								)}
							</NavLink>
						);
					})}

					<div className="mt-4">
						<button className="group flex items-center justify-center gap-3 w-full px-3 py-2.5 rounded-lg font-bold transition-all bg-primary text-white shadow-md shadow-primary/20 hover:bg-primary/90 active:scale-95">
							<Send size={18} className="shrink-0" />
							<span className="whitespace-nowrap">
								Submit for Review
							</span>
						</button>
					</div>
				</nav>
			</div>

			<div className="p-4 border-t border-slate-200 dark:border-slate-800">
				<button
					onClick={() => navigate("/workspace/courses")}
					className="w-full flex items-center justify-center gap-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition-colors text-sm font-medium py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 group"
				>
					<ArrowLeft
						size={18}
						className="transition-transform group-hover:-translate-x-1"
					/>
					Back to Dashboard
				</button>
			</div>
		</aside>
	);
};

export default CourseEditSidebar;
