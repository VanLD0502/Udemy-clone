import { NavLink, Outlet } from "react-router-dom";
import { GraduationCap, LayoutDashboard } from "lucide-react";
import NavItem from "./InstructorNav";
import UserInfo from "../Auth/UserInfo";
import { useAuthStore } from "@/stores/useAuthStore";

const InstructorDashboard = () => {
	const user = useAuthStore((state) => state.user);
	return (
		<div className="bg-background-light dark:bg-background-dark text-slate-900 dark:text-slate-100 font-display">
			<div className="flex min-h-screen">
				{/* Sidebar */}
				<aside className="w-64 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col fixed h-full z-20">
					<div className="p-6 flex items-center gap-3">
						<div className="bg-primary p-2 rounded-lg text-white">
							<GraduationCap size={24} />
						</div>
						<h1 className="text-xl font-bold tracking-tight">
							EduLearn
						</h1>
					</div>
					<NavLink to="/instructor/profile">
						<UserInfo user={user!} />
					</NavLink>

					<div className="pt-2"></div>
					<nav className="flex-1 px-4 space-y-1">
						<NavItem
							icon={<LayoutDashboard size={20} />}
							label="Courses"
							href="/instructor/courses"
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
