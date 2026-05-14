import React, { useState } from "react";
import {
	Bell,
	ShoppingCart,
	User as UserIcon,
	PlayCircle,
	Heart,
	LayoutDashboard,
	Settings,
	CreditCard,
	Wallet,
	History,
	Languages,
	LogOut,
	Mail,
	BadgeCheck,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuthStore } from "@/features/auth/store";
import type { User } from "@/features/common/types/user";
import HeaderCart from "./HeaderCart";
import UserDropdown from "@/features/auth/components/UserDropdown";
import HeaderNavLinks from "./HeaderNavLinks";
import HeaderNotification from "./HeaderNotification";

const UserHeader = ({ user }: { user: User }) => {
	const [isMenuOpen, setIsMenuOpen] = useState(false);
	const logout = useAuthStore((state) => state.logout); // Giả sử bạn có hàm logout

	return (
		<div className="flex items-center md:gap-2">
			<HeaderNavLinks />

			<div className="flex items-center gap-1 md:gap-1.5">
				{" "}
				{/* Giảm gap xuống mức tối thiểu */}
				<HeaderNotification />
				<HeaderCart />
			</div>
			{/* Container bao quanh để giữ hover không bị mất khi di chuyển chuột xuống menu */}

			<UserDropdown user={user} />
		</div>
	);
};

// Component con cho từng dòng menu để code sạch hơn
const MenuLink = ({
	icon,
	label,
	href,
	badge,
	dot,
	highlight,
	variant,
	onClick,
}: any) => (
	<a
		href={href}
		onClick={onClick}
		className={`flex items-center justify-between px-4 py-2.5 text-sm transition-colors group
            ${variant === "danger" ? "text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30" : "text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"}
            ${highlight ? "font-semibold text-primary" : ""}
        `}
	>
		<div className="flex items-center gap-3">
			<span
				className={`${variant === "danger" ? "text-red-500" : "text-slate-400 group-hover:text-primary"} transition-colors`}
			>
				{icon}
			</span>
			<span>{label}</span>
		</div>
		{badge && (
			<span className="bg-primary/10 text-primary text-[10px] font-bold px-1.5 py-0.5 rounded-full">
				{badge}
			</span>
		)}
		{dot && <div className="w-2 h-2 rounded-full bg-red-500"></div>}
	</a>
);

export default UserHeader;
