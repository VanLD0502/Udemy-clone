import { useState, useRef, useEffect } from "react";
import { NavLink } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
	LogOut,
	Settings,
	User,
	Sparkles,
	PanelLeftClose,
	PanelLeftOpen,
	ShieldAlert,
} from "lucide-react";
import { ADMIN_NAV_ITEMS } from "./AdminNav";
import { useAuthStore } from "@/stores/useAuthStore";
import { Link } from "react-router-dom";

interface AdminSidebarProps {
	isOpen: boolean;
	isCollapsed: boolean;
	onToggleCollapse: () => void;
	onCloseMobile: () => void;
}

const AdminSidebar = ({
	isOpen,
	isCollapsed,
	onToggleCollapse,
	onCloseMobile,
}: AdminSidebarProps) => {
	const { user, logout } = useAuthStore();
	const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
	const menuRef = useRef<HTMLDivElement>(null);

	// Close menu when clicking outside
	useEffect(() => {
		const handleClickOutside = (event: MouseEvent) => {
			if (
				menuRef.current &&
				!menuRef.current.contains(event.target as Node)
			) {
				setIsUserMenuOpen(false);
			}
		};
		document.addEventListener("mousedown", handleClickOutside);
		return () =>
			document.removeEventListener("mousedown", handleClickOutside);
	}, []);

	// Layout dimensions
	const expandedWidth = 240;
	const collapsedWidth = 60;

	const sidebarVariants = {
		expanded: { width: expandedWidth },
		collapsed: { width: collapsedWidth },
	};

	const navItemVariants = {
		expanded: { opacity: 1, display: "block" },
		collapsed: { opacity: 0, display: "none" },
	};

	return (
		<>
			{/* Mobile Overlay */}
			<AnimatePresence>
				{isOpen && (
					<motion.div
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
						onClick={onCloseMobile}
						className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm lg:hidden"
					/>
				)}
			</AnimatePresence>

			{/* Sidebar Container */}
			<motion.aside
				initial={false}
				animate={!isCollapsed || isOpen ? "expanded" : "collapsed"}
				variants={sidebarVariants}
				transition={{ duration: 0.3, ease: "easeInOut" }}
				className={`fixed lg:sticky top-0 left-0 z-50 h-screen bg-[#F9F9F9] dark:bg-[#202123] border-r border-slate-200 dark:border-slate-800 flex flex-col transform ${
					isOpen
						? "translate-x-0"
						: "-translate-x-full lg:translate-x-0"
				}`}
				style={{ width: isCollapsed ? collapsedWidth : expandedWidth }}
			>
				{/* Top Actions: Toggle Sidebar */}
				<div className="h-14 flex items-center justify-between px-2.5 md:px-3">
					<button
						onClick={onToggleCollapse}
						className="p-2 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700/50 rounded-lg transition-colors hidden lg:flex"
					>
						{isCollapsed ? (
							<PanelLeftOpen size={20} />
						) : (
							<PanelLeftClose size={20} />
						)}
					</button>

					{/* Mobile close button inside sidebar */}
					<button
						onClick={onCloseMobile}
						className="p-2 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700/50 rounded-lg lg:hidden ml-auto"
					>
						<PanelLeftClose size={20} />
					</button>
				</div>

				{/* Navigation Links */}
				<div className="flex-1 py-3 px-2.5 space-y-1 overflow-y-auto no-scrollbar">
					{ADMIN_NAV_ITEMS.map((item) => (
						<NavLink
							key={item.to}
							to={item.to}
							className={({ isActive }) =>
								`flex items-center gap-2.5 px-2.5 py-2.5 rounded-lg transition-colors duration-200 group ${
									isActive
										? "bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-medium"
										: "text-slate-700 dark:text-slate-300 hover:bg-slate-200/50 dark:hover:bg-slate-800/50"
								}`
							}
							title={isCollapsed ? item.label : undefined}
						>
							<item.icon
								size={17}
								className="shrink-0"
								strokeWidth={2}
							/>
							<motion.span
								variants={navItemVariants}
								className="text-[14px] whitespace-nowrap overflow-hidden"
							>
								{item.label}
							</motion.span>
						</NavLink>
					))}
				</div>

				{/* Bottom User Area */}
				<div className="p-2.5 relative" ref={menuRef}>
					{/* Drop-up Menu */}
					<AnimatePresence>
						{isUserMenuOpen && (
							<motion.div
								initial={{ opacity: 0, y: 10, scale: 0.95 }}
								animate={{ opacity: 1, y: 0, scale: 1 }}
								exit={{ opacity: 0, y: 10, scale: 0.95 }}
								transition={{ duration: 0.15 }}
								className={`absolute bottom-full mb-2 bg-white dark:bg-[#343541] border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg overflow-hidden flex flex-col py-2 z-50 ${
									isCollapsed
										? "left-3 w-56"
										: "left-3 right-3"
								}`}
							>
								{/* Only show username in tooltip/dropdown if collapsed, or always for clarity */}
								<div className="px-4 py-2 border-b border-slate-100 dark:border-slate-700/50 mb-1 flex items-center justify-between">
									<div className="flex flex-col overflow-hidden">
										<span className="text-[14px] font-medium text-slate-900 dark:text-slate-100 truncate">
											{user?.username || "Admin User"}
										</span>
										<span className="text-[12px] text-slate-500 truncate">
											{user?.email || "admin@eduflow.com"}
										</span>
									</div>
								</div>

								<MenuLink
									to="/admin/profile"
									icon={<User size={16} />}
									label="Profile"
								/>
								<MenuLink
									to="/admin/settings"
									icon={<Settings size={16} />}
									label="Settings"
								/>
								<MenuLink
									to="/admin/upgrade"
									icon={<Sparkles size={16} />}
									label="Upgrade plan"
								/>
								<div className="border-t border-slate-100 dark:border-slate-700/50 my-1"></div>
								<button
									onClick={logout}
									className="flex items-center gap-3 w-full px-4 py-2.5 text-[14px] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/50 transition-colors"
								>
									<LogOut size={16} />
									<span>Log out</span>
								</button>
							</motion.div>
						)}
					</AnimatePresence>

					{/* Avatar Button */}
					<button
						onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
					className="flex items-center gap-2.5 w-full p-2 rounded-xl hover:bg-slate-200/60 dark:hover:bg-slate-800/50 transition-all group outline-none"
					>
						{/* Avatar */}
						<div className="size-10 rounded-lg bg-gradient-to-tr from-amber-500/20 to-amber-500/5 border border-amber-500/10 flex items-center justify-center text-amber-500 overflow-hidden shrink-0 shadow-sm">
							{user?.avatarUrl ? (
								<img
									src={user.avatarUrl}
									alt="avatar"
									className="size-full object-cover"
								/>
							) : (
								<ShieldAlert size={18} />
							)}
						</div>

						{/* Text Block - Đã tối ưu để luôn xuống dòng */}
						<motion.div
							variants={navItemVariants}
							className="flex flex-col items-start justify-center flex-1 min-w-0"
						>
							<span className="block w-full text-[14px] font-bold text-slate-700 dark:text-slate-200 truncate leading-[1.2]">
								{user?.username || "Admin User"}
							</span>
							<span className="block w-full text-[11px] text-slate-500 dark:text-slate-400 truncate leading-[1.2] mt-0.5">
								{user?.email || "vanpc@gmail.com"}
							</span>
						</motion.div>
					</button>
				</div>
			</motion.aside>
		</>
	);
};

// Helper for Drop-up menu items
const MenuLink = ({
	to,
	icon,
	label,
}: {
	to: string;
	icon: React.ReactNode;
	label: string;
}) => (
	<Link
		to={to}
		className="flex items-center gap-3 px-4 py-2.5 text-[14px] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/50 transition-colors"
	>
		{icon}
		<span>{label}</span>
	</Link>
);

export default AdminSidebar;
