import { useAuthStore } from "@/stores/useAuthStore";
import type { User } from "@/types/user";
import React from "react";

const UserInfo = ({ user }: { user: User }) => {
	//Có protected route nên chắc chắn user đã tồn tại, nên dùng non-null assertion
	return (
		<div className="p-4 flex items-center gap-4 border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors">
			<div className="w-12 h-12 rounded-full overflow-hidden shrink-0 border border-slate-200">
				<img
					src={user!.avatarUrl || "/default-avatar.png"}
					alt="Profile"
					className="w-full h-full object-cover"
				/>
			</div>
			<div className="flex flex-col min-w-0">
				<p className="text-slate-900 dark:text-slate-100 font-bold text-base truncate">
					{user!.displayName}
				</p>
				<p className="text-slate-500 dark:text-slate-400 text-xs truncate">
					{user!.email}
				</p>
			</div>
		</div>
	);
};

export default UserInfo;
