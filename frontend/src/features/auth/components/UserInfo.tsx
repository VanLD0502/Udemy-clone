import type { User } from "@/features/common/types/user";
import React from "react";
import UserAvatar from "./UserAvatar";

interface UserInfoProps {
	user: User;
	size?: "sm" | "md" | "lg";
	showBorder?: boolean;
	className?: string;
	onClick?: () => void;
}

const UserInfo = ({
	user,
	size = "md",
	showBorder = false,
	className = "",
	onClick,
}: UserInfoProps) => {
	const sizeClasses = {
		sm: {
			container: "p-2 gap-2",
			avatar: "w-8 h-8",
			name: "text-sm",
			email: "text-[10px]",
		},
		md: {
			container: "p-4 gap-4",
			avatar: "w-12 h-12",
			name: "text-lg",
			email: "text-xs",
		},
		lg: {
			container: "p-6 gap-6",
			avatar: "w-20 h-20",
			name: "text-2xl",
			email: "text-sm",
		},
	};

	const config = sizeClasses[size];

	return (
		<div
			onClick={onClick}
			className={`flex items-center ${config.container} ${showBorder ? "border-b border-slate-100 dark:border-slate-800" : ""} ${onClick ? "cursor-pointer hover:bg-slate-50/80 dark:hover:bg-slate-800/30 transition-all duration-300 group" : ""} ${className}`}
		>
			{/* Avatar linh hoạt dùng chung component */}
			<UserAvatar
				src={user?.avatarUrl}
				fullName={user?.fullName}
				size={size}
				className="group-hover:border-sky-400 transition-colors duration-300"
			/>

			<div className="flex flex-col min-w-0">
				{/* Tên hiển thị nổi bật */}
				<p
					className={`text-slate-900 dark:text-white font-black truncate leading-tight tracking-tight transition-all ${config.name} ${onClick ? "group-hover:text-primary" : ""}`}
				>
					{user?.fullName}
				</p>

				{/* Email nhỏ gọn, tinh tế */}
				<p
					className={`text-slate-500 dark:text-slate-400 font-medium truncate ${config.email} transition-colors`}
				>
					{user?.email}
				</p>
			</div>
		</div>
	);
};

export default UserInfo;
