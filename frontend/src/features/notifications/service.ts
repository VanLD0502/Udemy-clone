/**
 * Notification feature — SignalR hub service.
 */
import {
	HubConnection,
	HubConnectionBuilder,
	LogLevel,
} from "@microsoft/signalr";

class NotificationService {
	private connection: HubConnection | null = null;

	async connect(accessToken: string) {
		if (this.connection) return this.connection;
		const apiBaseUrl =
			import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5000/api";
		const hubUrl = `${apiBaseUrl.replace(/\/api\/?$/, "")}/hubs/notifications`;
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

	onCartUpdated(handler: () => void) {
		this.connection?.on("CartUpdated", handler);
	}

	offCartUpdated(handler: () => void) {
		this.connection?.off("CartUpdated", handler);
	}

	onNewNotification(handler: () => void) {
		this.connection?.on("NewNotification", handler);
	}

	offNewNotification(handler: () => void) {
		this.connection?.off("NewNotification", handler);
	}

	async disconnect() {
		if (!this.connection) return;
		await this.connection.stop();
		this.connection = null;
	}
}

export const notificationService = new NotificationService();
