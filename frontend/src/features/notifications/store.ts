/**
 * Notifications feature — Zustand store.
 */
import { create } from "zustand";
import api from "@/shared/lib/axios";

export type NotificationType =
	| "course_update"
	| "assignment"
	| "sale"
	| "review_authorization_request"
	| "system"
	| "enrollment"
	| "other"
	| "message"
	| "achievement"
	| "course_maintenance";

export interface AppNotification {
	id: string | number;
	title: string;
	description: string;
	time: string;
	type: NotificationType;
	isUnread: boolean;
	data?: any;
}

interface NotificationStore {
	notifications: AppNotification[];
	unreadCount: number;
	fetchNotifications: (limit?: number) => Promise<void>;
	addNotification: (
		notification: Omit<AppNotification, "id" | "isUnread" | "time">,
	) => void;
	markAsRead: (id: string | number) => Promise<void>;
	markAllAsRead: () => Promise<void>;
	removeNotification: (id: string | number) => void;
}

const API_URL =
	(import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5000/api") +
	"/notification";

export const mapBackendTypeToFrontend = (
	type: string | number,
): NotificationType => {
	if (type === 7 || type === "CourseMaintenance") return "course_maintenance";
	if (type === 6 || type === "ReviewAuthorizationRequest")
		return "review_authorization_request";
	if (type === 5 || type === "Other") return "other";
	if (type === 4 || type === "Enrollment") return "enrollment";
	if (type === 3 || type === "System") return "system";
	if (type === 2 || type === "Achievement") return "achievement";
	if (type === 1 || type === "NewMessage") return "message";
	if (type === 0 || type === "CourseUpdate") return "course_update";
	if (type === "Sale") return "sale";
	return "other";
};

export const useNotificationStore = create<NotificationStore>((set, get) => ({
	notifications: [],
	unreadCount: 0,

	fetchNotifications: async (limit?: number) => {
		try {
			const url = limit ? `${API_URL}?limit=${limit}` : API_URL;
			const response = await api.get(url);
			const data = response.data;

			const mapped: AppNotification[] = data.map((n: any) => ({
				id: n.id,
				title: n.title,
				description: n.message,
				time: new Date(n.createdAt).toLocaleString(),
				type: mapBackendTypeToFrontend(n.type),
				isUnread: !n.isRead,
				data: n.targetId ? { targetId: n.targetId } : undefined,
			}));

			set({
				notifications: mapped,
				unreadCount: mapped.filter((n) => n.isUnread).length,
			});
		} catch (error) {
			console.error("Failed to fetch notifications", error);
		}
	},

	addNotification: (noti) => {
		const newNoti: AppNotification = {
			...noti,
			id: Math.random().toString(36).substring(2, 9),
			isUnread: true,
			time: "Just now",
		};
		set((state) => ({
			notifications: [newNoti, ...state.notifications],
			unreadCount: state.unreadCount + 1,
		}));
	},

	markAsRead: async (id) => {
		try {
			if (typeof id === "number") {
				await api.post(`${API_URL}/${id}/read`);
			}
			set((state) => ({
				notifications: state.notifications.map((n) =>
					n.id === id ? { ...n, isUnread: false } : n,
				),
				unreadCount: state.notifications.find((n) => n.id === id)
					?.isUnread
					? state.unreadCount - 1
					: state.unreadCount,
			}));
		} catch (error) {
			console.error("Failed to mark as read", error);
		}
	},

	markAllAsRead: async () => {
		try {
			await api.post(`${API_URL}/mark-all-read`);
			set((state) => ({
				notifications: state.notifications.map((n) => ({
					...n,
					isUnread: false,
				})),
				unreadCount: 0,
			}));
		} catch (error) {
			console.error("Failed to mark all as read", error);
		}
	},

	removeNotification: (id) => {
		set((state) => {
			const noti = state.notifications.find((n) => n.id === id);
			return {
				notifications: state.notifications.filter((n) => n.id !== id),
				unreadCount: noti?.isUnread
					? state.unreadCount - 1
					: state.unreadCount,
			};
		});
	},
}));
