import { useAuthStore } from "@/stores/useAuthStore";
import type { User } from "@/types/user";
import React from "react";

const UserInfo = ({ user }: { user: User }) => {
	const getInitials = (name: string) => {
		if (!name) return "??";
		return name
			.split(" ")
			.map((n) => n[0])
			.join("")
			.toUpperCase()
			.substring(0, 2);
	};

	return (
		<div className="p-4 flex items-center gap-4 border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50/80 dark:hover:bg-slate-800/30 cursor-pointer transition-all duration-300 group">
			{/* Avatar nhỏ với viền sáng nhẹ */}
			<div className="w-12 h-12 rounded-full overflow-hidden shrink-0 border-2 border-white dark:border-slate-700 shadow-sm group-hover:border-sky-400 transition-colors duration-300 bg-slate-100 flex items-center justify-center">
				{user?.avatarUrl ? (
					<img
						src={user.avatarUrl}
						alt="Profile"
						className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
					/>
				) : (
					<span className="text-slate-500 font-bold text-base">
						{getInitials(user?.fullName || "")}
					</span>
				)}
			</div>

			<div className="flex flex-col min-w-0">
				{/* Tên hiển thị nổi bật với màu xanh biển nhạt bling bling */}
				<p className="text-slate-900 dark:text-slate-100 font-black text-lg truncate leading-tight tracking-tight group-hover:text-sky-500 group-hover:drop-shadow-[0_0_10px_rgba(56,189,248,0.5)] transition-all">
					{user!.fullName}
				</p>

				{/* Email nhỏ gọn, tinh tế */}
				<p className="text-slate-400 dark:text-slate-500 text-xs font-medium truncate italic decoration-sky-500/30 group-hover:text-slate-600 dark:group-hover:text-slate-300 transition-colors">
					{user!.email}
				</p>
			</div>
		</div>
	);
};

export default UserInfo;
