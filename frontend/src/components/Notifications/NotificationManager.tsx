import { useEffect } from "react";
import { useAuthStore } from "@/stores/useAuthStore";
import { useNotificationStore, mapBackendTypeToFrontend } from "@/stores/useNotificationStore";
import { useCartStore } from "@/stores/useCartStore";
import {
	reviewNotificationService,
	type ReviewAuthorizationPayload,
} from "@/services/reviewNotificationService";
import { notificationService } from "@/services/notificationService";
import { toast } from "sonner";

export const NotificationManager = () => {
	const { accessToken, user } = useAuthStore();
	const { addNotification, fetchNotifications } = useNotificationStore();
	const { fetchCart } = useCartStore();

	// Effect dành cho Admin (Review Authorization)
	useEffect(() => {
		if (!accessToken || !user || user.role !== "Admin") return;
		let isMounted = true;

		const handleRequest = (payload: ReviewAuthorizationPayload) => {
			addNotification({
				title: "Authorization Request",
				description: `${payload.requesterAdminName} requested to take over review for Course #${payload.courseId}`,
				type: payload.type ? mapBackendTypeToFrontend(payload.type) : "review_authorization_request",
				data: {
					courseId: payload.courseId,
					requesterAdminId: payload.requesterAdminId,
					message: payload.message,
				},
			});
			toast.info(`New authorization request for course #${payload.courseId}`);
		};

		const handleResponse = (payload: { courseId: number; accepted: boolean; message: string; type?: string | number }) => {
			addNotification({
				title: payload.accepted ? "Request Accepted" : "Request Rejected",
				description: payload.message,
				type: payload.type ? mapBackendTypeToFrontend(payload.type) : (payload.accepted ? "course_update" : "system"),
				data: { courseId: payload.courseId },
			});
			if (payload.accepted) {
				toast.success(payload.message);
			} else {
				toast.error(payload.message);
			}
		};

		reviewNotificationService
			.connect(accessToken)
			.then(() => {
				if (!isMounted) return;
				reviewNotificationService.onReviewAuthorizationRequested(handleRequest);
				(reviewNotificationService as any).onReviewAuthorizationResponded?.(handleResponse);
			})
			.catch((error) => console.error("SignalR connection error:", error));

		return () => {
			isMounted = false;
			reviewNotificationService.offReviewAuthorizationRequested(handleRequest);
			(reviewNotificationService as any).offReviewAuthorizationResponded?.(handleResponse);
		};
	}, [accessToken, user, addNotification]);

	// Effect dành cho người dùng chung (Cart & Notifications)
	useEffect(() => {
		if (!accessToken || !user) return;
		let isMounted = true;

		// Khi khởi chạy, fetch thông báo từ DB lần đầu
		fetchNotifications();

		const handleCartUpdate = () => {
			console.log("SignalR: Cart updated signal received");
			fetchCart();
		};

		const handleNewNotification = () => {
			console.log("SignalR: New notification signal received");
			fetchNotifications();
		};

		notificationService
			.connect(accessToken)
			.then(() => {
				if (!isMounted) return;
				notificationService.onCartUpdated(handleCartUpdate);
				notificationService.onNewNotification(handleNewNotification);
			})
			.catch((error) => console.error("NotificationHub connection error:", error));

		return () => {
			isMounted = false;
			notificationService.offCartUpdated(handleCartUpdate);
			notificationService.offNewNotification(handleNewNotification);
		};
	}, [accessToken, user, fetchCart, fetchNotifications]);

	return null;
};
