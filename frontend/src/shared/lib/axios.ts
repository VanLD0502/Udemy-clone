import { authService } from "@/features/auth/service";
import { useAuthStore } from "@/features/auth/store";
import axios from "axios";
import { config } from "zod";

const api = axios.create({
	baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api",
	withCredentials: true,
});

api.interceptors.request.use((config) => {
	const { accessToken } = useAuthStore.getState();
	if (accessToken) {
		config.headers["Authorization"] = `Bearer ${accessToken}`;
	}
	return config;
});

api.interceptors.response.use(
	(response) => response,
	async (error) => {
		const originalRequest = error.config;
		console.log(error.response?.status);
		if (
			error.response?.status === 401 &&
			!originalRequest._retry &&
			!originalRequest.url.includes("/auth/refresh")
		) {
			originalRequest._retry = true;
			try {
				const res = await authService.refresh();
				const newAccessToken = res;

				useAuthStore.getState().setAccessToken(newAccessToken);

				originalRequest.headers["Authorization"] =
					`Bearer ${newAccessToken}`;
				//Gọi lại api đã chết với accessToken mới
				return api(originalRequest);
			} catch (error) {
				useAuthStore.getState().clearState();
				return Promise.reject(error);
			}
		}

		return Promise.reject(error);
	},
);

export default api;
