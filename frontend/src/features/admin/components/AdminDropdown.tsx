import React, { useState } from "react";
import { User as UserIcon, Settings, LogOut, ShieldAlert } from "lucide-react";
import { Link } from "react-router-dom";
import type { User } from "@/types/user";
import BaseDropdown from "@/features/auth/components/BaseDropDown";
import UserInfo from "@/features/auth/components/UserInfo";

const AdminDropdown = ({ user }: { user: User }) => {
	const AvatarTrigger = (
		<div className="flex items-center ml-2 cursor-pointer rounded-full hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors p-1">
			<div className="relative size-10 rounded-full ring-2 ring-transparent hover:ring-primary/20 transition-all">
				<div className="size-full rounded-full bg-gradient-to-tr from-amber-500/20 to-amber-500/5 border border-amber-500/10 flex items-center justify-center text-amber-500 overflow-hidden">
					{user?.avatarUrl ? (
						<img
							src={user.avatarUrl}
							alt="admin-avatar"
							className="size-full object-cover"
						/>
					) : (
						<ShieldAlert size={20} strokeWidth={2.5} />
					)}
				</div>
				<span className="absolute bottom-0 right-0 size-3 bg-green-500 rounded-full border-2 border-white dark:border-slate-900 shadow-sm"></span>
			</div>
		</div>
	);

	return (
		<BaseDropdown trigger={AvatarTrigger} className="w-72">
			<UserInfo user={user} />
			<div className="py-2 max-h-100 overflow-y-auto custom-scrollbar">
				<MenuLink
					icon={<Settings size={18} />}
					label="Admin Settings"
					href="/admin/settings"
				/>
				<div className="border-t border-slate-100 dark:border-slate-800 my-2"></div>
				<MenuLink
					to="/logout"
					icon={<LogOut size={18} />}
					label="Log out"
					isDanger
				/>
			</div>
		</BaseDropdown>
	);
};

// Helper Component for Menu Items
const MenuLink = ({ to, href, icon, label, isDanger }: any) => {
	const linkProps = to ? { to } : { to: href };

	return (
		<Link
			{...linkProps}
			className={`flex items-center justify-between px-4 py-2.5 text-sm transition-all duration-200 group
            ${isDanger ? "text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30" : "text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"}
        `}
		>
			<div className="flex items-center gap-3">
				<span
					className={`${isDanger ? "text-red-400 group-hover:text-red-600" : "text-slate-400 group-hover:text-primary"} transition-colors`}
				>
					{icon}
				</span>
				<span>{label}</span>
			</div>
		</Link>
	);
};

export default AdminDropdown;
