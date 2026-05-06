import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
	User as UserIcon,
	PlayCircle,
	ShoppingCart,
	Heart,
	LayoutDashboard,
	Bell,
	Mail,
	Settings,
	CreditCard,
	LogOut,
	ChevronDown,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuthStore } from "@/stores/useAuthStore";
import type { User } from "@/types/user";
import BaseDropdown from "./BaseDropDown";
import UserInfo from "./UserInfo";

const UserDropdown = ({ user }: { user: User }) => {
	const [isOpen, setIsOpen] = useState(false);
	const getInitials = (name: string) => {
		if (!name) return "??";
		return name
			.split(" ")
			.map((n) => n[0])
			.join("")
			.toUpperCase()
			.substring(0, 2);
	};
	const AvatarTrigger = (
		<div className="flex items-center ml-2 cursor-pointer rounded-full hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors p-1">
			<div className="relative size-10 rounded-full ring-2 ring-transparent hover:ring-primary/20 transition-all">
				<div className="size-full rounded-full bg-gradient-to-tr from-primary/20 to-primary/5 border border-primary/10 flex items-center justify-center text-primary overflow-hidden">
					{user?.avatarUrl ? (
						<img
							src={user.avatarUrl}
							alt="avatar"
							className="size-full object-cover"
						/>
					) : (
						<span className="font-bold text-sm tracking-tight">
							{getInitials(user?.fullName || "")}
						</span>
					)}
				</div>
				<span className="absolute bottom-0 right-0 size-3 bg-green-500 rounded-full border-2 border-white dark:border-slate-900 shadow-sm"></span>
			</div>
		</div>
	);
	const isInstructorPage = true;
	// Cấu hình hiệu ứng Spring (nhanh nhưng mềm)
	const menuVariants = {
		hidden: { opacity: 0, y: 10, scale: 0.95 },
		visible: {
			opacity: 1,
			y: 0,
			scale: 1,
			transition: {
				type: "spring" as const,
				stiffness: 400,
				damping: 30,
			},
		},
		exit: {
			opacity: 0,
			y: 8,
			scale: 0.98,
			transition: { duration: 0.15 },
		},
	};

	const { logout } = useAuthStore();
	const navigate = useNavigate();

	const handleLogout = async () => {
		await logout();
		navigate("/login");
	};

	return (
		<BaseDropdown
			trigger={AvatarTrigger}
			className="w-72 shadow-2xl border-slate-100 dark:border-slate-800 rounded-3xl"
		>
			<UserInfo user={user!} />
			<div className="py-2 max-h-100 overflow-y-auto custom-scrollbar">
				<MenuLink
					icon={<PlayCircle size={18} />}
					label="My learning"
					href="/my-courses"
				/>
				<MenuLink
					icon={<ShoppingCart size={18} />}
					label="My cart"
					href="/cart"
					badge={3}
				/>
				<MenuLink
					icon={<Heart size={18} />}
					label="Wishlist"
					href="/wishlist"
				/>
				<MenuLink
					icon={<LayoutDashboard size={18} />}
					label="Instructor dashboard"
					href="/instructor"
					highlight
				/>

				<div className="border-t border-slate-100 dark:border-slate-800 my-2"></div>

				<MenuLink
					icon={<Bell size={18} />}
					label="Notifications"
					href="/notifications"
					dot
				/>
				<MenuLink
					icon={<Mail size={18} />}
					label="Messages"
					href="/messages"
				/>

				<div className="border-t border-slate-100 dark:border-slate-800 my-2"></div>

				<MenuLink
					icon={<Settings size={18} />}
					label="Account settings"
					href="/settings"
				/>
				<MenuLink
					icon={<CreditCard size={18} />}
					label="Payment methods"
					href="/payments"
				/>
				<button
					onClick={handleLogout}
					className="w-full flex items-center justify-between px-4 py-2.5 text-sm transition-all duration-200 group text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30"
				>
					<div className="flex items-center gap-3">
						<span className="text-red-400">
							<LogOut size={18} />
						</span>
						<span>Log out</span>
					</div>
				</button>
			</div>
		</BaseDropdown>
	);
};

// Helper Component for Menu Items
const MenuLink = ({ to, icon, label, badge, isHighlight, isDanger }: any) => (
	<Link
		to={to}
		className={`flex items-center justify-between px-4 py-2.5 text-sm transition-all duration-200 group
            ${isDanger ? "text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30" : "text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"}
            ${isHighlight ? "font-semibold text-primary" : ""}
        `}
	>
		<div className="flex items-center gap-3">
			<span
				className={`${isDanger ? "text-red-400" : "text-slate-400 group-hover:text-primary"} transition-colors`}
			>
				{icon}
			</span>
			<span>{label}</span>
		</div>
		{badge && (
			<span className="bg-primary/10 text-primary text-[10px] font-bold px-2 py-0.5 rounded-full">
				{badge}
			</span>
		)}
	</Link>
);

export default UserDropdown;
