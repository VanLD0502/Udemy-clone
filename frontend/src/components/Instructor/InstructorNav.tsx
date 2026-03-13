type NavItemProps = {
	icon: React.ReactNode;
	label: string;
	active?: boolean;
	href?: string;
};

const NavItem = ({ icon, label, active = false, href = "#" }: NavItemProps) => (
	<a
		className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors ${
			active
				? "bg-primary/10 text-primary"
				: "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
		}`}
		href={href}
	>
		{icon}
		<span>{label}</span>
	</a>
);

export default NavItem;
