import { NavLink } from "react-router-dom";

type NavItemProps = {
	icon: React.ReactNode;
	label: string;
	href: string; // Nên bắt buộc có href thay vì mặc định "#"
};

const NavItem = ({ icon, label, href }: NavItemProps) => (
	<NavLink
		to={href}
		className={({ isActive }) =>
			`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors ${
				isActive
					? "bg-primary/10 text-primary"
					: "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
			}`
		}
	>
		{icon}
		<span>{label}</span>
	</NavLink>
);

export default NavItem;
