import React from "react";
import { Bell, BookOpen, CheckCircle, Tag, MessageSquare } from "lucide-react";
import { Link } from "react-router-dom";
import BaseDropdown from "../Auth/BaseDropDown";
const NOTIFICATIONS_MOCK = [
	{
		id: 1,
		title: "New course available in Development",
		description: 'Check out "Advanced React Patterns" by Sarah Drasner.',
		time: "2 hours ago",
		type: "course", // blue
		isUnread: true,
	},
	{
		id: 2,
		title: "Your assignment has been graded",
		description: 'Assignment #4 for "UI Design Fundamentals" is complete.',
		time: "5 hours ago",
		type: "assignment", // green
		isUnread: true,
	},
	{
		id: 3,
		title: "Flash Sale Ending Soon!",
		description: "Only 4 hours left to get 90% off all courses.",
		time: "1 day ago",
		type: "sale", // orange
		isUnread: false,
	},
];
// Helper để lấy Icon và Màu sắc tương ứng với loại thông báo
const getNotiConfig = (type: string) => {
	switch (type) {
		case "course":
			return {
				icon: <BookOpen size={18} />,
				color: "text-blue-600 bg-blue-100 dark:bg-blue-900/30",
			};
		case "assignment":
			return {
				icon: <CheckCircle size={18} />,
				color: "text-green-600 bg-green-100 dark:bg-green-900/30",
			};
		case "sale":
			return {
				icon: <Tag size={18} />,
				color: "text-orange-600 bg-orange-100 dark:bg-orange-900/30",
			};
		default:
			return {
				icon: <MessageSquare size={18} />,
				color: "text-purple-600 bg-purple-100 dark:bg-purple-900/30",
			};
	}
};

const HeaderNotification = () => {
	const unreadCount = NOTIFICATIONS_MOCK.filter((n) => n.isUnread).length;

	// 1. Trigger: Nút Chuông với chấm đỏ
	const NotificationTrigger = (
		<div className="relative flex items-center justify-center size-10 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-primary rounded-xl transition-all group">
			<Bell size={22} strokeWidth={2} />
			{unreadCount > 0 && (
				<span className="absolute top-2.5 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-slate-900 group-hover:scale-110 transition-transform"></span>
			)}
		</div>
	);

	return (
		<BaseDropdown trigger={NotificationTrigger} className="w-80 sm:w-96">
			{/* Header */}
			<div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/50">
				<h3 className="font-bold text-slate-900 dark:text-white">
					Notifications
				</h3>
				<button className="text-xs text-primary font-medium hover:underline">
					Mark all as read
				</button>
			</div>

			{/* Danh sách thông báo */}
			<div className="max-h-[400px] overflow-y-auto custom-scrollbar">
				{NOTIFICATIONS_MOCK.map((noti) => {
					const { icon, color } = getNotiConfig(noti.type);
					return (
						<div
							key={noti.id}
							className="p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors border-b border-slate-100 dark:border-slate-800 cursor-pointer relative group last:border-0"
						>
							{noti.isUnread && (
								<div className="absolute top-4 right-4 w-2 h-2 bg-primary rounded-full shadow-[0_0_8px_rgba(var(--primary),0.5)]"></div>
							)}
							<div className="flex gap-3">
								<div
									className={`flex-shrink-0 size-10 rounded-full flex items-center justify-center ${color}`}
								>
									{icon}
								</div>
								<div className="flex-1">
									<p className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-primary transition-colors leading-tight">
										{noti.title}
									</p>
									<p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
										{noti.description}
									</p>
									<p className="text-[10px] text-slate-400 mt-2 font-medium">
										{noti.time}
									</p>
								</div>
							</div>
						</div>
					);
				})}
			</div>

			{/* Footer */}
			<div className="p-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50 text-center">
				<Link
					to="/notifications"
					className="text-sm font-bold text-primary hover:text-primary/80 transition-colors"
				>
					View all notifications
				</Link>
			</div>
		</BaseDropdown>
	);
};

export default HeaderNotification;
