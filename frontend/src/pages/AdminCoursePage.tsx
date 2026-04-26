import { History, LayoutGrid } from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";

const AdminCoursePage = () => {
	const tabClass = ({ isActive }: { isActive: boolean }) =>
		`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all shadow-sm ${
			isActive
				? "bg-primary text-white shadow-md scale-105"
				: "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
		}`;

	return (
		<div className="flex flex-1 justify-center py-8">
			<div className="flex flex-col w-full max-w-300 px-6">
				<div className="flex flex-col sm:flex-row flex-wrap justify-between items-start sm:items-center gap-4 mb-8">
					<div className="flex flex-col gap-1">
						<h1 className="text-slate-900 dark:text-slate-100 text-3xl font-extrabold leading-tight tracking-tight">
							Course Management
						</h1>
						<p className="text-slate-500 dark:text-slate-400 text-base font-normal">
							Review and manage course submissions or view review
							history.
						</p>
					</div>
					<div className="flex gap-3">
						<NavLink
							to="approvals"
							className={tabClass}
						>
							<LayoutGrid size={16} />
							Course Approvals
						</NavLink>
						<NavLink
							to="review-history"
							className={tabClass}
						>
							<History size={16} />
							Review History
						</NavLink>
					</div>
				</div>

				<Outlet />
			</div>
		</div>
	);
};

export default AdminCoursePage;
