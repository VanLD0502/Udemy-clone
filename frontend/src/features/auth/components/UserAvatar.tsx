import React from "react";

interface UserAvatarProps {
	src?: string;
	fullName?: string;
	size?: "sm" | "md" | "lg" | "xl" | "2xl";
	className?: string;
}

const UserAvatar = ({ src, fullName, size = "md", className = "" }: UserAvatarProps) => {
	const getInitials = (name: string) => {
		if (!name) return "??";
		return name
			.split(" ")
			.map((n) => n[0])
			.join("")
			.toUpperCase()
			.substring(0, 2);
	};

	const sizeClasses = {
		sm: "w-8 h-8 text-xs",
		md: "w-12 h-12 text-base",
		lg: "w-20 h-20 text-2xl",
		xl: "w-32 h-32 text-4xl",
		"2xl": "w-48 h-48 text-5xl",
	};

	return (
		<div 
			className={`${sizeClasses[size]} rounded-full overflow-hidden shrink-0 border-2 border-white dark:border-slate-800 shadow-sm bg-slate-50 dark:bg-slate-800/50 flex items-center justify-center transition-all duration-300 ${className}`}
		>
			{src ? (
				<img
					src={src}
					alt={fullName || "User avatar"}
					className="w-full h-full object-cover"
				/>
			) : (
				<div className="size-full flex items-center justify-center bg-primary/5 dark:bg-primary/10 text-primary font-bold font-lexend">
					{getInitials(fullName || "")}
				</div>
			)}
		</div>
	);
};

export default UserAvatar;
