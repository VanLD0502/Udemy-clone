import { create } from "zustand";
import type { AuthState } from "@/types/store";
import { persist } from "zustand/middleware";
import { toast } from "sonner";
import { authService } from "@/services/authService";
import type { User } from "@/types/user";
import { th } from "zod/v4/locales";

let fetchMePromise: Promise<void> | null = null;

export const useAuthStore = create<AuthState>()(
	persist(
		(set, get) => ({
			accessToken: "",
			user: null,
			setUser: (user: User) => set({ user }),
			setAccessToken: (token: string) => set({ accessToken: token }),
			clearState: () => {
				const { accessToken, user } = get();
				if (!accessToken && user === null) return; // idempotent, tránh update lặp vô nghĩa
				set({ accessToken: "", user: null });
			},
			fetchMe: async () => {
				if (fetchMePromise) return fetchMePromise; // chặn gọi chồng gây loop

				fetchMePromise = (async () => {
					try {
						// const user = await authService.fetchMe();
						const user = {
							id: "112",
							username: "lzzzz",
							displayName: "Van Nguyen",
							email: "van.nguyen@example.com",
							avatarUrl: "https://i.pravatar.cc/150?img=3",
						};
						set({ user });
					} catch (error) {
						console.log(error);
						get().clearState();
					} finally {
						fetchMePromise = null;
					}
				})();

				return fetchMePromise;
			},

			login: async (username: string, password: string) => {
				try {
					const res = await authService.login(username, password);
					get().setAccessToken(res);
					await get().fetchMe();
					toast.success("Đăng nhập thành công!");
				} catch (error) {
					console.log(error);
					toast.error(
						"Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin.",
					);
					throw error; // re-throw để component có thể xử lý nếu cần, ví dụ redirect về login page nếu token hết hạn khi fetchMe()
				}
			},

			logout: async () => {
				try {
					await authService.logOut();
					get().clearState();
				} catch (error) {
					console.log(error);
				}
			},
		}),
		{
			name: "auth-storage",
			partialize: (state) => ({
				user: state.user,
			}),
		},
	),
);
