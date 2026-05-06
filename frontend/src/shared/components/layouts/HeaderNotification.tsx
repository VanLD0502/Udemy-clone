import React from "react";
import { Bell, BookOpen, CheckCircle, Tag, MessageSquare, ShieldCheck, XCircle } from "lucide-react";
import { Link } from "react-router-dom";
import BaseDropdown from "@/features/auth/components/BaseDropDown";
import { useNotificationStore } from "@/stores/useNotificationStore";
import { adminService } from "@/services/adminService";
import { toast } from "sonner";
import { Button } from "@/shared/components/ui/button";

// Helper để lấy Icon và Màu sắc tương ứng với loại thông báo
const getNotiConfig = (type: string) => {
	switch (type) {
		case "course_update":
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
		case "review_authorization_request":
			return {
				icon: <ShieldCheck size={18} />,
				color: "text-amber-600 bg-amber-100 dark:bg-amber-900/30",
			};
		default:
			return {
				icon: <MessageSquare size={18} />,
				color: "text-purple-600 bg-purple-100 dark:bg-purple-900/30",
			};
	}
};

const HeaderNotification = () => {
	const { notifications, unreadCount, markAsRead, markAllAsRead, removeNotification } = useNotificationStore();

	const handleAuthorize = async (id: string, courseId: number, accept: boolean) => {
		try {
			await adminService.respondToReviewAuthorization(courseId, accept);
			toast.success(accept ? "Đã chấp nhận yêu cầu ủy quyền." : "Đã từ chối yêu cầu ủy quyền.");
			removeNotification(id);
		} catch (error) {
			console.error(error);
			toast.error("Thực hiện thất bại.");
		}
	};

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
				<button 
					className="text-xs text-primary font-medium hover:underline"
					onClick={markAllAsRead}
				>
					Mark all as read
				</button>
			</div>

			{/* Danh sách thông báo */}
			<div className="max-h-[450px] overflow-y-auto custom-scrollbar">
				{notifications.length === 0 ? (
					<div className="p-10 text-center text-slate-400">
						<Bell className="mx-auto mb-2 opacity-20" size={40} />
						<p className="text-sm">No notifications yet</p>
					</div>
				) : (
					notifications.slice(0, 4).map((noti) => {
						const { icon, color } = getNotiConfig(noti.type);
						return (
							<div
								key={noti.id}
								className={`p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors border-b border-slate-100 dark:border-slate-800 relative group last:border-0 ${noti.isUnread ? "bg-slate-50/50 dark:bg-slate-800/20" : ""}`}
								onClick={() => markAsRead(noti.id)}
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
										<p className="text-xs text-slate-500 dark:text-slate-400 mt-1 whitespace-pre-wrap">
											{noti.description}
										</p>
										
										{/* Action buttons for review authorization */}
										{noti.type === "review_authorization_request" && noti.data?.targetId && (
											<div className="flex gap-2 mt-3" onClick={e => e.stopPropagation()}>
												<Button 
													size="sm" 
													className="h-8 text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
													onClick={() => handleAuthorize(noti.id as string, noti.data.targetId, true)}
												>
													<ShieldCheck size={14} className="mr-1" />
													Accept
												</Button>
												<Button 
													size="sm" 
													variant="outline"
													className="h-8 text-xs border-red-200 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
													onClick={() => handleAuthorize(noti.id as string, noti.data.targetId, false)}
												>
													<XCircle size={14} className="mr-1" />
													Reject
												</Button>
											</div>
										)}

										<p className="text-[10px] text-slate-400 mt-2 font-medium">
											{noti.time}
										</p>
									</div>
								</div>
							</div>
						);
					})
				)}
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
