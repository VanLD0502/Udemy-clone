/**
 * Auth feature — Zustand store.
 */
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { toast } from "sonner";
import { authService } from "./service";
import type { AuthState } from "@/features/common/types/store";
import type { User } from "@/features/common/types/user";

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
				if (!accessToken && user === null) return;
				set({ accessToken: "", user: null });
			},
			fetchMe: async () => {
				if (fetchMePromise) return fetchMePromise;

				fetchMePromise = (async () => {
					try {
						const user = await authService.fetchMe();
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
					throw error;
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
				accessToken: state.accessToken,
			}),
		},
	),
);
