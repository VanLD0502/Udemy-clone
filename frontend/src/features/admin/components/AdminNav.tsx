import { NavLink } from "react-router-dom";
import {
	LayoutDashboard,
	Users as UsersIcon,
	BookCheck,
	BarChart3,
	Megaphone,
	DollarSign,
} from "lucide-react";

// ── Nav config ───────────────────────────────────────────────────────
const ADMIN_NAV_ITEMS = [
	{ label: "Dashboard", to: "/admin/dashboard", icon: LayoutDashboard },
	{ label: "Financials", to: "/admin/financials", icon: DollarSign },
	{ label: "Users", to: "/admin/users", icon: UsersIcon },
	{ label: "Categories", to: "/admin/categories", icon: BarChart3 },
	{ label: "Marketing Hub", to: "/admin/marketing", icon: Megaphone },
	{ label: "Course Approvals", to: "/admin/course-approvals", icon: BookCheck },
	{ label: "Reports", to: "/admin/reports", icon: BarChart3 },
] as const;

interface AdminNavProps {
	variant?: "desktop" | "mobile";
	onItemClick?: () => void;
}

const AdminNav = ({ variant = "desktop", onItemClick }: AdminNavProps) => {
	const isMobile = variant === "mobile";

	return (
		<nav
			className={`${
				isMobile ? "flex flex-col gap-1" : "flex items-center gap-1"
			}`}
		>
			{ADMIN_NAV_ITEMS.map((item) => (
				<NavLink
					key={item.to}
					to={item.to}
					onClick={onItemClick}
					className={({ isActive }) =>
						`flex items-center gap-2 rounded-xl text-[15px] font-medium transition-all duration-200 ${
							isMobile ? "px-4 py-3" : "px-5 py-2.5"
						} ${
							isActive
								? "bg-primary/10 text-primary font-bold shadow-sm ring-1 ring-primary/20"
								: "text-slate-600 dark:text-slate-400 hover:text-primary hover:bg-slate-50 dark:hover:bg-slate-800/50"
						}`
					}
				>
					{({ isActive }) => (
						<>
							<item.icon
								size={isMobile ? 18 : 17}
								strokeWidth={isActive ? 2.5 : 2}
								className={isActive ? "text-primary" : "text-slate-400"}
							/>
							<span>{item.label}</span>
						</>
					)}
				</NavLink>
			))}
		</nav>
	);
};

export default AdminNav;
export { ADMIN_NAV_ITEMS };
