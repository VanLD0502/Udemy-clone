import React from "react";
import { Link, useLocation } from "react-router-dom";

const HeaderNavLinks = () => {
	const location = useLocation();

	// Danh sách các link có thể mở rộng dễ dàng tại đây
	const navItems = [
		{ label: "Instructor", href: "/instructor", show: true },
		{ label: "My Learning", href: "/my-learning", show: true },
		// { label: "Admin", href: "/admin", show: user.isAdmin }, // Ví dụ sau này
	];

	return (
		<div className="hidden lg:flex items-center gap-1">
			{navItems.map(
				(item) =>
					item.show && (
						<Link
							key={item.href}
							to={item.href}
							className={`px-4 py-2 text-sm font-medium transition-colors rounded-md
                            ${
								(
									item.href === "/instructor"
										? (location.pathname ===
												"/instructor" ||
												location.pathname.startsWith(
													"/instructor/",
												)) &&
											!/^\/instructor\/\d+$/.test(
												location.pathname,
											)
										: location.pathname.startsWith(
												item.href,
											)
								)
									? "text-primary bg-primary/5"
									: "text-slate-700 dark:text-slate-300 hover:text-primary hover:bg-slate-50 dark:hover:bg-slate-800"
							}`}
						>
							{item.label}
						</Link>
					),
			)}
		</div>
	);
};

export default HeaderNavLinks;
