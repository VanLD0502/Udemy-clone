/**
 * Auth feature — API service.
 */
import api from "@/shared/lib/axios";

export const authService = {
	login: async (username: string, password: string) => {
		const res = await api.post("/auth/login", {
			username,
			password,
		});
		return res.data.accessToken;
	},

	refresh: async () => {
		const res = await api.post("/auth/refresh");
		return res.data; //accessToken
	},

	register: async (
		username: string,
		password: string,
		firstName: string,
		lastName: string,
		email: string,
	) => {
		const res = await api.post(
			"/auth/sign-up",
			{
				username,
				password,
				firstName,
				lastName,
				email,
			},
			{
				withCredentials: true,
			},
		);
		return res.data; //accessToken
	},
	logOut: async () => {
		const res = await api.post("/auth/logout");
		return res.data;
	},

	fetchMe: async () => {
		const res = await api.get("/user/me");
		return res.data; //user
	},
};
