/**
 * Notification feature — Review SignalR hub service.
 */
import {
	HubConnection,
	HubConnectionBuilder,
	LogLevel,
} from "@microsoft/signalr";

export type ReviewAuthorizationPayload = {
	courseId: number;
	requesterAdminId: number;
	requesterAdminName: string;
	message: string;
	type?: string | number;
};

class ReviewNotificationService {
	private connection: HubConnection | null = null;

	async connect(accessToken: string) {
		if (this.connection) return this.connection;
		const apiBaseUrl =
			import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5000/api";
		const hubUrl = `${apiBaseUrl.replace(/\/api\/?$/, "")}/hubs/review-notifications`;
		this.connection = new HubConnectionBuilder()
			.withUrl(hubUrl, {
				accessTokenFactory: () => accessToken,
				withCredentials: true,
			})
			.withAutomaticReconnect()
			.configureLogging(LogLevel.Warning)
			.build();

		await this.connection.start();
		return this.connection;
	}

	onReviewAuthorizationRequested(
		handler: (payload: ReviewAuthorizationPayload) => void,
	) {
		this.connection?.on("ReviewAuthorizationRequested", handler);
	}

	offReviewAuthorizationRequested(
		handler: (payload: ReviewAuthorizationPayload) => void,
	) {
		this.connection?.off("ReviewAuthorizationRequested", handler);
	}

	onReviewAuthorizationResponded(
		handler: (payload: {
			courseId: number;
			accepted: boolean;
			message: string;
			type?: string | number;
		}) => void,
	) {
		this.connection?.on("ReviewAuthorizationResponded", handler);
	}

	offReviewAuthorizationResponded(
		handler: (payload: {
			courseId: number;
			accepted: boolean;
			message: string;
			type?: string | number;
		}) => void,
	) {
		this.connection?.off("ReviewAuthorizationResponded", handler);
	}

	async disconnect() {
		if (!this.connection) return;
		await this.connection.stop();
		this.connection = null;
	}
}

export const reviewNotificationService = new ReviewNotificationService();
