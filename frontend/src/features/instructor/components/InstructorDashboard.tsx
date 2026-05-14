import { NavLink, Outlet } from "react-router-dom";
import { GraduationCap, LayoutDashboard, User, TrendingUp } from "lucide-react";
import NavItem from "./InstructorNav";
import { useAuthStore } from "@/features/auth/store";

const InstructorDashboard = () => {
	const user = useAuthStore((state) => state.user);
	return (
		<div className="bg-background-light dark:bg-background-dark text-slate-900 dark:text-slate-100 font-display">
			<div className="flex min-h-screen">
				{/* Sidebar */}
				<aside className="w-64 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col fixed h-full z-20">
					<div className="p-6">
						<NavLink to="/" className="flex items-center gap-3 group">
							<img
								src="/sun.png"
								alt="EzStudy Logo"
								className="size-8 object-contain group-hover:scale-110 transition-transform"
							/>
							<h1 className="text-xl font-bold tracking-tight group-hover:text-primary transition-colors font-lexend">
								EzStudy
							</h1>
						</NavLink>
					</div>

					<nav className="flex-1 px-4 pt-4 space-y-1">
						<NavItem
							icon={<LayoutDashboard size={20} />}
							label="Courses"
							href="/instructor/courses"
						/>
						<NavItem
							icon={<TrendingUp size={20} />}
							label="Revenue"
							href="/instructor/revenue"
						/>
						<NavItem
							icon={<GraduationCap size={20} />}
							label="Reports"
							href="/instructor/reports"
						/>
						<NavItem
							icon={<User size={20} />}
							label="Profile"
							href="/instructor/profile"
						/>
					</nav>
				</aside>

				<main className="ml-64 flex-1 min-h-screen bg-slate-50 dark:bg-slate-950">
					<Outlet />
				</main>
			</div>
		</div>
	);
};

export default InstructorDashboard;
